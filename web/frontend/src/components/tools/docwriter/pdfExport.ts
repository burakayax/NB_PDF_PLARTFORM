/**
 * Yazı editörü → PDF. Editörün belge ağacı (TipTap JSON) pdfmake belge tanımına çevrilir.
 * Metin gerçek metin olarak yazılır (seçilebilir/aranabilir), grafikler vektör kalır, yazı tipleri PDF'e gömülür.
 * Her şey cihazda olur; sunucuya hiçbir şey gönderilmez.
 */
import { renderChartSvg, sanitizeChart } from "./chartModel";
import { safeColor, safeFont, safeImageSrc } from "./sanitize";
import {
  FONTS, MM_TO_PT, PX_TO_PT, contentHeightPt, contentWidthPt, pageDims, parseFontId, parseFontSizePt,
  type DocJson, type FloatObj, type FontId, type PageSettings,
} from "./docModel";

type Out = Record<string, unknown>;
export type HasGlyph = (font: FontId | "DejaVu", cp: number) => boolean;

const FALLBACK = "DejaVu";
const HEADING_SCALE = [2, 1.6, 1.3, 1.15, 1.05, 1];
const BASE_LINE = 1.2; // editördeki varsayılan satır yüksekliği ile PDF motoru arasındaki oran

export const FONT_FILES: Record<string, { normal: string; bold: string; italics: string; bolditalics: string }> = {
  ...Object.fromEntries(
    FONTS.map((f) => [f.id, { normal: `${f.file}-Regular.ttf`, bold: `${f.file}-Bold.ttf`, italics: `${f.file}-Italic.ttf`, bolditalics: `${f.file}-BoldItalic.ttf` }]),
  ),
  [FALLBACK]: { normal: "DejaVuSans.ttf", bold: "DejaVuSans.ttf", italics: "DejaVuSans.ttf", bolditalics: "DejaVuSans.ttf" },
};

type Ctx = { s: PageSettings; has: HasGlyph; cw: number; measure?: Measure };
export type Measure = (font: FontId, text: string, size: number, bold: boolean) => number;

// ── Satır içi (metin + işaretler) ───────────────────────────────────────────

/** "#abc", "#aabbcc", "rgb(1,2,3)" → "#rrggbb"; tanınmayan değer null (PDF motoru bozuk renkte çökmesin). */
export function toHex(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (/^#[0-9a-f]{6}$/i.test(t)) return t;
  if (/^#[0-9a-f]{3}$/i.test(t)) return `#${t[1]}${t[1]}${t[2]}${t[2]}${t[3]}${t[3]}`;
  const m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(t);
  if (!m) return null;
  return `#${[m[1], m[2], m[3]].map((x) => Math.min(255, Number(x)).toString(16).padStart(2, "0")).join("")}`;
}

function runStyle(node: DocJson, ctx: Ctx, extra: Out = {}): { style: Out; lineHeight?: number } {
  const style: Out = { font: ctx.s.defaultFont, fontSize: ctx.s.defaultSize, ...extra };
  const decoration: string[] = [];
  let lineHeight: number | undefined;
  for (const m of node.marks ?? []) {
    const a = m.attrs ?? {};
    switch (m.type) {
      case "bold": style.bold = true; break;
      case "italic": style.italics = true; break;
      case "underline": decoration.push("underline"); break;
      case "strike": decoration.push("lineThrough"); break;
      case "subscript": style.sub = true; style.fontSize = (style.fontSize as number) * 0.7; break;
      case "superscript": style.sup = true; style.fontSize = (style.fontSize as number) * 0.7; break;
      case "highlight": style.background = toHex(a.color) || "#fef08a"; break;
      case "code": style.font = "Liberation Mono"; style.background = "#f3f4f6"; break;
      case "link": if (/^(https?:|mailto:|tel:)/i.test(String(a.href ?? "").trim())) style.link = String(a.href).trim(); style.color = "#1d4ed8"; decoration.push("underline"); break;
      case "textStyle": {
        const font = parseFontId(a.fontFamily);
        if (font) style.font = font;
        const size = parseFontSizePt(a.fontSize);
        if (size) style.fontSize = size;
        const col = toHex(a.color);
        if (col) style.color = col;
        const bg = toHex(a.backgroundColor);
        if (bg) style.background = bg;
        const lh = parseFloat(String(a.lineHeight ?? ""));
        if (lh > 0) lineHeight = lh;
        break;
      }
    }
  }
  if (decoration.length) style.decoration = decoration;
  return { style, lineHeight };
}

/** Metni, yazı tipinde bulunmayan karakterler için yedek (DejaVu) parçalara böler. */
function splitByGlyph(text: string, style: Out, ctx: Ctx): Out[] {
  const font = style.font as FontId;
  const runs: Out[] = [];
  let buf = "";
  let bufFont: string = font;
  const flush = () => {
    if (buf) runs.push({ ...style, font: bufFont, text: buf });
    buf = "";
  };
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (cp === 0x200b || cp === 0xfe0f || cp === 0x200d || (cp >= 0xd800 && cp <= 0xdfff)) continue;
    if (cp === 9) { if (bufFont !== font) { flush(); bufFont = font; } buf += "    "; continue; }
    let use: string = font;
    if (cp > 32 && !ctx.has(font, cp)) use = ctx.has(FALLBACK, cp) ? FALLBACK : "";
    if (use === "") continue; // hiçbir fontta yok (ör. renkli emoji): atla
    if (use !== bufFont) { flush(); bufFont = use; }
    buf += ch;
  }
  flush();
  return runs;
}

function inlineRuns(nodes: DocJson[] | undefined, ctx: Ctx, extra: Out = {}): { runs: Out[]; lineHeight?: number } {
  const runs: Out[] = [];
  let lineHeight: number | undefined;
  for (const n of nodes ?? []) {
    if (n.type === "hardBreak") { runs.push({ text: "\n" }); continue; }
    if (n.type !== "text" || !n.text) continue;
    const { style, lineHeight: lh } = runStyle(n, ctx, extra);
    if (lh && !lineHeight) lineHeight = lh;
    runs.push(...splitByGlyph(n.text, style, ctx));
  }
  return { runs, lineHeight };
}

// ── Bloklar ─────────────────────────────────────────────────────────────────

const ALIGN: Record<string, string> = { left: "left", center: "center", right: "right", justify: "justify" };

function paragraph(n: DocJson, ctx: Ctx, extra: Out = {}, spacing = 6): Out {
  const { runs, lineHeight } = inlineRuns(n.content, ctx, extra);
  const align = ALIGN[String(n.attrs?.textAlign ?? "left")] ?? "left";
  const out: Out = { text: runs.length ? runs : [{ text: " ", font: ctx.s.defaultFont, fontSize: (extra.fontSize as number) ?? ctx.s.defaultSize }], alignment: align, margin: [0, 0, 0, spacing] };
  out.lineHeight = lineHeight ? lineHeight / BASE_LINE : 1;
  return out;
}

function heading(n: DocJson, ctx: Ctx): Out {
  const level = Math.min(6, Math.max(1, Number(n.attrs?.level ?? 1)));
  const size = Math.round(ctx.s.defaultSize * HEADING_SCALE[level - 1]! * 10) / 10;
  const p = paragraph(n, ctx, { bold: true, fontSize: size }, level <= 2 ? 8 : 6);
  const m = p.margin as number[];
  m[1] = level <= 2 ? 10 : 6;
  return p;
}

function blocks(nodes: DocJson[] | undefined, ctx: Ctx): Out[] {
  const out: Out[] = [];
  for (const n of nodes ?? []) {
    const b = block(n, ctx);
    if (b) out.push(...(Array.isArray(b) ? b : [b]));
  }
  return out;
}

function listItem(li: DocJson, ctx: Ctx, task: boolean): Out {
  const parts: Out[] = [];
  const checked = li.attrs?.checked === true;
  (li.content ?? []).forEach((c, i) => {
    if (c.type === "paragraph") {
      const p = paragraph(c, ctx, {}, 2);
      if (task && i === 0) (p.text as Out[]).unshift({ text: checked ? "☑  " : "☐  ", font: FALLBACK, fontSize: ctx.s.defaultSize });
      parts.push(p);
    } else {
      const b = block(c, ctx);
      if (b) parts.push(...(Array.isArray(b) ? b : [b]));
    }
  });
  return parts.length === 1 ? parts[0]! : { stack: parts };
}

function list(n: DocJson, ctx: Ctx): Out {
  const task = n.type === "taskList";
  const items = (n.content ?? []).map((li) => listItem(li, ctx, task));
  if (n.type === "orderedList") return { ol: items, start: Number(n.attrs?.start ?? 1), margin: [0, 0, 0, 6] };
  return { ul: items, ...(task ? { type: "none" } : { type: "disc" }), margin: [0, 0, 0, 6] };
}

function tableNode(n: DocJson, ctx: Ctx): Out {
  const rows = n.content ?? [];
  const grid: (Out | null)[][] = [];
  const widthsPx: (number | null)[] = [];
  let firstRowHeader = false;
  rows.forEach((row, ri) => {
    grid[ri] ??= [];
    let ci = 0;
    (row.content ?? []).forEach((cell) => {
      while (grid[ri]![ci]) ci++;
      const cs = Math.max(1, Number(cell.attrs?.colspan ?? 1));
      const rs = Math.max(1, Number(cell.attrs?.rowspan ?? 1));
      const isHeader = cell.type === "tableHeader";
      if (ri === 0 && ci === 0) firstRowHeader = isHeader;
      if (ri === 0) firstRowHeader = firstRowHeader && isHeader;
      const bg = toHex(cell.attrs?.backgroundColor) || (isHeader ? "#f3f4f6" : undefined);
      const content = blocks(cell.content, ctx).map((b) => (isHeader ? boldify(b) : b));
      const o: Out = { stack: content.length ? content : [{ text: " " }], fillColor: bg, colSpan: cs, rowSpan: rs, alignment: undefined };
      if (cs === 1) delete o.colSpan;
      if (rs === 1) delete o.rowSpan;
      grid[ri]![ci] = o;
      const cw = cell.attrs?.colwidth as number[] | null | undefined;
      for (let k = 0; k < cs; k++) {
        if (ri === 0) widthsPx[ci + k] = cw?.[k] ?? null;
        for (let r = 0; r < rs; r++) {
          grid[ri + r] ??= [];
          if (r === 0 && k === 0) continue;
          grid[ri + r]![ci + k] = {};
        }
      }
      ci += cs;
    });
  });
  const cols = Math.max(1, ...grid.map((r) => r.length));
  const body = grid.map((r) => Array.from({ length: cols }, (_, i) => r[i] ?? {}));
  let widths: (number | string)[] = Array(cols).fill("*");
  if (widthsPx.length === cols && widthsPx.every((w) => w && w > 0)) {
    const sum = widthsPx.reduce((a, b) => a! + b!, 0)!;
    widths = widthsPx.map((w) => Math.round(((w as number) / sum) * ctx.cw * 100) / 100);
  }
  const line = "#9ca3af";
  return {
    table: { headerRows: firstRowHeader ? 1 : 0, widths, body, dontBreakRows: true },
    layout: { hLineWidth: () => 0.7, vLineWidth: () => 0.7, hLineColor: () => line, vLineColor: () => line, paddingLeft: () => 5, paddingRight: () => 5, paddingTop: () => 3, paddingBottom: () => 3 },
    margin: [0, 2, 0, 8],
  };
}

function boldify(b: Out): Out {
  const t = b.text;
  if (Array.isArray(t)) b.text = t.map((r) => ({ bold: true, ...(r as Out) }));
  return b;
}

function imageBlock(n: DocJson): Out | null {
  const src = safeImageSrc(n.attrs?.src);
  if (!src) return null;
  const w = Math.max(8, Number(n.attrs?.width ?? 300));
  const ratio = Number(n.attrs?.ratio ?? 0);
  const out: Out = { image: src, width: w, alignment: String(n.attrs?.align ?? "left"), margin: [0, 2, 0, 8] };
  if (ratio > 0) out.height = w * ratio;
  return out;
}

function chartBlock(n: DocJson): Out {
  const spec = sanitizeChart(n.attrs?.spec);
  const w = Math.max(120, Number(n.attrs?.width ?? 440));
  const h = (w * 300) / 520;
  return { svg: renderChartSvg(spec, 520, 300), fit: [w, h], alignment: String(n.attrs?.align ?? "center"), margin: [0, 4, 0, 10] };
}

function block(n: DocJson, ctx: Ctx): Out | Out[] | null {
  switch (n.type) {
    case "paragraph": return paragraph(n, ctx);
    case "heading": return heading(n, ctx);
    case "bulletList": case "orderedList": case "taskList": return list(n, ctx);
    case "table": return tableNode(n, ctx);
    case "image": return imageBlock(n);
    case "chart": return chartBlock(n);
    case "pageBreak": return { text: "", pageBreak: "after" };
    case "horizontalRule":
      return { canvas: [{ type: "line", x1: 0, y1: 0, x2: ctx.cw, y2: 0, lineWidth: 1, lineColor: "#9ca3af" }], margin: [0, 6, 0, 10] };
    case "blockquote":
      return {
        table: { widths: [3, "*"], body: [[{ text: "", fillColor: "#a5b4fc" }, { stack: blocks(n.content, ctx).map((b) => ({ ...b, italics: true })) }]] },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: (i: number) => (i === 1 ? 10 : 0), paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0 },
        margin: [8, 2, 0, 8],
      };
    case "codeBlock": {
      const text = (n.content ?? []).map((c) => c.text ?? "").join("");
      const { runs } = inlineRuns([{ type: "text", text: text || " " }], ctx, { font: "Liberation Mono", fontSize: Math.max(8, ctx.s.defaultSize - 1.5) });
      return {
        table: { widths: ["*"], body: [[{ text: runs, fillColor: "#f3f4f6", preserveLeadingSpaces: true }]] },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 6, paddingBottom: () => 6 },
        margin: [0, 2, 0, 8],
      };
    }
    default:
      return n.content ? blocks(n.content, ctx) : null;
  }
}

// ── Serbest nesneler ────────────────────────────────────────────────────────

function floatContent(o: FloatObj, ctx: Ctx, pageIndexOffset: { x: number; y: number }): Out | null {
  const pos = { x: pageIndexOffset.x, y: pageIndexOffset.y };
  const op = Math.min(1, Math.max(0.05, o.opacity ?? 1));
  switch (o.kind) {
    case "image":
      if (!safeImageSrc(o.src)) return null;
      return { image: o.src, width: o.w, height: o.h, opacity: op, absolutePosition: pos };
    case "chart":
      return { svg: renderChartSvg(sanitizeChart(o.chart), 520, 300), fit: [o.w, o.h], absolutePosition: pos };
    case "rect":
      return { canvas: [{ type: "rect", x: 0, y: 0, w: o.w, h: o.h, r: 3, color: safeColor(o.fill) || undefined, fillOpacity: op, lineWidth: o.strokeW ?? 1.5, lineColor: safeColor(o.stroke, "#2563eb"), strokeOpacity: op }], absolutePosition: pos };
    case "ellipse":
      return { canvas: [{ type: "ellipse", x: o.w / 2, y: o.h / 2, r1: o.w / 2, r2: o.h / 2, color: safeColor(o.fill) || undefined, fillOpacity: op, lineWidth: o.strokeW ?? 1.5, lineColor: safeColor(o.stroke, "#2563eb"), strokeOpacity: op }], absolutePosition: pos };
    case "line":
      return { canvas: [{ type: "line", x1: 0, y1: o.h / 2, x2: o.w, y2: o.h / 2, lineWidth: o.strokeW ?? 2, lineColor: safeColor(o.stroke, "#111827"), strokeOpacity: op }], absolutePosition: pos };
    case "text": return { svg: textBoxSvg(o, ctx), absolutePosition: pos };
  }
}

const xmlEsc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Metin kutusu SVG olarak çizilir (metin kutusu, sayfanın üst katmanında da görünebilsin diye). */
function textBoxSvg(o: FloatObj, ctx: Ctx): string {
  const size = o.fontSize ?? 12;
  const font = ctx.s.defaultFont;
  const innerW = Math.max(10, o.w - 12);
  const measure = (t: string) => ctx.measure?.(font, t, size, o.bold === true) ?? t.length * size * 0.5;
  const lines: string[] = [];
  for (const para of (o.text || "").split(/\r?\n/)) {
    let line = "";
    for (const word of para.split(/(\s+)/)) {
      if (line && measure(line + word) > innerW && word.trim()) { lines.push(line.trimEnd()); line = word.trimStart(); } else line += word;
    }
    lines.push(line.trimEnd());
  }
  const anchor = o.align === "center" ? "middle" : o.align === "right" ? "end" : "start";
  const tx = o.align === "center" ? o.w / 2 : o.align === "right" ? o.w - 6 : 6;
  const op = Math.min(1, Math.max(0.05, o.opacity ?? 1));
  const sw = o.stroke ? o.strokeW ?? 1 : 0;
  const text = lines.map((l, i) => `<text x="${tx}" y="${5 + size * 0.95 + i * size * 1.2}" font-size="${size}" fill="${safeColor(o.color, "#111827")}" text-anchor="${anchor}" font-family="${safeFont(font)}"${o.bold ? ' font-weight="bold"' : ""}>${xmlEsc(l)}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}"><g opacity="${op}"><rect x="${sw / 2}" y="${sw / 2}" width="${o.w - sw}" height="${o.h - sw}" fill="${safeColor(o.fill, "none")}" stroke="${sw ? safeColor(o.stroke, "#000000") : "none"}" stroke-width="${sw}"/></g>${text}</svg>`;
}

function floatsForPage(floats: FloatObj[], page: number, front: boolean, ctx: Ctx): Out[] {
  const ch = contentHeightPt(ctx.s);
  const mt = ctx.s.margins.top * MM_TO_PT;
  const ml = ctx.s.margins.left * MM_TO_PT;
  const out: Out[] = [];
  for (const o of floats) {
    if (o.front !== front) continue;
    const p = Math.max(0, Math.floor(o.y / ch));
    if (p !== page) continue;
    const c = floatContent(o, ctx, { x: ml + o.x, y: mt + (o.y - p * ch) });
    if (c) out.push(c);
  }
  return out;
}

// ── Belge ───────────────────────────────────────────────────────────────────

export function buildDocDefinition(doc: DocJson, s: PageSettings, floats: FloatObj[], has: HasGlyph, measure?: Measure): Out {
  const ctx: Ctx = { s, has, cw: contentWidthPt(s), measure };
  const dims = pageDims(s);
  const [mt, mr, mb, ml] = [s.margins.top, s.margins.right, s.margins.bottom, s.margins.left].map((v) => v * MM_TO_PT) as [number, number, number, number];
  const body = blocks(doc.content, ctx);
  if (body.length === 0) body.push({ text: " " });
  const small = (text: string, align: string, extra: Out = {}): Out => ({ text: splitByGlyph(text, { font: s.defaultFont, fontSize: 9, color: "#6b7280" }, ctx), alignment: align, ...extra });

  const pageNo = (cur: number, total: number): string => {
    switch (s.pageNumbers) {
      case "n": return String(cur);
      case "page-n": return `Sayfa ${cur}`;
      case "page-n-of-m": return `Sayfa ${cur} / ${total}`;
      case "n-of-m": return `${cur} / ${total}`;
      default: return "";
    }
  };

  const def: Out = {
    pageSize: { width: dims.w, height: dims.h },
    pageMargins: [ml, mt, mr, mb],
    info: { title: s.title || "Belge", author: s.author || undefined, creator: "PDF PLATFORM" },
    defaultStyle: { font: s.defaultFont, fontSize: s.defaultSize, lineHeight: 1 },
    content: body,
    header: (cur: number) => (s.headerText && !(s.skipFirstPage && cur === 1) ? small(s.headerText, "left", { margin: [ml, Math.max(8, mt / 2 - 6), mr, 0] }) : null),
    footer: (cur: number, total: number) => {
      if (s.skipFirstPage && cur === 1) return null;
      const stack: Out[] = [];
      const m = [ml, 0, mr, Math.max(8, mb / 2 - 6)];
      const num = pageNo(cur, total);
      if (s.footerText) stack.push(small(s.footerText, "left", { margin: [0, 0, 0, num && s.pageNumberAlign === "left" ? 0 : 0] }));
      if (num) stack.push(small(num, s.pageNumberAlign));
      return stack.length ? { stack, margin: m } : null;
    },
    background: (cur: number) => {
      const items = floatsForPage(floats, cur - 1, false, ctx);
      return items.length ? items : null;
    },
  };
  if (s.watermark.trim()) def.watermark = { text: s.watermark.trim(), color: "#000000", opacity: 0.07, bold: true, italics: false, fontSize: 70 };
  // Metnin önündeki nesneler: alt bilgi katmanında (içerikten sonra çizilir).
  const baseFooter = def.footer as (c: number, t: number) => Out | null;
  def.footer = (cur: number, total: number) => {
    const f = baseFooter(cur, total);
    const fronts = floatsForPage(floats, cur - 1, true, ctx);
    if (!fronts.length) return f;
    return { stack: [...(f ? [f] : []), ...fronts] };
  };
  return def;
}

// ── Üretim (tarayıcı) ───────────────────────────────────────────────────────

let fontkitCache: Promise<Map<string, { hasGlyphForCodePoint(cp: number): boolean }>> | null = null;

async function loadGlyphTables(base: string) {
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const map = new Map<string, { hasGlyphForCodePoint(cp: number): boolean }>();
  await Promise.all(
    Object.entries(FONT_FILES).map(async ([id, f]) => {
      const buf = new Uint8Array(await (await fetch(`${base}${f.normal}`)).arrayBuffer());
      map.set(id, fontkit.create(buf) as unknown as { hasGlyphForCodePoint(cp: number): boolean });
    }),
  );
  return map;
}

export async function buildPdfBlob(doc: DocJson, s: PageSettings, floats: FloatObj[], base = "/fonts/docwriter/"): Promise<Blob> {
  fontkitCache ??= loadGlyphTables(base);
  const tables = await fontkitCache.catch((e) => { fontkitCache = null; throw e; });
  const has: HasGlyph = (font, cp) => tables.get(font)?.hasGlyphForCodePoint(cp) ?? false;
  const measure: Measure = (font, text, size) => {
    const f = tables.get(font) as unknown as { layout?: (t: string) => { advanceWidth: number }; unitsPerEm?: number } | undefined;
    if (!f?.layout || !f.unitsPerEm) return text.length * size * 0.5;
    return (f.layout(text).advanceWidth / f.unitsPerEm) * size;
  };
  const def = buildDocDefinition(doc, s, floats, has, measure);
  const mod = (await import("pdfmake/build/pdfmake.js")) as unknown as { default?: PdfMakeApi } & PdfMakeApi;
  const pdfMake = (mod.default ?? mod) as PdfMakeApi;
  const abs = new URL(base, window.location.href).href;
  const fonts: Record<string, Record<string, string>> = {};
  for (const [id, f] of Object.entries(FONT_FILES)) fonts[id] = { normal: abs + f.normal, bold: abs + f.bold, italics: abs + f.italics, bolditalics: abs + f.bolditalics };
  pdfMake.setFonts(fonts);
  pdfMake.setUrlAccessPolicy?.((url: string) => url.startsWith(abs));
  const out = pdfMake.createPdf(def);
  return await out.getBlob();
}

type PdfMakeApi = {
  setFonts(f: Record<string, Record<string, string>>): void;
  setUrlAccessPolicy?(cb: (url: string) => boolean): void;
  createPdf(def: unknown): { getBlob(): Promise<Blob> };
};

export { PX_TO_PT };
