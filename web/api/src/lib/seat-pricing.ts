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
/** "1 aylık" koltuğun süresi. */
export const SEAT_MONTH_DAYS = 30;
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
  // Yıllıkta tam yıl, yenilemedeki koltuk fiyatıyla aynı çıkar (12 ay × 0,83).
  const factor = yearly ? (billedDays / 365) * 12 * SEAT_YEARLY_DISCOUNT : billedDays / 30;
  return { remainingDays, billedDays, yearly, factor, periodEndsAt: periodEndsAt.toISOString() };
}

/**
 * 1 AYLIK koltuk: bugünden 30 gün, aylık birim fiyat (yıllık indirimsiz). Yalnız paketin bitişine
 * 30 günden fazla varsa satılır; daha az kaldıysa kullanılamayacak güne ücret alınmaz,
 * "paket bitimine kadar" seçeneği zaten daha kısadır.
 */
export function monthSeatQuote(period: SeatQuote | null, now: number = Date.now()): SeatQuote | null {
  if (!period || period.remainingDays <= SEAT_MONTH_DAYS) return null;
  return {
    remainingDays: period.remainingDays,
    billedDays: SEAT_MONTH_DAYS,
    yearly: false,
    factor: 1,
    periodEndsAt: new Date(now + SEAT_MONTH_DAYS * DAY_MS).toISOString(),
  };
}

/** Ekip sahibi için "paket bitimine kadar" koltuk teklifi; geçerli bir Business dönemi yoksa null. */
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
    // Eski kayıtlarda ödeme döngüsü alanı yazılmıyordu; satın alınan gün sayısı esas alınır.
    select: { subscriptionDays: true },
  });
  return seatProration(endsAt, (lastPlan?.subscriptionDays ?? 0) >= 360);
}
