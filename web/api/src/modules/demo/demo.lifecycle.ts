import type { DemoAccount, Plan, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { releaseFinishedDemo } from "./demo.release.js";
import { demoStatus, loadDemoContext } from "./demo.state.js";

const HOUR_MS = 3_600_000;

/**
 * Girişte: son giriş zamanı yazılır; süre "ilk girişte başlar" seçildiyse burada başlar.
 * İki cihazdan aynı anda giriş süreyi iki kez başlatmaz (koşullu güncelleme).
 */
export async function recordDemoLogin(userId: string, now: Date = new Date()): Promise<void> {
  const ctx = await loadDemoContext(userId);
  if (!ctx) {
    // Demo olmayan kullanıcının girişinde yazma yapılmaz.
    const released = await prisma.demoAccount.findUnique({ where: { userId } });
    if (released?.releasedAt && !released.convertedAt) {
      await prisma.demoAccount.update({ where: { id: released.id }, data: { lastLoginAt: now } });
    }
    return;
  }
  const { account } = ctx;
  if (ctx.status === "AWAITING_LOGIN" && account.startMode === "FIRST_LOGIN") {
    await prisma.demoAccount.updateMany({
      where: { id: account.id, startsAt: null },
      data: { startsAt: now, endsAt: new Date(now.getTime() + (account.durationHours ?? 24) * HOUR_MS) },
    });
  }
  await prisma.demoAccount.update({
    where: { id: account.id },
    data: { lastLoginAt: now, ...(account.firstLoginAt ? {} : { firstLoginAt: now }) },
  });
}

/** Demo kullanıcısının oturum sınırı; demo değilse null (genel sınır geçerli). */
export async function demoSessionLimit(userId: string): Promise<number | null> {
  const ctx = await loadDemoContext(userId);
  return ctx ? ctx.config.security.maxSessions : null;
}

/**
 * PAKET SATIN ALINDI → demo biter. Ödeme kaydıyla AYNI transaction içinde çağrılır: yalnız
 * başarılı ödemede çalışır. Paketin kendisini ve dönemini ödeme akışı yazar; burada demonun
 * kilit, sayaç ve özel limitleri kaldırılır.
 */
export async function convertDemoOnPurchase(
  tx: Prisma.TransactionClient,
  userId: string,
  plan: Plan,
): Promise<boolean> {
  const done = await tx.demoAccount.updateMany({
    where: { userId, convertedAt: null },
    data: { convertedAt: new Date(), convertedPlan: plan, endedAt: null, suspendedAt: null, mustChangePassword: false },
  });
  if (done.count === 0) return false;
  const user = await tx.user.findUnique({ where: { id: userId }, select: { organizationId: true } });
  if (user?.organizationId) {
    await tx.organization.update({
      where: { id: user.organizationId },
      data: {
        // Demo döneminde bitmiş/FREE'ye düşmüş kayıt kalmasın: satın alma dönemi sıfırdan başlar.
        subscriptionExpiry: null,
        customDailyLimit: null,
        bonusDailyOperations: 0,
        currentDayOperations: 0,
        currentMonthOperations: 0,
      },
    });
  }
  return true;
}

/** Süresi dolan ya da bitirilen demoları ücretsiz hesaba çevirir (giriş yapmayanlar için de). */
export async function releaseFinishedDemos(now: Date = new Date()): Promise<number> {
  const rows = await prisma.demoAccount.findMany({
    where: {
      convertedAt: null,
      releasedAt: null,
      purgedAt: null,
      userId: { not: null },
      OR: [{ endedAt: { not: null } }, { endsAt: { lte: now } }, { startsAt: null, firstLoginDeadline: { lte: now } }],
    },
  });
  let n = 0;
  for (const row of rows) if (await releaseFinishedDemo(row, now)) n++;
  return n;
}

/**
 * SİLİNMİŞ DEMO KAYDINDA KİŞİSEL VERİ SAKLAMA SÜRESİ (KVKK md. 4 "amaçla sınırlı saklama", md. 7).
 * Yönetici demoyu silince ad, şirket ve not hemen silinir; e-posta adresi itiraz/ispat için 1 yıl
 * kalır (silinen demo arşiviyle aynı süre, `DEMO_ARCHIVE_RETENTION_DAYS`). Süre dolunca e-posta ve
 * kalan kişisel alanlar anonimleştirilir; tarihler ve sayaçlar (kişisel veri değil) kalır.
 * Görev günlük çalışır; Yönetmelik'in periyodik imha için koyduğu 6 ay üst sınırının çok altında.
 */
export const DELETED_DEMO_PERSONAL_DATA_DAYS = 365;
export const ANONYMIZED_EMAIL_SUFFIX = "@anonim.invalid";

export async function anonymizeDeletedDemoRecords(now: Date = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - DELETED_DEMO_PERSONAL_DATA_DAYS * 86_400_000);
  const rows = await prisma.demoAccount.findMany({
    where: { purgedAt: { lte: cutoff }, NOT: { emailSnapshot: { endsWith: ANONYMIZED_EMAIL_SUFFIX } } },
    select: { id: true },
  });
  for (const row of rows) {
    await prisma.demoAccount.update({
      where: { id: row.id },
      data: {
        emailSnapshot: `silindi-${row.id.slice(0, 8)}${ANONYMIZED_EMAIL_SUFFIX}`,
        nameSnapshot: null,
        company: null,
        note: null,
        cookieChoice: null,
        emailError: null,
      },
    });
  }
  if (rows.length > 0) {
    await prisma.adminAuditLog.create({
      data: {
        userEmail: "system@retention",
        action: "RETENTION_ANONYMIZE_DEMO_RECORDS",
        summary: `${rows.length} silinmiş demo kaydı anonimleştirildi (silinmeden ${DELETED_DEMO_PERSONAL_DATA_DAYS} gün sonra).`,
      },
    });
  }
  return rows.length;
}

/** Demonun fiilen bittiği an; henüz bitmediyse null. */
export function demoFinishedAt(
  a: Pick<DemoAccount, "convertedAt" | "endedAt" | "suspendedAt" | "startsAt" | "endsAt" | "firstLoginDeadline">,
  now: Date = new Date(),
): Date | null {
  const status = demoStatus(a, now);
  if (status === "ENDED") return a.endedAt;
  if (status === "EXPIRED") return a.startsAt ? a.endsAt : a.firstLoginDeadline;
  return null;
}

/** Silinen demo hesaplarının ayrı arşivi, yasal süresi dolunca temizlenir. */
export async function purgeExpiredDemoArchives(now: Date = new Date()): Promise<number> {
  const done = await prisma.demoRecordArchive.deleteMany({ where: { retainUntil: { lte: now } } });
  return done.count;
}
