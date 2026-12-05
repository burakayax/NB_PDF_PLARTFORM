/**
 * Ziyaret kaydına yazılacak sayfa yolu: gerçek adres, kişisel veri olmadan.
 *
 * Sorgu ve # kısmı hiç alınmaz (token, e-posta, ödeme kimliği oradadır). Yoldaki
 * kimlik/anahtar parçaları (/imzala/<anahtar>, /invite/<kod>…) ":id" olur.
 * Yönetim yolları "/admin" ve "/nbadmin" ile başlamaya devam eder (sunucu süzgeci).
 */
const SECRET_AFTER: ReadonlySet<string> = new Set(["imzala", "invite", "team-invite", "reset-password", "verify-email"]);
/** Herkese açık içerik: adres adı uzun ve rakamlı olabilir, olduğu gibi kalır. */
const PUBLIC_SLUG_AFTER: ReadonlySet<string> = new Set(["tools", "blog"]);

export function toTrackedPath(pathname: string): string {
  const parts = (pathname.split(/[?#]/)[0] ?? "").split("/").filter(Boolean);
  const out: string[] = [];
  for (const part of parts) {
    const prev = out[out.length - 1] ?? "";
    const slug = /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/.test(part);
    const looksLikeId = /^\d+$/.test(part) || (part.length >= 16 && /\d/.test(part));
    const safe = !SECRET_AFTER.has(prev) && slug && (PUBLIC_SLUG_AFTER.has(prev) || !looksLikeId);
    out.push(safe ? part : ":id");
    if (!safe) break;
  }
  return `/${out.join("/")}`.slice(0, 160);
}
