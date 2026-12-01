/**
 * DÖNEM İÇİNDE EK KOLTUK FİYATI.
 *
 * KURAL: Ek koltuk, mevcut paket dönemiyle birlikte biter; yenilemede yeniden ücretlendirilir.
 * Bu yüzden dönem ortasında alınan koltuk için KALAN GÜN kadar ücret alınır:
 *   birim fiyat × (kalan gün / 30) × (yıllık dönemdeyse 0,83)
 * En az 7 gün ücretlendirilir (koltuğun aylık işlem ve yapay zekâ havuzu hemen açılır; son gün
 * birkaç kuruşa havuz büyütülemesin).
 */
import { prisma } from "./prisma.js";
import { effectiveOrgPlan } from "./team-entitlement.js";

export const SEAT_MIN_BILLED_DAYS = 7;
export const SEAT_YEARLY_DISCOUNT = 0.83;
/** Bundan uzun dönem (ör. panelden verilen süresiz paket) için koltuk kendiliğinden satılmaz. */
const MAX_SELF_SERVICE_PERIOD_DAYS = 366;
const DAY_MS = 24 * 60 * 60 * 1000;

export type SeatQuote = {
  remainingDays: number;
  billedDays: number;
  yearly: boolean;
  /** Koltuk birim fiyatıyla çarpılacak katsayı. */
  factor: number;
  periodEndsAt: string;
};

export function seatProration(periodEndsAt: Date, yearly: boolean, now: number = Date.now()): SeatQuote | null {
  const remainingDays = Math.ceil((periodEndsAt.getTime() - now) / DAY_MS);
  if (remainingDays <= 0 || remainingDays > MAX_SELF_SERVICE_PERIOD_DAYS) return null;
  const billedDays = Math.max(SEAT_MIN_BILLED_DAYS, remainingDays);
  const factor = (billedDays / 30) * (yearly ? SEAT_YEARLY_DISCOUNT : 1);
  return { remainingDays, billedDays, yearly, factor, periodEndsAt: periodEndsAt.toISOString() };
}

/** Ekip sahibi için şu anki koltuk teklifi; geçerli bir Business dönemi yoksa null. */
export async function getSeatQuote(ownerId: string): Promise<SeatQuote | null> {
  const owner = await prisma.user.findUnique({ where: { id: ownerId }, include: { organization: true } });
  const org = owner?.organization;
  if (!org || effectiveOrgPlan(org) !== "BUSINESS") return null;
  const endsAt = org.overrideExpiresAt ?? org.subscriptionExpiry;
  if (!endsAt) return null;
  const lastPlan = await prisma.paymentCheckout.findFirst({
    where: {
      userId: ownerId,
      plan: "BUSINESS",
      status: "completed",
      seatsOnly: false,
      bonusAiCredits: null,
      cvPassHours: null,
    },
    orderBy: { completedAt: "desc" },
    select: { billingCycle: true },
  });
  return seatProration(endsAt, lastPlan?.billingCycle === "YEARLY");
}
