/**
 * Robotun "kim kullanabilir" cümlesi. Rozet kartlardakiyle aynı kaynaktan (toolAccess) gelir;
 * yönetim panelinde erişim değiştiyse sunucunun plan listesi geçerli olur.
 */
import type { PlanDefinition } from "../../api/subscription";
import { localizedPlanDisplayName } from "../../i18n/plans";
import { AI_SOON_TOOL_IDS } from "../aiAvailability";
import type { Tool } from "../toolCatalog";
import { toolAccessBadge, type AccessTone } from "../toolAccess";
import { lowestPlanFor } from "../toolPlanAccess";

export type AccessLine = { tone: AccessTone; text: string; detail?: string };

export function accessLine(tool: Tool, plans: PlanDefinition[] | null, tr: boolean, aiNotOpen: boolean): AccessLine {
  const badge = toolAccessBadge(tool, tr, aiNotOpen);
  if (aiNotOpen && badge.tone === "ai" && (AI_SOON_TOOL_IDS.has(tool.id) || tool.ai)) {
    return { tone: "ai", text: tr ? "Bu araç çok yakında açılıyor." : "This tool opens very soon.", detail: badge.detail };
  }

  let tone = badge.tone;
  let planName: string | null = null;
  // Özel kuralı olmayan araçta (açıklaması yok) paneldeki güncel plan listesi esas alınır.
  if (!badge.detail && !tool.free) {
    const lowest = lowestPlanFor(plans, tool.id);
    if (lowest === "FREE") tone = "account";
    else if (lowest) {
      tone = lowest === "STARTER" ? "starter" : "plus";
      planName = localizedPlanDisplayName(lowest, tr ? "tr" : "en");
    }
  }

  const text =
    tone === "guest"
      ? tr ? "Üye olmadan hemen kullanabilirsiniz." : "You can use it right away, no account needed."
      : tone === "account"
        ? tr ? "Ücretsiz hesap açarak kullanabilirsiniz." : "Available with a free account."
        : tr
          ? `Bu araç ücretli bölümde yer alıyor (${planName ?? (tone === "plus" ? "Plus" : "Başlangıç")} ve üzeri).`
          : `This tool is part of our paid plans (${planName ?? (tone === "plus" ? "Plus" : "Starter")} and above).`;
  // Kart açıklamasındaki yönetici notu ("varsayılan 1") ziyaretçiye gösterilmez.
  return { tone, text, detail: badge.detail?.replace(/ \((varsayılan|default) \d+\)/, "") };
}
