/**
 * ARAÇ GÖRÜNEN ADI — kayıt ve rapor ekranlarında teknik kimlik yerine kullanıcıya gösterilen ad.
 * Ekip etkinlik kayıtları artık tarayıcıdan gönderilmez; sunucuda tutulur (api: lib/team-activity.ts).
 */
import { sidebarToolLabel } from "../i18n/workspace";
import type { FeatureKey } from "../api/subscription";
import type { Language } from "../i18n/landing";

/**
 * Aracın kullanıcıya gösterilen adı. Kayıtlı olmayan bir kimlik gelirse
 * (henüz listeye eklenmemiş yeni araç) kimliğin kendisine düşer — kayıt
 * tutulamamasındansa teknik ad daha iyidir.
 */
export function toolDisplayName(toolId: string, language: Language): string {
  try {
    return sidebarToolLabel(toolId as FeatureKey, language) || toolId;
  } catch {
    return toolId;
  }
}
