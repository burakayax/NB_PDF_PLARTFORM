/**
 * Araç puanları — yönetim uçları (`/api/admin/tool-ratings`).
 *
 * NEDEN AYRI DOSYA: Misafire açık oylama uçlarıyla aynı yerde durursa, bir gün
 * biri yanlışlıkla bu uçları da açık listeye ekleyebilir. Yönetim uçları ayrı
 * dosyada ve ayrı kök altında; `requireAdmin` zinciri `/api/admin` üzerinde.
 */

import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../../lib/async-handler.js";
import { escapeHtml } from "../../lib/email-html.js";
import { HttpError } from "../../lib/http-error.js";
import { sendMail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";
import { requireAdmin } from "../../middleware/admin.middleware.js";
import {
  BEST_RATING,
  COMMENT_ASKED_BELOW,
  MIN_RATINGS_TO_PUBLISH,
  PUBLIC_RATINGS_ENABLED,
  adminBreakdown,
  clearComment,
  commentCount,
  MAX_STORED_COMMENTS,
  markReplied,
  ratingForReply,
  recentComplaints,
} from "./tool-rating.service.js";

export const toolRatingAdminRouter: Router = Router();

// Admin korumasi her yonlendiricide AYRI uygulaniyor (bkz. socialRouter);
// "/api/admin" kokunde toplu bir koruma YOK. Bu satir olmadan uc aciktir.
toolRatingAdminRouter.use(requireAdmin);

toolRatingAdminRouter.get(
  "/",
  asyncHandler(async (request, response) => {
    const rawLimit = Number(request.query.limit);
    const limit = Number.isFinite(rawLimit) ? rawLimit : 50;
    const [tools, comments, storedComments] = await Promise.all([
      adminBreakdown(),
      recentComplaints(limit),
      commentCount(),
    ]);

    const totalRatings = tools.reduce((sum, t) => sum + t.ratingCount, 0);
    const weighted = tools.reduce((sum, t) => sum + t.ratingValue * t.ratingCount, 0);

    response.json({
      /** Eşik ve ölçek — panel bunları sabit yazmasın, kaynağı burası. */
      minRatingsToPublish: MIN_RATINGS_TO_PUBLISH,
      /** Puanlar ziyaretçiye/Google'a açık mı (şu an hayır). */
      publicRatings: PUBLIC_RATINGS_ENABLED,
      commentAskedBelow: COMMENT_ASKED_BELOW,
      bestRating: BEST_RATING,
      totals: {
        ratings: totalRatings,
        comments: storedComments,
        maxComments: MAX_STORED_COMMENTS,
        toolsRated: tools.length,
        average: totalRatings > 0 ? Math.round((weighted / totalRatings) * 10) / 10 : 0,
        publishable: tools.filter((t) => t.publishable).length,
      },
      tools,
      comments,
    });
  }),
);

/** Tek yorumu sil: yalnız yazı (ve yanıt adresi) gider, yıldız ve puan sayısı DEĞİŞMEZ. */
toolRatingAdminRouter.delete(
  "/:id/comment",
  asyncHandler(async (request, response) => {
    const id = String(request.params.id ?? "");
    const ok = await clearComment(id);
    if (!ok) throw new HttpError(404, "Yorum bulunamadı.");
    await prisma.adminAuditLog.create({
      data: {
        userEmail: request.authUser?.email ?? "admin",
        action: "TOOL_RATING_COMMENT_DELETE",
        summary: "Araç puanı yorumu panelden silindi (yıldız korundu).",
      },
    });
    response.json({ ok: true });
  }),
);

const replySchema = z.object({
  message: z.string().trim().min(5).max(3000),
});

/**
 * Yoruma ELLE yanıt: yönetici metni yazar, "Gönder" der, e-posta tek kişiye gider.
 *
 * Toplu/otomatik gönderim YOK (Patron kararı). Bu e-posta pazarlama değil, kişinin kendi
 * bıraktığı geri bildirime cevaptır; yalnız o yorumu bırakırken verdiği adrese (veya
 * "haber verin" dediği üye hesabına) gider. Aynı yoruma ikinci yanıt da gönderilebilir.
 */
toolRatingAdminRouter.post(
  "/:id/reply",
  asyncHandler(async (request, response) => {
    const parsed = replySchema.safeParse(request.body);
    if (!parsed.success) throw new HttpError(400, "Yanıt en az 5 karakter olmalı.");
    const id = String(request.params.id ?? "");
    const target = await ratingForReply(id);
    if (!target) throw new HttpError(404, "Bu yorum için yanıt adresi yok.");

    const message = parsed.data.message;
    const subject = "Geri bildiriminiz hakkında — PDF PLATFORM";
    const text = [
      message,
      "",
      "—",
      "Bu e-posta, PDF PLATFORM'da bir araç için bıraktığınız geri bildirime yanıt olarak,",
      "yalnızca sizin verdiğiniz izinle gönderildi. Başka bir amaçla kullanılmaz.",
    ].join("\n");
    const html = `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0f172a">
<div style="white-space:pre-wrap">${escapeHtml(message)}</div>
<hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0" />
<p style="font-size:12px;color:#64748b;margin:0">Bu e-posta, PDF PLATFORM'da bir araç için bıraktığınız geri bildirime yanıt olarak, yalnızca sizin verdiğiniz izinle gönderildi. Başka bir amaçla kullanılmaz.</p>
</div>`;

    try {
      await sendMail({ to: target.replyTo, subject, html, text });
    } catch {
      throw new HttpError(503, "E-posta gönderilemedi. Daha sonra tekrar deneyin.");
    }
    await markReplied(id, message);
    await prisma.adminAuditLog.create({
      data: {
        userEmail: request.authUser?.email ?? "admin",
        action: "TOOL_RATING_REPLY",
        summary: `Araç puanı yorumuna yanıt gönderildi (${target.toolSlug}).`,
      },
    });
    response.json({ ok: true });
  }),
);
