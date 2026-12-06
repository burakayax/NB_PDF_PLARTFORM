/**
 * Yeni yıldız ya da yorum gelince yöneticiye e-posta.
 *
 * Puan uçları misafire açık olduğundan günlük bir üst sınır var: biri toplu oy basarsa
 * yönetici posta kutusu (ve gönderim kotası) dolmaz. Kayıtların tamamı panelde durur.
 */
import { env } from "../../config/env.js";
import { logger } from "../../lib/file-log.js";
import { sendMail } from "../../lib/mailer.js";

export const MAX_NOTICES_PER_DAY = 50;

let day = "";
let sent = 0;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function ratingNoticeContent(p: { toolSlug: string; value: number; comment: string | null }) {
  const stars = "★".repeat(p.value) + "☆".repeat(5 - p.value);
  const subject = `${p.comment ? "Yeni yorum" : "Yeni puan"}: ${p.value}/5 — ${p.toolSlug}`;
  // Ziyaretçinin e-postası bilerek yazılmaz; yanıt yönetim panelinden verilir.
  const lines = [
    `Araç: ${p.toolSlug}`,
    `Puan: ${stars} (${p.value}/5)`,
    p.comment ? `Yorum: ${p.comment}` : "Yorum yok.",
    "Yanıtlamak için yönetim panelini açın.",
  ];
  return { subject, text: lines.join("\n"), html: lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("") };
}

/** Gönderim hatası ziyaretçinin puanını etkilemez. */
export async function notifyAdminOfRating(p: { toolSlug: string; value: number; comment: string | null }): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    sent = 0;
  }
  if (sent >= MAX_NOTICES_PER_DAY) return;
  sent += 1;
  try {
    await sendMail({ to: env.ADMIN_EMAIL, ...ratingNoticeContent(p) });
  } catch (err) {
    logger.error("tool-rating", "puan bildirimi gönderilemedi", { detail: String(err) });
  }
}
