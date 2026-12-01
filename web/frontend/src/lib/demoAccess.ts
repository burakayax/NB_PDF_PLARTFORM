/**
 * DEMO HESABI — arayüz kilit kararları. Asıl kapı sunucudadır; tarayıcıda çalışan araçlarda
 * (dosya sunucuya gitmez) kilit yalnız buradadır.
 */
import type { DemoView } from "../api/demo";
import type { ContentPanel } from "./appViews";
import { AI_MODE_TO_TOOL_SLUG, AI_TOOL_MODES, PANEL_TO_TOOL_SLUG, SPECIAL_TOOL_PANELS } from "./appNavigation";

/**
 * Ekranın tamamını yapay zekâ ayarının açıp kapattığı araçlar.
 * `cv-olustur` burada YOK: CV oluşturucu yapay zekâsız da çalışır; ayar yalnız asistanını kapatır.
 */
export const AI_SCREEN_TOOL_IDS: readonly string[] = [
  "pdf-ozetle",
  "pdf-sohbet",
  "pdf-ceviri",
  "pdf-karsilastir",
  "pdf-veri-cikar",
  "hassas-veri-gizle",
  "sozlesme-denetci",
  "pdf-sinav-olustur",
];

/** Aynı ekranı paylaşan araçlar (sekmeli paneller): biri açıksa ekran açılır, panelde birlikte yönetilir. */
export const DEMO_TOOL_GROUPS: ReadonlyArray<{ key: string; panel: ContentPanel; label: string; ids: string[] }> = (
  [
    { key: "udf", panel: "udf", label: "UDF / UYAP araçları" },
    { key: "docconv", panel: "docconv", label: "Belge dönüştürücüler (metin, Markdown, RTF, ODT, EPUB)" },
    { key: "ocr", panel: "searchable", label: "Aranabilir PDF ve taranmış PDF'ten metin" },
  ] as const
).map((g) => ({
  ...g,
  ids: Object.entries(SPECIAL_TOOL_PANELS)
    .filter(([, panel]) => panel === g.panel)
    .map(([slug]) => slug),
}));

/** Adres/panel kimliği ile katalog kimliği farklı olanlar. */
const ALIASES: Record<string, string> = { "merge-pdf": "merge", "split-pdf": "split" };

export function isDemoToolAllowed(demo: DemoView, toolId: string): boolean {
  const id = ALIASES[toolId] ?? toolId;
  if (AI_SCREEN_TOOL_IDS.includes(id)) return demo.ai.enabled && demo.ai.tools.includes(id);
  const group = DEMO_TOOL_GROUPS.find((g) => g.ids.includes(id));
  if (group) return group.ids.some((x) => demo.tools.open.includes(x));
  return demo.tools.open.includes(id);
}

/** O an açık ekranın araç kimliği; araç ekranı değilse (profil, abonelik…) null. */
export function screenToolId(panel: ContentPanel, aiMode: string | null, featureId: string): string | null {
  if (panel === "tool") return featureId;
  if (panel === "ai") return aiMode ? (AI_MODE_TO_TOOL_SLUG[aiMode] ?? null) : null;
  return PANEL_TO_TOOL_SLUG[panel] ?? null;
}

/** Demo etkin ve açık ekrandaki araç kapalıysa o aracın kimliği. */
export function blockedDemoTool(
  demo: DemoView | null,
  panel: ContentPanel,
  aiMode: string | null,
  featureId: string,
): string | null {
  if (!demo || demo.status !== "ACTIVE") return null;
  const id = screenToolId(panel, aiMode, featureId);
  return id && !isDemoToolAllowed(demo, id) ? id : null;
}

/** "Gizle" seçiliyse bu araç menüde gösterilmez. */
export function isDemoToolHidden(demo: DemoView | null, toolId: string): boolean {
  return !!demo && demo.status === "ACTIVE" && demo.tools.lockedDisplay === "hidden" && !isDemoToolAllowed(demo, toolId);
}

export function hiddenDemoAiModes(demo: DemoView | null): string[] {
  return Object.entries(AI_TOOL_MODES)
    .filter(([slug]) => isDemoToolHidden(demo, slug))
    .map(([, mode]) => mode);
}

export type DemoGate = "consent" | "status" | "password";

export const isDemoFinishedStatus = (status: DemoView["status"]) => status === "EXPIRED" || status === "ENDED";

/**
 * Çalışma alanının önüne hangi ekran gelmeli? Sıra: ilk giriş onayı → durum bilgisi → şifre.
 * Süresi biten demoda bilgi bir kez gösterilir; sonra hesap sıradan ücretsiz hesaptır.
 */
export function demoGate(demo: DemoView | null): DemoGate | null {
  if (!demo) return null;
  if (demo.consentRequired) return "consent";
  if (isDemoFinishedStatus(demo.status)) return demo.noticePending ? "status" : null;
  if (demo.status !== "ACTIVE" && demo.status !== "CONVERTED") return "status";
  return demo.mustChangePassword ? "password" : null;
}

export function formatDemoDate(value: string | null, language: "tr" | "en"): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function demoTimeLeft(endsAt: string | null, language: "tr" | "en", now: number = Date.now()): string {
  if (!endsAt) return "";
  const ms = new Date(endsAt).getTime() - now;
  const tr = language === "tr";
  if (ms <= 0) return tr ? "süre doldu" : "expired";
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return tr ? `${days} gün kaldı` : `${days} day${days > 1 ? "s" : ""} left`;
  const hours = Math.floor(ms / 3_600_000);
  if (hours >= 1) return tr ? `${hours} saat kaldı` : `${hours} h left`;
  return tr ? "1 saatten az kaldı" : "under 1 h left";
}
