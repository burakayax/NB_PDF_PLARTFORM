import { env } from "../../config/env.js";
import { senderIdentity } from "../email/sender-identity.service.js";
import { formatDemoDate } from "./demo.state.js";

/** Demo hesabı e-postası: açık zemin, mavi başlık/adımlar, turuncu giriş düğmesi, yeşil ve sarı kutular. */

export const DEMO_PLAN_LABELS: Record<string, string> = {
  FREE: "Ücretsiz",
  STARTER: "Başlangıç",
  PLUS: "Plus",
  PRO: "Pro",
  BUSINESS: "İşletme",
};

export type DemoEmailInput = {
  fullName: string;
  email: string;
  password: string;
  plan: string;
  startMode: "NOW" | "FIRST_LOGIN" | "SCHEDULED";
  startsAt: Date | null;
  endsAt: Date | null;
  durationHours: number | null;
  firstLoginDeadline: Date | null;
  forcePasswordChange: boolean;
  /** Demo ayarı ve site genelindeki ödeme anahtarı birlikte açıksa true. */
  paymentsOpen: boolean;
};

const C = {
  page: "#eef3fb",
  card: "#ffffff",
  line: "#dbe4f0",
  ink: "#0f172a",
  body: "#334155",
  muted: "#556377",
  brand: "#1d4ed8",
  brandDark: "#1e3a8a",
  brandSoft: "#eff6ff",
  brandLine: "#bfdbfe",
  cta: "#c2410c",
  okBg: "#ecfdf5",
  okLine: "#a7f3d0",
  okInk: "#065f46",
  warnBg: "#fffbeb",
  warnLine: "#fcd34d",
  warnInk: "#78350f",
};
const FONT = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "Consolas,'SFMono-Regular',Menlo,monospace";
const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function demoDurationLabel(hours: number): string {
  return hours % 24 === 0 ? `${hours / 24} gün` : `${hours} saat`;
}

type Part = { text: string; bold?: boolean };
const t = (text: string): Part => ({ text });
const b = (text: string): Part => ({ text, bold: true });

function stepsFor(i: DemoEmailInput): Part[][] {
  const steps: Part[][] = [
    [t("İnternet tarayıcınızda "), b("pdfplatform.app"), t(" adresini açın.")],
    [t("Sağ üstteki "), b("“Giriş Yap”"), t(" düğmesine basın (telefonda düğmede “Giriş / Kayıt” yazar).")],
    [t("Yukarıdaki "), b("e-posta adresini ve şifreyi"), t(" yazın.")],
    [t("Giriş formundaki "), b("“Giriş Yap”"), t(" düğmesine basın.")],
  ];
  if (i.forcePasswordChange) steps.push([t("Açılan ekranda "), b("yeni şifrenizi belirleyin"), t(".")]);
  steps.push(
    [t("Kullanmak istediğiniz aracı seçin.")],
    [t("Dosyanızı yükleyin ve ekrandaki adımları izleyin.")],
    [t("İşlem tamamlanınca sonucu indirin.")],
  );
  return steps;
}

type Period = { rows: Array<{ label: string; value: string; end?: boolean }>; note: string };

function periodFor(i: DemoEmailInput): Period {
  const rows: Period["rows"] = [{ label: "Paket", value: DEMO_PLAN_LABELS[i.plan] ?? i.plan }];
  const topMenu = "Bitiş tarihini giriş yaptıktan sonra üst menüde de görebilirsiniz.";
  if (i.startMode === "FIRST_LOGIN") {
    rows.push({ label: "Süre", value: demoDurationLabel(i.durationHours ?? 24), end: true });
    if (i.firstLoginDeadline) rows.push({ label: "Son ilk giriş", value: formatDemoDate(i.firstLoginDeadline) });
    return { rows, note: `Süreniz ilk girişinizde başlar. ${topMenu}` };
  }
  if (i.startsAt) rows.push({ label: "Başlangıç", value: formatDemoDate(i.startsAt) });
  if (i.endsAt) rows.push({ label: "Bitiş", value: formatDemoDate(i.endsAt), end: true });
  const note =
    i.startMode === "SCHEDULED" && i.startsAt
      ? `Hesabınızı ${formatDemoDate(i.startsAt)} tarihinden itibaren kullanabilirsiniz. ${topMenu}`
      : topMenu;
  return { rows, note };
}

const upgradeText = (open: boolean) =>
  open
    ? "Demo süresinin bitmesini beklemeden “Yükselt” düğmesiyle paketleri inceleyebilirsiniz. Ödemeniz tamamlandığında satın aldığınız paket hemen başlar."
    : "Devam etmek için bizimle iletişime geçin.";

/** Süre bitince ne olacağı: davette ve hatırlatmada aynı cümle. */
export const AFTER_DEMO_TEXT = "Demo süresi bittiğinde hesabınız silinmez; ücretsiz hesaba dönüşür. Aynı e-posta ve şifreyle girmeye devam edebilirsiniz.";

const siteUrl = () => env.FRONTEND_ORIGIN.replace(/\/$/, "");
/** Sitenin altında yayınlanan iletişim adresi. Gönderen SMTP hesabı (kişisel olabilir) müşteriye GÖSTERİLMEZ. */
export const PUBLIC_CONTACT_EMAIL = "info@pdfplatform.app";
export const demoContactAddress = () => senderIdentity().contactEmail || PUBLIC_CONTACT_EMAIL;

const h2 = (text: string) =>
  `<h2 style="margin:30px 0 12px;font-family:${FONT};font-size:17px;line-height:1.4;color:${C.brandDark};">${text}</h2>`;
const p = (html: string, extra = "") =>
  `<p style="margin:0 0 10px;font-family:${FONT};font-size:15px;line-height:1.65;color:${C.body};${extra}">${html}</p>`;

function rowsTable(rows: Array<{ label: string; valueHtml: string }>, bg: string, border: string): string {
  const body = rows
    .map((r, i) => {
      const sep = i < rows.length - 1 ? `border-bottom:1px solid ${border};` : "";
      return `<tr>
<td style="padding:12px 0 12px 18px;width:110px;${sep}font-family:${FONT};font-size:13px;color:${C.muted};vertical-align:middle;">${r.label}</td>
<td style="padding:12px 18px 12px 8px;${sep}font-family:${FONT};font-size:15px;font-weight:700;color:${C.ink};vertical-align:middle;word-break:break-word;">${r.valueHtml}</td>
</tr>`;
    })
    .join("");
  return `<table ${TABLE} width="100%" style="width:100%;border-collapse:separate;background:${bg};border:1px solid ${border};border-radius:12px;">${body}</table>`;
}

function box(title: string, text: string, bg: string, border: string, ink: string): string {
  return `<table ${TABLE} width="100%" style="width:100%;margin-top:20px;border-collapse:separate;"><tr>
<td style="padding:15px 18px;background:${bg};border:1px solid ${border};border-radius:12px;font-family:${FONT};font-size:15px;line-height:1.65;color:${ink};"><strong style="display:block;margin-bottom:3px;">${title}</strong>${text}</td>
</tr></table>`;
}

export function renderDemoEmail(i: DemoEmailInput): { subject: string; html: string; text: string } {
  const url = siteUrl();
  const period = periodFor(i);
  // E-posta adresi giriş kutusunu doldurur; şifre ASLA bağlantıya konmaz.
  const loginUrl = `${url}/login?email=${encodeURIComponent(i.email)}`;
  const steps = stepsFor(i);
  const contact = demoContactAddress();
  const greeting = `Merhaba ${i.fullName.trim() || ""}`.trim() + ",";
  const subject = "PDF PLATFORM demo hesabınız hazır";

  const stepRows = steps
    .map((parts, n) => {
      const sep = n < steps.length - 1 ? `border-bottom:1px solid ${C.line};` : "";
      const html = parts.map((x) => (x.bold ? `<b style="color:${C.ink};">${esc(x.text)}</b>` : esc(x.text))).join("");
      return `<tr>
<td style="width:42px;padding:11px 0;vertical-align:top;${sep}"><div style="width:28px;height:28px;border-radius:14px;background:${C.brand};color:#ffffff;text-align:center;line-height:28px;font-family:${FONT};font-size:14px;font-weight:700;">${n + 1}</div></td>
<td style="padding:13px 0 11px;vertical-align:top;${sep}font-family:${FONT};font-size:15px;line-height:1.6;color:${C.body};">${html}</td>
</tr>`;
    })
    .join("");

  const credentials = rowsTable(
    [
      { label: "E-posta", valueHtml: esc(i.email) },
      {
        label: "Şifre",
        valueHtml: `<span style="display:inline-block;font-family:${MONO};font-size:14px;font-weight:600;letter-spacing:0.3px;background:#ffffff;border:1px dashed ${C.brand};border-radius:5px;padding:2px 7px;user-select:all;-webkit-user-select:all;color:${C.brandDark};">${esc(i.password)}</span>`,
      },
    ],
    C.brandSoft,
    C.brandLine,
  );
  const periodTable = rowsTable(
    period.rows.map((r) => ({
      label: r.label,
      valueHtml: r.end ? `<span style="color:${C.cta};">${esc(r.value)}</span>` : esc(r.value),
    })),
    C.card,
    C.line,
  );

  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<meta name="format-detection" content="telephone=no, date=no, address=no" />
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;color:${C.page};">Giriş bilgileriniz ve adım adım kullanım.</div>
<table ${TABLE} width="100%" bgcolor="${C.page}" style="background-color:${C.page};"><tr><td align="center" style="padding:24px 12px;">
<table ${TABLE} width="600" style="width:100%;max-width:600px;background:${C.card};border:1px solid ${C.line};border-top:6px solid ${C.brand};border-radius:14px;border-collapse:separate;overflow:hidden;">
<tr><td style="padding:26px 30px 0;">
<table ${TABLE} width="100%" style="width:100%;border-bottom:1px solid ${C.line};"><tr>
<td style="padding-bottom:16px;vertical-align:middle;"><img src="${url}/emblem.png" width="34" height="34" alt="" style="vertical-align:middle;border:0;margin-right:9px;" /><span style="vertical-align:middle;font-family:${FONT};font-size:18px;font-weight:800;color:${C.ink};">PDF <span style="color:${C.brand};">PLATFORM</span></span></td>
<td align="right" style="padding-bottom:16px;vertical-align:middle;"><span style="display:inline-block;white-space:nowrap;font-family:${FONT};font-size:12px;font-weight:700;color:${C.brandDark};background:${C.brandSoft};border:1px solid ${C.brandLine};border-radius:99px;padding:4px 12px;">Demo hesabı</span></td>
</tr></table>
</td></tr>
<tr><td style="padding:0 30px 30px;">
<h1 style="margin:22px 0 10px;font-family:${FONT};font-size:25px;line-height:1.3;color:${C.ink};">Demo hesabınız hazır</h1>
${p(esc(greeting))}
${p("Sizin için bir PDF PLATFORM demo hesabı oluşturduk. Aşağıdaki adımlarla kullanmaya başlayabilirsiniz.")}
${h2("Giriş bilgileriniz")}
${credentials}
${h2("Nasıl başlarsınız?")}
<table ${TABLE} width="100%" style="width:100%;">${stepRows}</table>
<table ${TABLE} align="center" style="margin:22px auto 8px;"><tr><td align="center" bgcolor="${C.cta}" style="background-color:${C.cta};border-radius:10px;">
<a href="${loginUrl}" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">Demo Hesabıma Giriş Yap</a>
</td></tr></table>
${p("veya tarayıcınıza pdfplatform.app yazın", `text-align:center;font-size:13px;color:${C.muted};`)}
${h2("Demo bilgileriniz")}
${periodTable}
${p(esc(period.note), `margin-top:8px;font-size:13px;color:${C.muted};`)}
${p(esc(AFTER_DEMO_TEXT), `margin-top:6px;font-size:13px;color:${C.muted};`)}
${box("Devam etmek isterseniz", upgradeText(i.paymentsOpen), C.okBg, C.okLine, C.okInk)}
${box("Güvenliğiniz için", "Bu bilgiler size özeldir. Lütfen başkalarıyla paylaşmayın.", C.warnBg, C.warnLine, C.warnInk)}
${p(`Sorularınız için: <a href="mailto:${esc(contact)}" style="color:${C.brand};font-weight:700;">${esc(contact)}</a>`, "margin-top:24px;")}
${p(`İyi çalışmalar,<br /><b style="color:${C.ink};">PDF PLATFORM</b>`)}
</td></tr>
<tr><td style="padding:18px 30px;background:#f8fafc;border-top:1px solid ${C.line};font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">NB Global Studio · PDF PLATFORM<br />Bu e-posta, adınıza demo hesabı oluşturulduğu için gönderildi.</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

  return { subject, html, text: renderDemoInviteText(i) };
}

/** Düz metin: hem e-postanın metin sürümü hem panelden "davet metnini kopyala". */
export function renderDemoInviteText(i: DemoEmailInput): string {
  const period = periodFor(i);
  return [
    "PDF PLATFORM demo hesabınız hazır",
    "",
    `Merhaba ${i.fullName.trim()}`.trim() + ",",
    "",
    "Giriş bilgileriniz",
    `E-posta: ${i.email}`,
    `Şifre: ${i.password}`,
    "",
    "Nasıl başlarsınız?",
    ...stepsFor(i).map((parts, n) => `${n + 1}. ${parts.map((x) => x.text).join("")}`),
    "",
    `Giriş sayfası: ${siteUrl()}/login?email=${encodeURIComponent(i.email)}`,
    "",
    "Demo bilgileriniz",
    ...period.rows.map((r) => `${r.label}: ${r.value}`),
    period.note,
    AFTER_DEMO_TEXT,
    "",
    "Devam etmek isterseniz",
    upgradeText(i.paymentsOpen),
    "",
    "Güvenliğiniz için: Bu bilgiler size özeldir. Lütfen başkalarıyla paylaşmayın.",
    "",
    `Sorularınız için: ${demoContactAddress()}`,
    "",
    "İyi çalışmalar,",
    "PDF PLATFORM",
  ].join("\n");
}

/**
 * BİTİŞE YAKIN HATIRLATMA. Hizmet bilgilendirmesidir: ticari ileti izni olmayana da gider, bu
 * yüzden kampanya/indirim/tanıtım metni İÇERMEZ.
 */
export function renderDemoReminderEmail(i: { fullName: string; endsAt: Date; paymentsOpen: boolean }): {
  subject: string;
  html: string;
  text: string;
} {
  const url = siteUrl();
  const contact = demoContactAddress();
  const end = formatDemoDate(i.endsAt);
  const greeting = `Merhaba ${i.fullName.trim()}`.trim() + ",";
  const subject = "PDF PLATFORM demo süreniz yakında bitiyor";
  const next = i.paymentsOpen
    ? "Aynı haklarla devam etmek isterseniz giriş yaptıktan sonra “Yükselt” düğmesini kullanabilirsiniz."
    : "Aynı haklarla devam etmek isterseniz bizimle iletişime geçebilirsiniz.";
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.page};-webkit-text-size-adjust:100%;">
<table ${TABLE} width="100%" bgcolor="${C.page}" style="background-color:${C.page};"><tr><td align="center" style="padding:24px 12px;">
<table ${TABLE} width="600" style="width:100%;max-width:600px;background:${C.card};border:1px solid ${C.line};border-top:6px solid ${C.brand};border-radius:14px;border-collapse:separate;overflow:hidden;">
<tr><td style="padding:26px 30px 30px;">
<span style="font-family:${FONT};font-size:18px;font-weight:800;color:${C.ink};">PDF <span style="color:${C.brand};">PLATFORM</span></span>
<h1 style="margin:22px 0 10px;font-family:${FONT};font-size:23px;line-height:1.3;color:${C.ink};">Demo süreniz yakında bitiyor</h1>
${p(esc(greeting))}
${box("Bitiş tarihi", esc(end), C.warnBg, C.warnLine, C.warnInk)}
${p(esc(AFTER_DEMO_TEXT), "margin-top:18px;")}
${p(esc(next))}
<table ${TABLE} align="center" style="margin:22px auto 8px;"><tr><td align="center" bgcolor="${C.cta}" style="background-color:${C.cta};border-radius:10px;">
<a href="${url}/login" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">Hesabıma Giriş Yap</a>
</td></tr></table>
${p(`Sorularınız için: <a href="mailto:${esc(contact)}" style="color:${C.brand};font-weight:700;">${esc(contact)}</a>`, "margin-top:24px;")}
${p(`İyi çalışmalar,<br /><b style="color:${C.ink};">PDF PLATFORM</b>`)}
</td></tr>
<tr><td style="padding:18px 30px;background:#f8fafc;border-top:1px solid ${C.line};font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted};">NB Global Studio · PDF PLATFORM<br />Bu e-posta, demo hesabınızın süresi hakkında bilgilendirmedir.</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
  const text = [
    "Demo süreniz yakında bitiyor",
    "",
    greeting,
    "",
    `Bitiş tarihi: ${end}`,
    "",
    AFTER_DEMO_TEXT,
    next,
    "",
    `Giriş sayfası: ${url}/login`,
    `Sorularınız için: ${contact}`,
    "",
    "İyi çalışmalar,",
    "PDF PLATFORM",
  ].join("\n");
  return { subject, html, text };
}
