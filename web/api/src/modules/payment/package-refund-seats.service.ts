/**
 * PAKET İLE BİRLİKTE KOLTUK İADESİ (2026-12-01): paket 7 gün içinde iade edilip hesap Ücretsiz plana
 * düşerse, paketten SONRA ayrıca alınan ek koltukların ücreti de iade edilir (koltuk paketsiz kullanılamaz).
 * Paket iade edilmeden koltuk ücreti tek başına iade edilmez.
 */
import type { PaymentCheckout } from "@prisma/client";
import { env } from "../../config/env.js";
import { logger } from "../../lib/file-log.js";
import { sendMail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";
import { processRefund, REFUND_WINDOW_DAYS } from "./payment.service.js";

export type SeatRefundIssuer = (
  checkout: PaymentCheckout,
) => Promise<{ ok: boolean; requiresManualReview?: boolean; error?: string }>;

export type SeatRefundSummary = {
  /** Kaydı "iade edildi" yapılan koltuk ödemesi sayısı (elle ödenecekler dahil). */
  refunded: number;
  /** Parası ödeme kuruluşundan otomatik gönderilemeyen: yönetici elle öder. */
  manual: string[];
  /** İade edilemeyen: kayıt "tamamlandı" kalır, yönetici panelden yeniden dener. */
  failed: string[];
  /** Kurumsal alıcı: iade faturası beklenen. */
  awaitingInvoice: string[];
};

export async function refundSeatsBoughtAfterPackage(
  packageConversationId: string,
  issue: SeatRefundIssuer,
  opts: {
    /** İadenin istendiği an (kurumsal alıcıda para sonradan ödenir). */
    requestedAt?: Date;
    /** true: faturası kesilmiş kurumsal koltuk ödemesi için önce iade faturası istenir. */
    corporateWaitsForInvoice?: boolean;
  } = {},
): Promise<SeatRefundSummary> {
  const summary: SeatRefundSummary = { refunded: 0, manual: [], failed: [], awaitingInvoice: [] };
  const plan = await prisma.paymentCheckout.findUnique({ where: { conversationId: packageConversationId } });
  if (!plan || plan.seatsOnly || plan.bonusAiCredits != null || plan.cvPassHours != null) return summary;

  const boughtAt = plan.completedAt ?? plan.createdAt;
  const requestedAt = opts.requestedAt ?? new Date();
  // Süre geçtikten sonraki iade yöneticinin takdiridir; koltukları kendiliğinden kapsamaz.
  if (requestedAt.getTime() - boughtAt.getTime() > REFUND_WINDOW_DAYS * 24 * 60 * 60 * 1000) return summary;

  const seats = await prisma.paymentCheckout.findMany({
    where: { userId: plan.userId, status: "completed", seatsOnly: true, completedAt: { gte: boughtAt } },
    orderBy: { completedAt: "asc" },
  });

  for (const seat of seats) {
    try {
      if (opts.corporateWaitsForInvoice) {
        const { findCorporateIssuedInvoice, requestReturnInvoice } = await import("./return-invoice.service.js");
        const invoice = await findCorporateIssuedInvoice(seat.id);
        if (invoice) {
          if (invoice.returnStatus !== "requested" && invoice.returnStatus !== "received") {
            await requestReturnInvoice(invoice, "paket iadesiyle birlikte ek koltuk", false);
          }
          summary.awaitingInvoice.push(seat.conversationId);
          continue;
        }
      }
      let manual = false;
      const result = await processRefund(
        seat.conversationId,
        "package_refund_extra_seats",
        async () => {
          const issued = await issue(seat);
          manual = issued.requiresManualReview === true;
          return issued;
        },
        { ignoreWindow: true, withPackage: true },
      );
      if (result.ok) {
        summary.refunded += 1;
        if (manual) summary.manual.push(seat.conversationId);
      } else if (result.reason !== "already_refunded") {
        summary.failed.push(seat.conversationId);
      }
    } catch (err) {
      logger.error("payment", "[seat-refund] paketle birlikte koltuk iadesi hata verdi", err instanceof Error ? err.message : err);
      summary.failed.push(seat.conversationId);
    }
  }

  if (summary.failed.length > 0 || summary.manual.length > 0) {
    const lines = [
      `Paket iadesiyle birlikte iade edilmesi gereken ek koltuk ödemeleri için işlem gerekiyor (paket kaydı: ${packageConversationId}).`,
      ...(summary.failed.length > 0 ? [`İade EDİLEMEDİ, panelden yeniden iade edin: ${summary.failed.join(", ")}`] : []),
      ...(summary.manual.length > 0 ? [`Parası ELLE gönderilmeli: ${summary.manual.join(", ")}`] : []),
    ];
    await sendMail({
      to: env.ADMIN_EMAIL,
      subject: "Ek koltuk iadesi: elle işlem gerekiyor",
      text: lines.join("\n"),
      html: lines.map((l) => `<p>${l}</p>`).join(""),
    }).catch((err) => logger.error("payment", "[seat-refund] yönetici e-postası gönderilemedi", String(err)));
  }
  return summary;
}
