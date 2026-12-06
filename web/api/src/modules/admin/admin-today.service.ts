import { prisma } from "../../lib/prisma.js";
import { REAL_USERS } from "../demo/demo.stats.js";

/**
 * YÖNETİM — "Bugün" ekranı için salt-okunur özet.
 * Dönem: days=1 (bugün, UTC gün başı) ya da 7/30 (son N gün). Önceki dönem aynı uzunlukta hemen öncesidir.
 * Bekleyen işler: faturası kesilmemiş tamamlanmış ödeme, onay bekleyen sosyal gönderi, yanıtsız geri bildirim, bekleyen ödeme.
 */
export type AdminToday = {
  days: number;
  visitors: { current: number; previous: number };
  newUsers: { current: number; previous: number };
  pending: { invoices: number; socialDrafts: number; unansweredFeedback: number; checkouts: number };
};

const DAY = 86_400_000;

function startOfTodayUtc(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export function periodBounds(days: number, now = Date.now()) {
  const todayStart = startOfTodayUtc(now);
  const curFrom = days <= 1 ? todayStart : now - days * DAY;
  const len = days <= 1 ? DAY : days * DAY;
  const prevFrom = curFrom - len;
  return { curFrom: new Date(curFrom), prevFrom: new Date(prevFrom), prevTo: new Date(curFrom) };
}

export async function getAdminToday(daysRaw: number): Promise<AdminToday> {
  const days = daysRaw === 7 || daysRaw === 30 ? daysRaw : 1;
  const { curFrom, prevFrom, prevTo } = periodBounds(days);
  const sessions = async (from: Date, to?: Date) =>
    (
      await prisma.pageView.groupBy({
        by: ["sessionId"],
        where: { createdAt: to ? { gte: from, lt: to } : { gte: from } },
      })
    ).length;
  const users = (from: Date, to?: Date) =>
    prisma.user.count({ where: { ...REAL_USERS, createdAt: to ? { gte: from, lt: to } : { gte: from } } });

  const [vCur, vPrev, uCur, uPrev, invoices, socialDrafts, unansweredFeedback, checkouts] = await Promise.all([
    sessions(curFrom),
    sessions(prevFrom, prevTo),
    users(curFrom),
    users(prevFrom, prevTo),
    Promise.all([
      prisma.paymentCheckout.count({ where: { status: "completed", invoiceStatus: { in: ["scheduled", "processing"] } } }),
      prisma.invoice.count({ where: { status: "pending", checkout: { invoiceStatus: null } } }),
    ]).then(([a, b]) => a + b),
    prisma.socialPost.count({ where: { status: "DRAFT", clearedAt: null } }),
    prisma.toolRating.count({ where: { comment: { not: null }, repliedAt: null, OR: [{ userId: { not: null } }, { contactEmail: { not: null } }] } }),
    prisma.paymentCheckout.count({ where: { status: "pending" } }),
  ]);
  return {
    days,
    visitors: { current: vCur, previous: vPrev },
    newUsers: { current: uCur, previous: uPrev },
    pending: { invoices, socialDrafts, unansweredFeedback, checkouts },
  };
}

export type AdminMarketingStats = { members: number; consented: number; unsubscribed30d: number; couponUses30d: number; activeCoupons: number };

/** Pazarlama ekranı üst kutuları (salt okunur). */
export async function getAdminMarketingStats(): Promise<AdminMarketingStats> {
  const since = new Date(Date.now() - 30 * DAY);
  const [members, consented, unsubscribed30d, couponUses30d, activeCoupons] = await Promise.all([
    prisma.user.count({ where: REAL_USERS }),
    prisma.user.count({ where: { ...REAL_USERS, marketingConsent: true, marketingUnsubscribedAt: null } }),
    prisma.user.count({ where: { marketingUnsubscribedAt: { gte: since } } }),
    prisma.couponUse.count({ where: { createdAt: { gte: since } } }),
    prisma.coupon.count({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] } }),
  ]);
  return { members, consented, unsubscribed30d, couponUses30d, activeCoupons };
}
