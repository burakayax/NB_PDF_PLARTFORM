/**
 * Yazı editörü — GRAFİK modeli ve vektör (SVG) çizimi.
 *
 * Neden kendi çizicimiz: grafik hem ekranda (editör) hem PDF'te AYNI görünmeli ve PDF'te vektör kalmalı
 * (yakınlaştırınca bulanıklaşmamalı, yazılar seçilebilmeli). Hazır grafik kütüphaneleri canvas'a çizer →
 * PDF'e resim olarak girerdi. Burada tek bir SVG metni üretilir; ekranda olduğu gibi gösterilir, PDF'e olduğu gibi gömülür.
 */

export type ChartType = "column" | "stacked" | "bar" | "line" | "area" | "pie" | "donut";

export type ChartSeries = { name: string; values: number[]; color?: string };

export type ChartSpec = {
  type: ChartType;
  title: string;
  categories: string[];
  series: ChartSeries[];
  showLegend: boolean;
  showValues: boolean;
};

export const CHART_TYPES: { id: ChartType; tr: string; en: string }[] = [
  { id: "column", tr: "Sütun", en: "Column" },
  { id: "stacked", tr: "Yığılmış sütun", en: "Stacked column" },
  { id: "bar", tr: "Yatay çubuk", en: "Bar" },
  { id: "line", tr: "Çizgi", en: "Line" },
  { id: "area", tr: "Alan", en: "Area" },
  { id: "pie", tr: "Pasta", en: "Pie" },
  { id: "donut", tr: "Halka", en: "Donut" },
];

export const CHART_PALETTE = ["#2563eb", "#f97316", "#16a34a", "#9333ea", "#dc2626", "#0891b2", "#ca8a04", "#db2777"];

export const DEFAULT_CHART: ChartSpec = {
  type: "column",
  title: "Aylık satışlar",
  categories: ["Ocak", "Şubat", "Mart", "Nisan"],
  series: [
    { name: "2025", values: [12, 19, 14, 22] },
    { name: "2026", values: [15, 24, 18, 30] },
  ],
  showLegend: true,
  showValues: false,
};

export const seriesColor = (spec: ChartSpec, i: number): string => spec.series[i]?.color || CHART_PALETTE[i % CHART_PALETTE.length]!;

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sayıyı okunur yazar: 12500 → "12.500", 3.14159 → "3,14". */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "";
  const rounded = Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 100) / 100;
  return rounded.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}

/** "Güzel" eksen: 0'dan başlar, 4-6 eşit adım, yuvarlak sayılarla biter. */
export function niceScale(min: number, max: number, targetSteps = 5): { min: number; max: number; step: number } {
  const lo = Math.min(0, min);
  const hi = Math.max(max, lo + 1e-9);
  if (hi === lo) return { min: lo, max: lo + 1, step: 0.25 };
  const rough = (hi - lo) / targetSteps;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const step = (frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10) * pow;
  return { min: Math.floor(lo / step) * step, max: Math.ceil(hi / step) * step, step };
}

const FONT = "Carlito, Calibri, Arial, sans-serif";
const INK = "#1f2937";
const MUTED = "#6b7280";
const GRID = "#e5e7eb";

type Box = { x: number; y: number; w: number; h: number };

function legendSvg(spec: ChartSpec, width: number, y: number, byCategory: boolean): string {
  const items = byCategory ? spec.categories.map((c, i) => ({ name: c, color: CHART_PALETTE[i % CHART_PALETTE.length]! })) : spec.series.map((s, i) => ({ name: s.name, color: seriesColor(spec, i) }));
  const widths = items.map((it) => 22 + it.name.length * 6.2);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = Math.max(8, (width - total) / 2);
  return items
    .map((it, i) => {
      const out = `<rect x="${x.toFixed(1)}" y="${y - 8}" width="10" height="10" rx="2" fill="${it.color}"/><text x="${(x + 15).toFixed(1)}" y="${y + 1}" font-size="11" fill="${INK}">${esc(it.name)}</text>`;
      x += widths[i]!;
      return out;
    })
    .join("");
}

function axisChart(spec: ChartSpec, area: Box, horizontal: boolean, stacked: boolean): string {
  const n = Math.max(1, spec.categories.length);
  const series = spec.series;
  const sums = spec.categories.map((_, ci) => series.reduce((s, se) => s + Math.max(0, se.values[ci] ?? 0), 0));
  const all = series.flatMap((s) => s.values.map((v) => v ?? 0));
  const scale = stacked ? niceScale(0, Math.max(0, ...sums)) : niceScale(Math.min(0, ...all), Math.max(0, ...all));
  const range = scale.max - scale.min || 1;
  const parts: string[] = [];
  const ticks: number[] = [];
  for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) ticks.push(Math.round(v * 1e6) / 1e6);

  const pos = (v: number) => (horizontal ? area.x + ((v - scale.min) / range) * area.w : area.y + area.h - ((v - scale.min) / range) * area.h);

  for (const t of ticks) {
    if (horizontal) {
      const x = pos(t);
      parts.push(`<line x1="${x.toFixed(1)}" y1="${area.y}" x2="${x.toFixed(1)}" y2="${area.y + area.h}" stroke="${GRID}" stroke-width="1"/>`);
      parts.push(`<text x="${x.toFixed(1)}" y="${area.y + area.h + 14}" font-size="10" fill="${MUTED}" text-anchor="middle">${formatNumber(t)}</text>`);
    } else {
      const y = pos(t);
      parts.push(`<line x1="${area.x}" y1="${y.toFixed(1)}" x2="${area.x + area.w}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`);
      parts.push(`<text x="${area.x - 6}" y="${(y + 3.5).toFixed(1)}" font-size="10" fill="${MUTED}" text-anchor="end">${formatNumber(t)}</text>`);
    }
  }

  const slot = (horizontal ? area.h : area.w) / n;
  const groupW = slot * 0.72;
  const barW = stacked || spec.type === "line" || spec.type === "area" ? groupW : groupW / Math.max(1, series.length);
  const zero = pos(Math.max(scale.min, 0));

  spec.categories.forEach((cat, ci) => {
    const c = (horizontal ? area.y : area.x) + slot * ci + slot / 2;
    if (horizontal) parts.push(`<text x="${area.x - 6}" y="${(c + 3.5).toFixed(1)}" font-size="10.5" fill="${INK}" text-anchor="end">${esc(cat)}</text>`);
    else parts.push(`<text x="${c.toFixed(1)}" y="${area.y + area.h + 15}" font-size="10.5" fill="${INK}" text-anchor="middle">${esc(cat)}</text>`);
  });

  if (spec.type === "line" || spec.type === "area") {
    series.forEach((s, si) => {
      const color = seriesColor(spec, si);
      const pts = spec.categories.map((_, ci) => [area.x + slot * ci + slot / 2, pos(s.values[ci] ?? 0)] as const);
      if (pts.length === 0) return;
      const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
      if (spec.type === "area") {
        parts.push(`<polygon points="${pts[0]![0].toFixed(1)},${zero.toFixed(1)} ${line} ${pts[pts.length - 1]![0].toFixed(1)},${zero.toFixed(1)}" fill="${color}" fill-opacity="0.22"/>`);
      }
      parts.push(`<polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`);
      pts.forEach(([x, y], ci) => {
        parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#ffffff" stroke="${color}" stroke-width="2"/>`);
        if (spec.showValues) parts.push(`<text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" font-size="9.5" fill="${INK}" text-anchor="middle">${formatNumber(s.values[ci] ?? 0)}</text>`);
      });
    });
    return parts.join("");
  }

  spec.categories.forEach((_, ci) => {
    const base = (horizontal ? area.y : area.x) + slot * ci + (slot - groupW) / 2;
    let stackEnd = Math.max(scale.min, 0);
    series.forEach((s, si) => {
      const v = s.values[ci] ?? 0;
      const color = seriesColor(spec, si);
      let a: number;
      let b: number;
      if (stacked) {
        a = pos(stackEnd);
        stackEnd += Math.max(0, v);
        b = pos(stackEnd);
      } else {
        a = zero;
        b = pos(v);
      }
      const off = stacked ? 0 : barW * si;
      const lo = Math.min(a, b);
      const len = Math.abs(b - a);
      if (horizontal) parts.push(`<rect x="${lo.toFixed(1)}" y="${(base + off).toFixed(1)}" width="${len.toFixed(1)}" height="${(barW * 0.88).toFixed(1)}" rx="2" fill="${color}"/>`);
      else parts.push(`<rect x="${(base + off).toFixed(1)}" y="${lo.toFixed(1)}" width="${(barW * 0.88).toFixed(1)}" height="${len.toFixed(1)}" rx="2" fill="${color}"/>`);
      if (spec.showValues && v !== 0) {
        const label = formatNumber(v);
        if (horizontal) parts.push(`<text x="${(stacked ? lo + len / 2 : lo + len + 4).toFixed(1)}" y="${(base + off + barW * 0.44 + 3.5).toFixed(1)}" font-size="9.5" fill="${stacked ? "#ffffff" : INK}" text-anchor="${stacked ? "middle" : "start"}">${label}</text>`);
        else parts.push(`<text x="${(base + off + (barW * 0.88) / 2).toFixed(1)}" y="${(stacked ? lo + len / 2 + 3.5 : lo - 4).toFixed(1)}" font-size="9.5" fill="${stacked ? "#ffffff" : INK}" text-anchor="middle">${label}</text>`);
      }
    });
  });

  // eksen çizgileri
  if (horizontal) parts.push(`<line x1="${zero.toFixed(1)}" y1="${area.y}" x2="${zero.toFixed(1)}" y2="${area.y + area.h}" stroke="${MUTED}" stroke-width="1"/>`);
  else parts.push(`<line x1="${area.x}" y1="${zero.toFixed(1)}" x2="${area.x + area.w}" y2="${zero.toFixed(1)}" stroke="${MUTED}" stroke-width="1"/>`);
  return parts.join("");
}

function pieChart(spec: ChartSpec, area: Box, donut: boolean): string {
  const values = spec.categories.map((_, i) => Math.max(0, spec.series[0]?.values[i] ?? 0));
  const total = values.reduce((a, b) => a + b, 0);
  const cx = area.x + area.w / 2;
  const cy = area.y + area.h / 2;
  const r = Math.max(10, Math.min(area.w, area.h) / 2 - 6);
  if (total <= 0) return `<text x="${cx}" y="${cy}" font-size="12" fill="${MUTED}" text-anchor="middle">Veri yok</text>`;
  const parts: string[] = [];
  let angle = -Math.PI / 2;
  values.forEach((v, i) => {
    if (v <= 0) return;
    const color = CHART_PALETTE[i % CHART_PALETTE.length]!;
    const sweep = (v / total) * Math.PI * 2;
    if (v === total) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`);
    } else {
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const x2 = cx + r * Math.cos(angle + sweep);
      const y2 = cy + r * Math.sin(angle + sweep);
      parts.push(`<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>`);
    }
    if (sweep > 0.2 || spec.showValues) {
      const mid = angle + sweep / 2;
      const lr = donut ? r * 0.78 : r * 0.62;
      const pct = `${Math.round((v / total) * 100)}%`;
      parts.push(`<text x="${(cx + lr * Math.cos(mid)).toFixed(1)}" y="${(cy + lr * Math.sin(mid) + 3.5).toFixed(1)}" font-size="10.5" fill="#ffffff" text-anchor="middle" font-weight="bold">${spec.showValues ? formatNumber(v) : pct}</text>`);
    }
    angle += sweep;
  });
  if (donut) parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.52).toFixed(1)}" fill="#ffffff"/>`);
  return parts.join("");
}

/** Grafiğin tam SVG metni. Boyut: piksel (PDF'te 1 px = 0,75 pt olarak ölçeklenir). */
export function renderChartSvg(spec: ChartSpec, width = 520, height = 300): string {
  const hasTitle = spec.title.trim().length > 0;
  const pie = spec.type === "pie" || spec.type === "donut";
  const top = hasTitle ? 34 : 14;
  const bottomLegend = spec.showLegend ? 26 : 8;
  const horizontal = spec.type === "bar";
  const leftPad = horizontal ? Math.min(150, 14 + Math.max(...spec.categories.map((c) => c.length), 3) * 6.2) : 46;
  const area: Box = pie
    ? { x: 10, y: top, w: width - 20, h: height - top - bottomLegend }
    : { x: leftPad, y: top, w: width - leftPad - 16, h: height - top - bottomLegend - 22 };

  const body = pie ? pieChart(spec, area, spec.type === "donut") : axisChart(spec, area, horizontal, spec.type === "stacked");
  const title = hasTitle ? `<text x="${width / 2}" y="21" font-size="15" font-weight="bold" fill="${INK}" text-anchor="middle">${esc(spec.title)}</text>` : "";
  const legend = spec.showLegend ? legendSvg(spec, width, height - 10, pie) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${FONT}"><rect width="${width}" height="${height}" fill="#ffffff"/>${title}${body}${legend}</svg>`;
}

/** Kullanıcının yapıştırdığı/yazdığı veriyi güvenli bir grafik modeline çevirir (boş/bozuk hücreler 0 olur). */
export function sanitizeChart(input: unknown): ChartSpec {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<ChartSpec>;
  const types = CHART_TYPES.map((t) => t.id);
  const categories = Array.isArray(raw.categories) ? raw.categories.map((c) => String(c ?? "").slice(0, 40)).slice(0, 40) : DEFAULT_CHART.categories;
  const series = (Array.isArray(raw.series) ? raw.series : DEFAULT_CHART.series).slice(0, 8).map((s, i) => ({
    name: String(s?.name ?? `Seri ${i + 1}`).slice(0, 40),
    color: typeof s?.color === "string" && /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : undefined,
    values: categories.map((_, ci) => {
      const n = Number(s?.values?.[ci]);
      return Number.isFinite(n) ? n : 0;
    }),
  }));
  return {
    type: types.includes(raw.type as ChartType) ? (raw.type as ChartType) : "column",
    title: String(raw.title ?? "").slice(0, 120),
    categories: categories.length ? categories : [""],
    series: series.length ? series : [{ name: "Seri 1", values: [0] }],
    showLegend: raw.showLegend !== false,
    showValues: raw.showValues === true,
  };
}
