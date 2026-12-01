import { prisma } from "../../lib/prisma.js";
import { env } from "../../config/env.js";
import { TOPUP_PACKS as TOPUP_PACKS_LIST, businessMonthlyAiCredits } from "../../lib/plan-catalogue.js";
import { recordTeamActivity } from "../../lib/team-activity.js";
import { getSavedLimits } from "../../lib/packages-config.service.js";

/** Geçerli ay anahtarı, ör. "2026-07" (UTC). */
export function currentYearMonth(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Bir sonraki ayın 1'i (kotanın sıfırlanacağı an), ISO. */
function nextMonthResetAt(d = new Date()): string {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
}

/**
 * Plana göre aylık AI kotası. ADMIN → null (sınırsız). PRO/BUSINESS → env limiti.
 * Diğer planlar zaten requireAiAccess'te engelli (0 döner).
 * (İleride top-up: burada `+ satın alınan ek kota` eklenecek.)
 */
export function aiLimitForPlan(
  plan: string | undefined,
  role: string | undefined,
): number | null {
  if (role === "ADMIN") return null;
  if (plan === "BUSINESS") return env.AI_MONTHLY_LIMIT_BUSINESS;
  if (plan === "PRO") return env.AI_MONTHLY_LIMIT_PRO;
  if (plan === "PLUS") return env.AI_MONTHLY_LIMIT_PLUS;
  if (plan === "STARTER") return env.AI_MONTHLY_LIMIT_STARTER;
  return 0;
}

/**
 * Aylık AI hakkı — önce yönetim panelinde kaydedilmiş değer, yoksa `aiLimitForPlan` (ortam ayarı / katalog).
 * Panel okunamazsa eski davranışa düşer.
 */
export async function resolveAiLimit(plan: string | undefined, role: string | undefined): Promise<number | null> {
  const base = aiLimitForPlan(plan, role);
  if (base === null || !plan || plan === "FREE") return base;
  const saved = (await getSavedLimits())?.[plan as "STARTER" | "PLUS" | "PRO" | "BUSINESS"]?.aiMonthlyCredits;
  return typeof saved === "number" ? saved : base;
}

/** Aylık hakkın hangi sayaçtan düşeceği ve sınırı. */
export type AiAccount = {
  /** Aylık sayacın tutulduğu kullanıcı (Business ekibinde: ekip SAHİBİ). Satın alınan kredi kişiseldir. */
  usageUserId: string;
  plan: string | undefined;
  limit: number | null;
  teamMember: boolean;
};

/**
 * BUSINESS YAPAY ZEKÂ HAKKI EKİP HAVUZUDUR: sahibi ve tüm üyeler ekip sahibinin sayacından harcar,
 * sınır ek koltukla büyür. Eskiden her üye kendi 100 hakkını alıyordu; üye çıkarıp yenisini eklemek
 * de sıfırdan hak doğuruyordu.
 *
 * Plan oturum anahtarından değil veritabanından doğrulanır: anahtar 15 dakika boyunca eski planı
 * taşıyabilir, ekipten çıkarılan üye bu sürede havuzdan harcayamamalı.
 */
export async function resolveAiAccount(userId: string, plan?: string, role?: string): Promise<AiAccount> {
  if (role === "ADMIN" || plan !== "BUSINESS") {
    return { usageUserId: userId, plan, limit: await resolveAiLimit(plan, role), teamMember: false };
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, isTeamMember: true, teamOwnerId: true },
  });
  if (user && user.plan !== "BUSINESS") {
    return { usageUserId: userId, plan: user.plan, limit: await resolveAiLimit(user.plan, role), teamMember: false };
  }
  const teamMember = Boolean(user?.isTeamMember && user.teamOwnerId);
  const ownerId = teamMember ? user!.teamOwnerId! : userId;
  const team = await prisma.team.findUnique({ where: { ownerId }, select: { extraSeats: true } });
  const base = (await resolveAiLimit("BUSINESS", role)) ?? 0;
  return {
    usageUserId: ownerId,
    plan: "BUSINESS",
    limit: businessMonthlyAiCredits(team?.extraSeats ?? 0, base),
    teamMember,
  };
}

export type AiQuota = {
  used: number;
  limit: number | null; // null = sınırsız (admin)
  remaining: number | null; // aylık kalan + bonus kredi
  /** Yalnızca plandan gelen AYLIK hakkın kalanı (kredi hariç); admin → null. */
  monthlyRemaining: number | null;
  bonus: number; // satın alınan kredi (kalıcı; ağır araçlar yalnız bunu kullanır)
  unlimited: boolean;
  resetAt: string;
  /** Bu ay araç bazında istek sayıları: { summarize: 5, chat: 3, ... } */
  byOp: Record<string, number>;
};

/** Json alanını güvenle Record<string, number>'a çevirir. */
function normalizeOpCounts(v: unknown): Record<string, number> {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const out: Record<string, number> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (typeof val === "number" && Number.isFinite(val)) out[k] = val;
    }
    return out;
  }
  return {};
}

export async function getAiQuota(
  userId: string,
  plan?: string,
  role?: string,
): Promise<AiQuota> {
  const { usageUserId, limit } = await resolveAiAccount(userId, plan, role);
  const yearMonth = currentYearMonth();
  const [row, user] = await Promise.all([
    prisma.aiUsage.findUnique({ where: { userId_yearMonth: { userId: usageUserId, yearMonth } } }),
    prisma.user.findUnique({ where: { id: userId }, select: { bonusAiCredits: true } }),
  ]);
  const used = row?.count ?? 0;
  const bonus = Math.max(0, user?.bonusAiCredits ?? 0);
  const monthlyRemaining = limit === null ? null : Math.max(0, limit - used);
  return {
    used,
    limit,
    // Aylık kalan bittiğinde bonus kredi devreye girer → toplam kalan gösterilir.
    remaining: limit === null ? null : (monthlyRemaining ?? 0) + bonus,
    monthlyRemaining,
    bonus,
    unlimited: limit === null,
    resetAt: nextMonthResetAt(),
    byOp: normalizeOpCounts(row?.operationCounts),
  };
}

/** Kullanıcının AI hakkı var mı (aylık VEYA bonus). İşlemden ÖNCE kontrol. */
export async function hasAiQuota(
  userId: string,
  plan?: string,
  role?: string,
): Promise<boolean> {
  if (role === "ADMIN") return true; // admin sınırsız
  const q = await getAiQuota(userId, plan, role);
  return (q.remaining ?? 0) > 0;
}

/**
 * İşlemden ÖNCE hak REZERVE eder. Tek bir koşullu güncelleme ile çalışır: kota
 * kontrolü ve düşüm aynı veritabanı işlemidir, dolayısıyla aynı anda gelen
 * isteklerin hepsi birden aynı hakkı harcayamaz.
 *
 * Eskiden önce "hakkın var mı" diye bakılıp sonra pahalı yapay zekâ çağrısı
 * yapılıyor, düşüm en sonda uygulanıyordu; 1 hakkı kalan bir kullanıcı aynı anda
 * 20 istek göndererek 20 ücretli çağrı yaptırabiliyordu.
 *
 * @returns rezerve edildiyse `true`; hak kalmadıysa `false`.
 */
/**
 * Hak rezerve eder. `units` > 1 olabilir: maliyeti belge boyutuyla büyüyen
 * araçlar (çeviri) tek bir hakla sınırsız harcama yaptıramaz.
 *
 * NEDEN ÖNEMLİ: Çeviri, belgeyi parçalara bölüp her parça için ayrı model
 * çağrısı yapar. Tek hak düşseydi 200 sayfalık bir belge, bir özetin ~80 katı
 * maliyet çıkarır ve abonelik ücretini kat kat aşardı.
 */
export async function reserveAiQuota(
  userId: string,
  plan?: string,
  role?: string,
  op?: string,
  units = 1,
): Promise<boolean> {
  const need = Math.max(1, Math.floor(units));
  const account = await resolveAiAccount(userId, plan, role);
  const ok = await reserveFromAccount(account, userId, op, need);
  if (ok && account.teamMember) await recordTeamActivity(userId, `ai-${op ?? "islem"}`);
  return ok;
}

async function reserveFromAccount(
  account: AiAccount,
  userId: string,
  op: string | undefined,
  need: number,
): Promise<boolean> {
  const yearMonth = currentYearMonth();
  const { usageUserId, limit } = account;

  // Sınırsız (admin): yalnızca sayaç ilerlet.
  if (limit === null) {
    await bumpUsageCounters(usageUserId, yearMonth, op, { incrementCount: true, amount: need });
    return true;
  }
  if (limit <= 0) {
    // Aylık hak yok; yalnızca satın alınmış ek kredi kullanılabilir.
    return reserveFromBonus(userId, yearMonth, op, need);
  }

  // 1) Aylık kotadan koşullu düşüm — satır varsa ve TAMAMI sığıyorsa tek adımda artır.
  const claimed = await prisma.aiUsage.updateMany({
    where: { userId: usageUserId, yearMonth, count: { lte: limit - need } },
    data: { count: { increment: need } },
  });
  if (claimed.count === 1) {
    await bumpOperationCounter(usageUserId, yearMonth, op);
    return true;
  }

  // 2) Satır henüz yoksa oluştur. Aynı anda başka istek oluşturduysa (benzersizlik
  //    çakışması) 1. adıma geri dön.
  const existing = await prisma.aiUsage.findUnique({
    where: { userId_yearMonth: { userId: usageUserId, yearMonth } },
  });
  if (!existing && need <= limit) {
    try {
      await prisma.aiUsage.create({
        data: { userId: usageUserId, yearMonth, count: need, operationCounts: op ? { [op]: 1 } : undefined },
      });
      return true;
    } catch {
      const retry = await prisma.aiUsage.updateMany({
        where: { userId: usageUserId, yearMonth, count: { lte: limit - need } },
        data: { count: { increment: need } },
      });
      if (retry.count === 1) {
        await bumpOperationCounter(usageUserId, yearMonth, op);
        return true;
      }
    }
  }

  // 3) Aylık kota yetmedi → satın alınmış ek krediden düş.
  return reserveFromBonus(userId, yearMonth, op, need);
}

/**
 * AĞIR ARAÇLAR için rezervasyon: YALNIZCA satın alınmış krediden düşer, aylık hakka dokunmaz.
 * Yönetici (ADMIN) bu kuralın DIŞINDADIR: hiçbir şey düşülmez, yalnız kullanım sayacı ilerler.
 *
 * @returns rezerve edildiyse `true`; kredi yetmediyse `false`.
 */
export async function reservePurchasedCredits(
  userId: string,
  role: string | undefined,
  op: string | undefined,
  units: number,
): Promise<boolean> {
  const need = Math.max(1, Math.floor(units));
  const yearMonth = currentYearMonth();
  if (role === "ADMIN") {
    await bumpUsageCounters(userId, yearMonth, op, { incrementCount: false });
    return true;
  }
  return reserveFromBonus(userId, yearMonth, op, need);
}

/** `reservePurchasedCredits` ile düşülen krediyi (iş hata verirse) geri yükler. Admin: işlem yok. */
export async function refundPurchasedCredits(
  userId: string,
  role: string | undefined,
  units: number,
): Promise<void> {
  if (role === "ADMIN") return;
  const back = Math.max(1, Math.floor(units));
  await prisma.user.updateMany({ where: { id: userId }, data: { bonusAiCredits: { increment: back } } });
}

/** Ek (satın alınmış) krediden koşullu düşüm — tamamı yoksa hiç düşmez. */
async function reserveFromBonus(
  userId: string,
  yearMonth: string,
  op?: string,
  units = 1,
): Promise<boolean> {
  const claimed = await prisma.user.updateMany({
    where: { id: userId, bonusAiCredits: { gte: units } },
    data: { bonusAiCredits: { decrement: units } },
  });
  if (claimed.count !== 1) {
    return false;
  }
  await bumpOperationCounter(userId, yearMonth, op);
  return true;
}

/**
 * Rezerve edilmiş hakkı geri verir. Yapay zekâ çağrısı hata verdiğinde çağrılır —
 * kullanıcı, kendisine hizmet verilmeyen bir istek için hak kaybetmez.
 */
export async function refundAiQuota(
  userId: string,
  plan?: string,
  role?: string,
  units = 1,
): Promise<void> {
  const back = Math.max(1, Math.floor(units));
  const yearMonth = currentYearMonth();
  const { usageUserId, limit } = await resolveAiAccount(userId, plan, role);
  if (limit === null) {
    await prisma.aiUsage.updateMany({
      where: { userId: usageUserId, yearMonth, count: { gte: back } },
      data: { count: { decrement: back } },
    });
    return;
  }
  const reverted = await prisma.aiUsage.updateMany({
    where: { userId: usageUserId, yearMonth, count: { gte: back } },
    data: { count: { decrement: back } },
  });
  if (reverted.count === 1) {
    return;
  }
  await prisma.user.updateMany({ where: { id: userId }, data: { bonusAiCredits: { increment: back } } });
}

/** Araç bazlı sayaç (analitik) — hak düşümünden bağımsız, en iyi çaba. */
async function bumpOperationCounter(userId: string, yearMonth: string, op?: string): Promise<void> {
  if (!op) return;
  await bumpUsageCounters(userId, yearMonth, op, { incrementCount: false });
}

async function bumpUsageCounters(
  userId: string,
  yearMonth: string,
  op: string | undefined,
  options: { incrementCount: boolean; amount?: number },
): Promise<void> {
  try {
    const row = await prisma.aiUsage.findUnique({ where: { userId_yearMonth: { userId, yearMonth } } });
    const counts = normalizeOpCounts(row?.operationCounts);
    if (op) counts[op] = (counts[op] ?? 0) + 1;
    await prisma.aiUsage.upsert({
      where: { userId_yearMonth: { userId, yearMonth } },
      create: {
        userId,
        yearMonth,
        count: options.incrementCount ? (options.amount ?? 1) : 0,
        operationCounts: op ? { [op]: 1 } : undefined,
      },
      update: {
        ...(options.incrementCount ? { count: { increment: options.amount ?? 1 } } : {}),
        ...(op ? { operationCounts: counts } : {}),
      },
    });
  } catch {
    /* sayaç analitiktir; hata hizmeti durdurmamalı */
  }
}

/** Top-up: kullanıcıya ek AI kredisi ekle (ödeme başarılı olunca çağrılır). */
export async function grantAiCredits(userId: string, amount: number): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) return;
  await prisma.user.update({ where: { id: userId }, data: { bonusAiCredits: { increment: Math.floor(amount) } } });
}

/** Ek AI kredisi paketleri — tek kaynak `lib/plan-catalogue.ts`. */
export { TOPUP_PACKS } from "../../lib/plan-catalogue.js";

/** Fatura kalem adı — top-up ödeme akışı bağlanınca payment.service basketItemName /
 * triggerInvoiceGeneration'a bu geçilecek (KDV + bireysel/kurumsal fatura zaten destekli). */
export const TOPUP_INVOICE_LABEL = "Ek AI Hizmet Bedeli";
export function topupInvoiceLabel(pack: { credits: number }): string {
  return `${TOPUP_INVOICE_LABEL} (${pack.credits} kredi)`;
}

export function topupPackById(id: string) {
  return TOPUP_PACKS_LIST.find((p) => p.id === id) ?? null;
}
