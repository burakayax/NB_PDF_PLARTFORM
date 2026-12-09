/**
 * Yazı editörü — güvenlik süzgeçleri. Belge; yapıştırılan HTML, yerel kayıt ve kullanıcı girişinden gelir;
 * bunların hiçbiri güvenilmez. Ekrana/SVG'ye/PDF'e giren her değer buradan geçer.
 */
import { sanitizeChart } from "./chartModel";
import { DEFAULT_SETTINGS, FONTS, MARGIN_PRESETS, PAGE_SIZES, type Align, type FloatKind, type FloatObj, type FontId, type PageNumberFormat, type PageSettings, type PageSizeId } from "./docModel";

const HEX = /^#[0-9a-f]{6}$/i;
const IMG = /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i;
/** Tek bir belgedeki resim verisi üst sınırı (yerel kayıt / bellek koruması). */
export const MAX_DATA_URL = 40 * 1024 * 1024;

export const safeColor = (v: unknown, fallback = ""): string => (typeof v === "string" && HEX.test(v) ? v : fallback);
export const safeImageSrc = (v: unknown): string => (typeof v === "string" && v.length < MAX_DATA_URL && IMG.test(v) ? v : "");
export const safeFont = (v: unknown): FontId => (FONTS.find((f) => f.id === v)?.id ?? DEFAULT_SETTINGS.defaultFont);

const num = (v: unknown, min: number, max: number, d: number): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};
const KINDS: FloatKind[] = ["image", "chart", "text", "rect", "ellipse", "line"];
const ALIGNS: Align[] = ["left", "center", "right"];

/** Yerel kayıttan/dışarıdan gelen serbest nesneleri güvenli biçime getirir; bozuk olanı atar. */
export function sanitizeFloats(input: unknown): FloatObj[] {
  if (!Array.isArray(input)) return [];
  const out: FloatObj[] = [];
  for (const raw of input.slice(0, 200)) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    if (!KINDS.includes(r.kind as FloatKind)) continue;
    const kind = r.kind as FloatKind;
    const o: FloatObj = {
      id: typeof r.id === "string" && /^[a-z0-9]{1,40}$/i.test(r.id) ? r.id : `o${out.length}${Math.random().toString(36).slice(2, 7)}`,
      kind,
      x: num(r.x, -2000, 5000, 0), y: num(r.y, 0, 200000, 0), w: num(r.w, 4, 5000, 100), h: num(r.h, 4, 5000, 60),
      front: r.front !== false,
      opacity: num(r.opacity, 0.05, 1, 1),
    };
    if (kind === "image") { o.src = safeImageSrc(r.src); if (!o.src) continue; }
    if (kind === "chart") o.chart = sanitizeChart(r.chart);
    if (kind === "text") {
      o.text = String(r.text ?? "").slice(0, 5000);
      o.fontSize = num(r.fontSize, 4, 200, 12);
      o.color = safeColor(r.color, "#111827");
      o.bold = r.bold === true;
      o.align = ALIGNS.includes(r.align as Align) ? (r.align as Align) : "left";
    }
    o.fill = safeColor(r.fill);
    o.stroke = safeColor(r.stroke);
    o.strokeW = num(r.strokeW, 0.5, 40, 1.5);
    out.push(o);
  }
  return out;
}

const PN: PageNumberFormat[] = ["none", "n", "page-n", "page-n-of-m", "n-of-m"];

export function sanitizeSettings(input: unknown): PageSettings {
  const r = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const m = (r.margins && typeof r.margins === "object" ? r.margins : MARGIN_PRESETS[0]!.m) as Record<string, unknown>;
  return {
    size: (Object.keys(PAGE_SIZES) as PageSizeId[]).includes(r.size as PageSizeId) ? (r.size as PageSizeId) : "A4",
    orientation: r.orientation === "landscape" ? "landscape" : "portrait",
    margins: { top: num(m.top, 5, 60, 25), right: num(m.right, 5, 60, 25), bottom: num(m.bottom, 5, 60, 25), left: num(m.left, 5, 60, 25) },
    headerText: String(r.headerText ?? "").slice(0, 200),
    footerText: String(r.footerText ?? "").slice(0, 200),
    pageNumbers: PN.includes(r.pageNumbers as PageNumberFormat) ? (r.pageNumbers as PageNumberFormat) : "none",
    pageNumberAlign: ALIGNS.includes(r.pageNumberAlign as Align) ? (r.pageNumberAlign as Align) : "center",
    skipFirstPage: r.skipFirstPage === true,
    watermark: String(r.watermark ?? "").slice(0, 40),
    defaultFont: safeFont(r.defaultFont),
    defaultSize: num(r.defaultSize, 6, 24, 11),
    title: String(r.title ?? "").slice(0, 120),
    author: String(r.author ?? "").slice(0, 120),
  };
}
