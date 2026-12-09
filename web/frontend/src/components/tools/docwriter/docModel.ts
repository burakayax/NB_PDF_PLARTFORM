/**
 * Yazı editörü — belge modeli: sayfa ayarları, yazı tipleri, ölçü dönüşümleri.
 * (Ekranda gösterim, PDF üretimi ve kayıt hep bu tek yerden okur.)
 */
export type PageSizeId = "A4" | "A3" | "A5" | "Letter" | "Legal";
export type Orientation = "portrait" | "landscape";
export type PageNumberFormat = "none" | "n" | "page-n" | "page-n-of-m" | "n-of-m";
export type Align = "left" | "center" | "right";

/** Nokta (pt) cinsinden kâğıt ölçüleri (dikey). */
export const PAGE_SIZES: Record<PageSizeId, { w: number; h: number; label: string }> = {
  A4: { w: 595.28, h: 841.89, label: "A4 (210 × 297 mm)" },
  A3: { w: 841.89, h: 1190.55, label: "A3 (297 × 420 mm)" },
  A5: { w: 419.53, h: 595.28, label: "A5 (148 × 210 mm)" },
  Letter: { w: 612, h: 792, label: "Letter (8,5 × 11 in)" },
  Legal: { w: 612, h: 1008, label: "Legal (8,5 × 14 in)" },
};

export type Margins = { top: number; right: number; bottom: number; left: number };

export const MARGIN_PRESETS: { id: string; label: string; m: Margins }[] = [
  { id: "normal", label: "Normal (25 mm)", m: { top: 25, right: 25, bottom: 25, left: 25 } },
  { id: "narrow", label: "Dar (12,7 mm)", m: { top: 12.7, right: 12.7, bottom: 12.7, left: 12.7 } },
  { id: "moderate", label: "Orta (19 mm)", m: { top: 25.4, right: 19.1, bottom: 25.4, left: 19.1 } },
  { id: "wide", label: "Geniş (38 mm yan)", m: { top: 25.4, right: 38.1, bottom: 25.4, left: 38.1 } },
];

export type PageSettings = {
  size: PageSizeId;
  orientation: Orientation;
  margins: Margins;
  headerText: string;
  footerText: string;
  pageNumbers: PageNumberFormat;
  pageNumberAlign: Align;
  /** İlk sayfada üst/alt bilgi ve sayfa numarası görünmesin (kapak sayfaları için). */
  skipFirstPage: boolean;
  watermark: string;
  defaultFont: FontId;
  defaultSize: number;
  title: string;
  author: string;
};

export const DEFAULT_SETTINGS: PageSettings = {
  size: "A4",
  orientation: "portrait",
  margins: MARGIN_PRESETS[0]!.m,
  headerText: "",
  footerText: "",
  pageNumbers: "none",
  pageNumberAlign: "center",
  skipFirstPage: false,
  watermark: "",
  defaultFont: "Carlito",
  defaultSize: 11,
  title: "",
  author: "",
};

export const MM_TO_PT = 72 / 25.4;
export const PX_TO_PT = 0.75;

export function pageDims(s: Pick<PageSettings, "size" | "orientation">): { w: number; h: number } {
  const p = PAGE_SIZES[s.size] ?? PAGE_SIZES.A4;
  return s.orientation === "landscape" ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}

/** Yazılabilir alanın genişliği (pt). */
export function contentWidthPt(s: PageSettings): number {
  return pageDims(s).w - (s.margins.left + s.margins.right) * MM_TO_PT;
}

// ── Yazı tipleri ────────────────────────────────────────────────────────────

export type FontId = "Carlito" | "Liberation Sans" | "Liberation Serif" | "Liberation Mono";

/** Kimlik = hem ekrandaki @font-face adı hem PDF'e gömülen ailenin adı. Word'deki karşılıkları ölçü uyumludur. */
export const FONTS: { id: FontId; label: string; file: string; webFile: string; generic: string }[] = [
  { id: "Carlito", label: "Calibri", file: "Carlito", webFile: "Carlito", generic: "sans-serif" },
  { id: "Liberation Sans", label: "Arial", file: "LiberationSans", webFile: "LiberationSans", generic: "sans-serif" },
  { id: "Liberation Serif", label: "Times New Roman", file: "LiberationSerif", webFile: "LiberationSerif", generic: "serif" },
  { id: "Liberation Mono", label: "Courier New", file: "LiberationMono", webFile: "LiberationMono", generic: "monospace" },
];

export const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72];

/** "\"Liberation Serif\", serif" → FontId; tanınmazsa null. */
export function parseFontId(value: unknown): FontId | null {
  if (typeof value !== "string") return null;
  const first = value.split(",")[0]!.replace(/["']/g, "").trim().toLowerCase();
  return FONTS.find((f) => f.id.toLowerCase() === first || f.label.toLowerCase() === first)?.id ?? null;
}

/** "14pt" / "18px" / "12" → pt. */
export function parseFontSizePt(value: unknown): number | null {
  if (typeof value === "number") return value > 0 ? value : null;
  if (typeof value !== "string") return null;
  const m = /^\s*([\d.]+)\s*(pt|px)?\s*$/i.exec(value);
  if (!m) return null;
  const n = parseFloat(m[1]!);
  if (!(n > 0)) return null;
  return m[2]?.toLowerCase() === "px" ? n * PX_TO_PT : n;
}

// ── Serbest (yüzen) nesneler ────────────────────────────────────────────────

export type FloatKind = "image" | "chart" | "text" | "rect" | "ellipse" | "line";

/** Sayfaya serbestçe konan nesne. Konum/ölçü pt; y = yazı alanının üstünden (sayfa sayfa akar). */
export type FloatObj = {
  id: string;
  kind: FloatKind;
  x: number;
  y: number;
  w: number;
  h: number;
  front: boolean;
  opacity: number;
  src?: string;
  chart?: import("./chartModel").ChartSpec;
  text?: string;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  align?: Align;
  fill?: string;
  stroke?: string;
  strokeW?: number;
};

export type DocJson = { type?: string; attrs?: Record<string, unknown>; content?: DocJson[]; marks?: { type: string; attrs?: Record<string, unknown> }[]; text?: string };

export const newId = (): string => `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Yazı alanının (marjlar düşülmüş) yüksekliği, pt. */
export function contentHeightPt(s: PageSettings): number {
  return pageDims(s).h - (s.margins.top + s.margins.bottom) * MM_TO_PT;
}
