export type QrKind = "url" | "text" | "wifi" | "tel" | "mail" | "wa";
export type WifiSecurity = "WPA" | "WEP" | "nopass";

/** Wi‑Fi karekodunda ayraç sayılan işaretlerin (ters bölü dahil) önüne ters bölü konur. */
const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

/** WhatsApp ülke koduyla ister; "0555 …" yazılan Türkiye numarası "90555…" olur. */
function waNumber(v: string): string {
  const d = v.replace(/\D+/g, "").replace(/^00/, "");
  return d.length === 11 && d.startsWith("0") ? `9${d}` : d;
}

/** Girilen değer seçilen türe uymuyorsa kullanıcıya söylenecek cümle; uyuyorsa null. */
export function qrInputProblem(kind: QrKind, value: string, tr: boolean): string | null {
  const v = value.trim();
  if (!v) return tr ? "İçeriği doldurun." : "Fill in the content.";
  if ((kind === "tel" || kind === "wa") && (!/^[+\d\s().-]+$/.test(v) || v.replace(/\D+/g, "").length < 3))
    return tr ? "Telefon numarasını yalnız rakamlarla yazın." : "Enter the phone number using digits only.";
  if (kind === "mail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return tr ? "Geçerli bir e‑posta adresi yazın (örn. ad@ornek.com)." : "Enter a valid email address.";
  return null;
}

/** Karekodun içine yazılacak metin. */
export function qrPayload(kind: QrKind, value: string, extra: string, security: WifiSecurity): string {
  const v = value.trim();
  switch (kind) {
    case "wifi": return `WIFI:T:${security};S:${esc(v)};P:${esc(extra)};;`;
    case "tel": return `tel:${v.replace(/[\s().-]+/g, "")}`;
    case "mail": return `mailto:${v}${extra.trim() ? `?subject=${encodeURIComponent(extra.trim())}` : ""}`;
    case "wa": return `https://wa.me/${waNumber(v)}${extra.trim() ? `?text=${encodeURIComponent(extra.trim())}` : ""}`;
    case "url": return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
    default: return value;
  }
}
