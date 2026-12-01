import { prisma } from "../../lib/prisma.js";
import { PLAN_CHECKOUT_WHERE } from "../payment/subscription-period.js";

/**
 * İLK 7 GÜN YAPAY ZEKÂ SINIRI (2026-12-01 kararı): paket parası 7 gün içinde tamamen iade edilebildiği
 * için, bu sürede aylık yapay zekâ hakkının yalnız bir kısmı açıktır; 8. gün tamamı açılır. Beklemek
 * istemeyen müşteri 7 günlük iade garantisinden vazgeçerek tamamını hemen açabilir.
 *
 * - Yalnız PAKET ödemesinde ve yalnız bu kuraldan sonra tamamlanan ödemede uygulanır
 *   (`aiUsedBeforeMonth` dolu): koşulu görmeden ödeyen müşteri kısıtlanmaz.
 * - Satın alınan yapay zekâ kredisi etkilenmez.
 * - Aşağıda olmayan paketlerde (Başlangıç 5, Plus 15) hakkın tamamı baştan açıktır.
 */
export const AI_OPEN_DURING_REFUND_WINDOW: Readonly<Record<string, number>> = { PRO: 10, BUSINESS: 40 };

/** İade süresiyle aynı olmalı (payment.service REFUND_WINDOW_DAYS); testle korunur. */
export const AI_HOLD_DAYS = 7;

const HOLD_MS = AI_HOLD_DAYS * 24 * 60 * 60 * 1000;

export type AiRefundHold = {
  /** İlk 7 günde açık olan hak. */
  openUnits: number;
  /** Bu takvim ayında şu an harcanabilecek en yüksek sayaç değeri. */
  monthLimit: number;
  unlocksAt: Date;
};

const recentPlanPayments = (ownerId: string) => ({
  userId: ownerId,
  status: "completed",
  ...PLAN_CHECKOUT_WHERE,
  completedAt: { gt: new Date(Date.now() - HOLD_MS) },
});

/** Sınır yoksa null. `limit` paketin tam aylık hakkıdır; `yearMonth` sayacın ayı. */
export async function findAiRefundHold(
  ownerId: string,
  plan: string,
  limit: number,
  yearMonth: string,
): Promise<AiRefundHold | null> {
  const openUnits = AI_OPEN_DURING_REFUND_WINDOW[plan];
  if (openUnits === undefined || openUnits >= limit) return null;
  const payment = await prisma.paymentCheckout.findFirst({
    where: recentPlanPayments(ownerId),
    orderBy: { completedAt: "desc" },
    select: { plan: true, completedAt: true, aiUsedBefore: true, aiUsedBeforeMonth: true, aiFullAccessAt: true },
  });
  if (!payment || payment.plan !== plan || payment.aiFullAccessAt || !payment.aiUsedBeforeMonth) return null;

  const before = payment.aiUsedBefore ?? 0;
  let monthLimit = before + openUnits;
  if (payment.aiUsedBeforeMonth !== yearMonth) {
    // Süre iki takvim ayına yayıldı: önceki ayda ödemeden SONRA harcanan, açık haktan düşülür.
    const previous = await prisma.aiUsage.findUnique({
      where: { userId_yearMonth: { userId: ownerId, yearMonth: payment.aiUsedBeforeMonth } },
      select: { count: true },
    });
    monthLimit = Math.max(0, openUnits - Math.max(0, (previous?.count ?? 0) - before));
  }
  if (monthLimit >= limit) return null;
  return { openUnits, monthLimit, unlocksAt: new Date(payment.completedAt!.getTime() + HOLD_MS) };
}

/**
 * "Tamamını şimdi aç": son 7 gündeki bütün paket ödemelerine vazgeçme kaydı düşülür (biri açık
 * bırakılsaydı hak harcanıp o ödeme iade edilebilirdi). Dönüş: işaretlenen ödeme sayısı.
 */
export async function waiveRefundForFullAiAccess(ownerId: string, actorUserId: string): Promise<number> {
  const updated = await prisma.paymentCheckout.updateMany({
    where: { ...recentPlanPayments(ownerId), aiFullAccessAt: null },
    data: { aiFullAccessAt: new Date(), aiFullAccessByUserId: actorUserId },
  });
  return updated.count;
}
