import { z } from "zod";
import { HttpError } from "../../lib/http-error.js";
import { TERMS_VERSION, legalAcceptanceRows } from "../../lib/legal-version.js";
import { prisma } from "../../lib/prisma.js";
import { recordMarketingConsent, SIGNUP_CONSENT_TEXT } from "../email/marketing-consent.service.js";

/**
 * İLK GİRİŞ ONAYI. Demo hesabını yönetici açar; sözleşme/aydınlatma kabulü, çerez seçimi ve
 * (isteğe bağlı) ticari ileti izni kullanıcıdan ilk girişinde burada alınır.
 *
 * Ticari ileti izni normal kayıtla AYNI deftere yazılır: İYS yükleme dosyası o defterden üretilir.
 */

export const DEMO_CONSENT_REQUIRED_MESSAGE = "Devam etmeden önce açılan ekrandaki onayları tamamlayın.";

export const demoConsentSchema = z.object({
  termsAccepted: z.literal(true, { message: "Hizmet Şartları'nı kabul etmelisiniz." }),
  privacyNoticeRead: z.literal(true, { message: "Aydınlatma metnini okuduğunuzu onaylamalısınız." }),
  /** İsteğe bağlı: işaretlenmeden de devam edilir. */
  marketingConsent: z.boolean(),
  cookies: z.object({ analytics: z.boolean(), errorMonitoring: z.boolean(), marketing: z.boolean() }),
  language: z.enum(["tr", "en"]).default("tr"),
});
export type DemoConsentInput = z.infer<typeof demoConsentSchema>;

const yesNo = (v: boolean) => (v ? "evet" : "hayır");

export function cookieChoiceText(c: DemoConsentInput["cookies"]): string {
  return `analitik: ${yesNo(c.analytics)}, hata izleme: ${yesNo(c.errorMonitoring)}, pazarlama: ${yesNo(c.marketing)}`;
}

export async function acceptDemoConsent(
  userId: string,
  input: DemoConsentInput,
  ctx: { ip: string | null; userAgent: string | null },
  now: Date = new Date(),
): Promise<void> {
  const account = await prisma.demoAccount.findUnique({ where: { userId } });
  if (!account) throw new HttpError(404, "Demo hesabı bulunamadı.");
  const cookies = cookieChoiceText(input.cookies);
  const first = await prisma.$transaction(async (tx) => {
    // Koşullu güncelleme: iki sekmeden gönderilse de kanıt bir kez yazılır.
    const claim = await tx.demoAccount.updateMany({
      where: { id: account.id, consentAcceptedAt: null },
      data: { consentAcceptedAt: now, cookieChoice: cookies },
    });
    if (claim.count === 0) return false;
    await tx.user.update({
      where: { id: userId },
      data: {
        termsAcceptedAt: now,
        termsVersion: TERMS_VERSION,
        ...(input.marketingConsent ? { marketingConsent: true, marketingConsentAt: now, marketingUnsubscribedAt: null } : {}),
      },
    });
    const rows = [
      ...legalAcceptanceRows("demo_first_login", ctx),
      { ...legalAcceptanceRows("demo_first_login", ctx)[0]!, kind: "cookie_choice", version: cookies },
    ];
    await tx.legalAcceptanceLog.createMany({ data: rows.map((r) => ({ ...r, userId, isDemo: true })) });
    return true;
  });
  if (!first || !input.marketingConsent) return;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return;
  await recordMarketingConsent({
    userId,
    email: user.email,
    granted: true,
    source: "demo_first_login",
    consentText: SIGNUP_CONSENT_TEXT[input.language],
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });
}

/** "Demo süreniz bitti" bilgisi okundu: bir daha gösterilmez. */
export async function markDemoNoticeSeen(userId: string, now: Date = new Date()): Promise<void> {
  await prisma.demoAccount.updateMany({
    where: { userId, releasedAt: { not: null }, noticeSeenAt: null },
    data: { noticeSeenAt: now },
  });
}
