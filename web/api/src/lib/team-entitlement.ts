/**
 * EKİP HAKKI — TEK KAYNAK.
 *
 * KURAL: Ekip üyesinin Business hakkı, ancak EKİP SAHİBİNİN Business'ı geçerli olduğu sürece vardır.
 *
 * NEDEN: Üyenin planı davet kabulünde "BUSINESS" yapılıyor ama süre bitiminde, iadede, panelden plan
 * düşürmede ve hesap silmede geri alınmıyordu; üyeler Business'ı süresiz kullanabiliyordu. Artık hak,
 * olay olay elle kapatılmaz: `syncTeamEntitlement` sahibin gerçek durumuna bakıp ekibi o duruma getirir.
 * Plan değiştiren her yer bunu çağırır; saatlik iş de kaçan bir yol kalırsa yakalar.
 *
 * Koltuk: "5 kişi dahil" ekip SAHİBİNİ DE sayar → üye koltuğu = maxSeats + extraSeats − 1.
 * Koltuk yetmezse (ör. ek koltuk iade edildi) en SON katılanlar askıya alınır: üyelik kaydı durur,
 * kullanıcı kendi planına döner; koltuk açılınca ya da paket yenilenince hakkı geri gelir.
 */
import type { Organization, Plan, UserRole } from "@prisma/client";
import { prisma } from "./prisma.js";
import { logger } from "./file-log.js";

type OrgPlanState = Pick<Organization, "plan" | "subscriptionExpiry" | "overrideExpiresAt" | "basePlan">;

type SeatGrantRow = { seats: number; endsAt: Date };
/** `seatGrants` bilerek zorunlu: sorguya eklenmesi unutulursa derleme hatası verir. */
type TeamSeats = { extraSeats: number; seatGrants: ReadonlyArray<SeatGrantRow> };

/** Süresi dolmamış süreli (ör. 1 aylık) koltukların toplamı. */
export function activeGrantedSeats(grants: ReadonlyArray<SeatGrantRow>, now: number = Date.now()): number {
  return grants.reduce((sum, g) => (g.endsAt.getTime() > now ? sum + g.seats : sum), 0);
}

/** Toplam ek koltuk: paket dönemiyle bitenler + süresi dolmamış süreli koltuklar. */
export function totalExtraSeats(team: TeamSeats, now: number = Date.now()): number {
  return team.extraSeats + activeGrantedSeats(team.seatGrants, now);
}

/** Üyeler için ayrılan koltuk sayısı (ekip sahibi toplamın içindedir). */
export function memberSeatCapacity(team: TeamSeats & { maxSeats: number }): number {
  return Math.max(0, team.maxSeats + totalExtraSeats(team) - 1);
}

/** Org'un ŞU AN geçerli planı: süresi geçmiş abonelik ya da geçici plan hesaba katılır. */
export function effectiveOrgPlan(org: OrgPlanState | null | undefined, now: number = Date.now()): Plan {
  if (!org) return "FREE";
  const expired = (d: Date | null | undefined) => d != null && d.getTime() <= now;
  if (org.overrideExpiresAt) {
    // Geçici plan sürerken asıl aboneliğin tarihi dikkate alınmaz.
    if (!expired(org.overrideExpiresAt)) return org.plan;
    const base = org.basePlan ?? "FREE";
    return base !== "FREE" && expired(org.subscriptionExpiry) ? "FREE" : base;
  }
  return expired(org.subscriptionExpiry) ? "FREE" : org.plan;
}

/** Ekip sahibi şu an ekibine Business hakkı verebiliyor mu? (Yönetici hesabı her zaman verebilir.) */
export function ownerGrantsBusiness(
  owner: { role?: UserRole | null; organization?: OrgPlanState | null } | null | undefined,
  now: number = Date.now(),
): boolean {
  if (!owner) return false;
  if (owner.role === "ADMIN") return true;
  return effectiveOrgPlan(owner.organization, now) === "BUSINESS";
}

export type TeamSyncResult = { entitled: boolean; seatedUserIds: string[]; releasedUserIds: string[] };

/** Ekibi, sahibinin gerçek durumuna getirir. Tekrar tekrar çağrılması güvenlidir. */
export async function syncTeamEntitlement(ownerId: string): Promise<TeamSyncResult | null> {
  const team = await prisma.team.findUnique({
    where: { ownerId },
    include: {
      owner: { include: { organization: true } },
      seatGrants: true,
      members: {
        where: { inviteStatus: "ACCEPTED", userId: { not: null } },
        orderBy: [{ joinedAt: "asc" }, { id: "asc" }],
        include: { user: { include: { organization: true } } },
      },
    },
  });
  if (!team) return null;

  const entitled = ownerGrantsBusiness(team.owner);
  // Paket bittiyse satın alınmış ek koltuklar da biter; yenilemede yeniden ücretlendirilir.
  const extraSeats = entitled ? team.extraSeats : 0;
  const status = entitled ? "ACTIVE" : "EXPIRED";
  const org = team.owner.organization;
  const endsAt = entitled ? (org?.overrideExpiresAt ?? org?.subscriptionExpiry ?? null) : team.subscriptionEndsAt;

  if (
    team.subscriptionStatus !== status ||
    team.extraSeats !== extraSeats ||
    (team.subscriptionEndsAt?.getTime() ?? null) !== (endsAt?.getTime() ?? null)
  ) {
    await prisma.team.update({
      where: { id: team.id },
      data: { subscriptionStatus: status, extraSeats, subscriptionEndsAt: endsAt },
    });
  }

  const capacity = entitled ? memberSeatCapacity({ maxSeats: team.maxSeats, extraSeats, seatGrants: team.seatGrants }) : 0;
  const seatedUserIds: string[] = [];
  const releasedUserIds: string[] = [];

  for (const [index, member] of team.members.entries()) {
    const user = member.user;
    if (!user) continue;
    if (index < capacity) {
      seatedUserIds.push(user.id);
      if (user.plan !== "BUSINESS" || !user.isTeamMember || user.teamOwnerId !== ownerId) {
        await prisma.user.update({
          where: { id: user.id },
          data: { plan: "BUSINESS", isTeamMember: true, teamOwnerId: ownerId, teamMemberRole: member.role },
        });
      }
    } else if (user.isTeamMember && user.teamOwnerId === ownerId) {
      // Yalnız BU ekipten hak alan kullanıcı geri alınır (başka ekibe geçmiş olana dokunulmaz).
      releasedUserIds.push(user.id);
      await releaseTeamUser(user.id, user.organization);
    }
  }

  if (releasedUserIds.length > 0) {
    logger.info("subscription", `team entitlement: ${releasedUserIds.length} member(s) released (owner=${ownerId}, entitled=${entitled})`);
  }
  return { entitled, seatedUserIds, releasedUserIds };
}

/**
 * Kullanıcının ekipten gelen hakkını kaldırır ve KENDİ planına döndürür. Eskiden koşulsuz "FREE"
 * yapılıyordu; kendi ücretli paketi olan üye ekipten çıkınca paketini kaybediyordu.
 */
export async function releaseTeamUser(userId: string, ownOrg?: OrgPlanState | null): Promise<void> {
  let org = ownOrg;
  if (org === undefined) {
    const row = await prisma.user.findUnique({ where: { id: userId }, include: { organization: true } });
    org = row?.organization ?? null;
  }
  await prisma.user.update({
    where: { id: userId },
    data: { isTeamMember: false, teamOwnerId: null, teamMemberRole: null, plan: effectiveOrgPlan(org) },
  });
}

/** Ekip sahibi silinmeden ÖNCE: silme ekip kayıtlarını götürür, üyelerin planı ise kalırdı. */
export async function releaseTeamBeforeOwnerDeletion(ownerId: string): Promise<void> {
  const members = await prisma.user.findMany({
    where: { isTeamMember: true, teamOwnerId: ownerId },
    select: { id: true },
  });
  for (const m of members) await releaseTeamUser(m.id);
}

/** Bir org'daki ekip sahiplerinin ekiplerini eşitler (org planı değişince). */
export async function syncTeamsForOrganization(organizationId: string): Promise<void> {
  const teams = await prisma.team.findMany({
    where: { owner: { organizationId } },
    select: { ownerId: true },
  });
  for (const t of teams) await syncTeamEntitlement(t.ownerId);
}

/** Plan değişikliğinden sonra çağrılır; hata asıl işlemi (ödeme, iade) bozmaz — saatlik iş toparlar. */
export async function syncTeamSafely(ownerId: string): Promise<void> {
  try {
    await syncTeamEntitlement(ownerId);
  } catch (err) {
    logger.error("subscription", `team entitlement sync failed owner=${ownerId}`, err instanceof Error ? err.message : err);
  }
}

/** Saatlik güvence: tüm ekipleri eşitler; ayrıca sahibi/ekibi kalmamış "sahipsiz üye"leri bırakır. */
export async function syncAllTeams(): Promise<number> {
  const teams = await prisma.team.findMany({ select: { ownerId: true } });
  let released = 0;
  for (const t of teams) {
    try {
      released += (await syncTeamEntitlement(t.ownerId))?.releasedUserIds.length ?? 0;
    } catch (err) {
      logger.error("subscription", `team entitlement sweep failed owner=${t.ownerId}`, err instanceof Error ? err.message : err);
    }
  }
  const flagged = await prisma.user.findMany({
    where: { isTeamMember: true },
    select: { id: true, teamOwnerId: true },
  });
  const owners = new Set(teams.map((t) => t.ownerId));
  for (const u of flagged) {
    if (!u.teamOwnerId || !owners.has(u.teamOwnerId)) {
      await releaseTeamUser(u.id);
      released += 1;
    }
  }
  return released;
}
