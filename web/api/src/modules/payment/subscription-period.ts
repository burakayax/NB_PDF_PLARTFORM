/**
 * ABONELİK DÖNEMİ KURALLARI — satın alma ve iadenin süre/koltuk etkisi.
 */
import type { Prisma } from "@prisma/client";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Bundan ileri tarihli bitişin (panelden verilen süresiz paket) üstüne süre eklenmez. */
const MAX_STACKABLE_REMAINING_DAYS = 400;

type PeriodOrg = {
  plan: string;
  subscriptionStatus: string | null;
  subscriptionExpiry: Date | null;
  overrideExpiresAt: Date | null;
};

/**
 * Yeni bitiş tarihi. Aynı paket süresi bitmeden yenilenirse süre KALAN GÜNLERİN ÜSTÜNE eklenir
 * (eskiden bugünden sayılıyor, erken yenileyen müşteri kalan günlerini kaybediyordu).
 */
export function nextSubscriptionExpiry(
  org: PeriodOrg | null,
  plan: string,
  days: number,
  now: number = Date.now(),
): Date {
  let start = now;
  const current = org?.subscriptionExpiry?.getTime() ?? 0;
  if (
    org &&
    org.plan === plan &&
    org.subscriptionStatus === "active" &&
    !org.overrideExpiresAt &&
    current > now &&
    current - now <= MAX_STACKABLE_REMAINING_DAYS * DAY_MS
  ) {
    start = current;
  }
  return new Date(start + days * DAY_MS);
}

export type RefundedCheckout = {
  conversationId: string;
  userId: string;
  organizationId: string | null;
  plan: string;
  seatsOnly: boolean;
  seatTerm?: string | null;
  extraSeats: number;
  subscriptionDays: number;
  cvPassHours: number | null;
  bonusAiCredits: number | null;
};

/** Ek ürün: iadesi PLANI düşürmez. */
export function isAddOnCheckout(c: Pick<RefundedCheckout, "seatsOnly" | "cvPassHours" | "bonusAiCredits">): boolean {
  return c.seatsOnly || c.cvPassHours != null || c.bonusAiCredits != null;
}

/**
 * İadenin hesaba etkisi (aynı transaction içinde; kayıt zaten "refunded" yapılmış olmalı):
 *  - Ek koltuk iadesi yalnız o koltukları geri alır (eskiden TÜM paketi iptal edip koltukları bırakıyordu).
 *  - Plan iadesi: üst üste yenilemede yalnız iade edilen dönemin günleri düşülür; geriye ödenmiş
 *    süre kalmıyorsa plan FREE olur.
 * Dönüş: kullanıcının planı FREE'ye düşürüldü mü.
 */
export async function applyRefundToAccount(
  tx: Prisma.TransactionClient,
  checkout: RefundedCheckout,
  now: number = Date.now(),
): Promise<{ downgraded: boolean }> {
  if (checkout.seatsOnly) {
    if (checkout.seatTerm === "MONTH") {
      // Süreli koltuk kendi kaydıyla silinir; paket koltuklarına dokunulmaz.
      await tx.teamSeatGrant.deleteMany({ where: { checkoutConversationId: checkout.conversationId } });
      return { downgraded: false };
    }
    const team = await tx.team.findUnique({ where: { ownerId: checkout.userId } });
    if (team) {
      await tx.team.update({
        where: { id: team.id },
        data: { extraSeats: Math.max(0, team.extraSeats - checkout.extraSeats) },
      });
    }
    return { downgraded: false };
  }
  if (isAddOnCheckout(checkout)) return { downgraded: false };

  const org = checkout.organizationId
    ? await tx.organization.findUnique({ where: { id: checkout.organizationId } })
    : null;

  if (org && org.plan === checkout.plan && org.subscriptionExpiry) {
    const shortened = org.subscriptionExpiry.getTime() - checkout.subscriptionDays * DAY_MS;
    if (shortened > now + DAY_MS) {
      const otherPaid = await tx.paymentCheckout.count({
        where: {
          userId: checkout.userId,
          plan: org.plan,
          status: "completed",
          seatsOnly: false,
          bonusAiCredits: null,
          cvPassHours: null,
          conversationId: { not: checkout.conversationId },
        },
      });
      if (otherPaid > 0) {
        await tx.organization.update({ where: { id: org.id }, data: { subscriptionExpiry: new Date(shortened) } });
        return { downgraded: false };
      }
    }
  }

  await tx.user.update({ where: { id: checkout.userId }, data: { plan: "FREE" } });
  if (checkout.organizationId) {
    await tx.organization.update({
      where: { id: checkout.organizationId },
      data: { plan: "FREE", subscriptionStatus: "canceled", subscriptionExpiry: null },
    });
  }
  return { downgraded: true };
}
