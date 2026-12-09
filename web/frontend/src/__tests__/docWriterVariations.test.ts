// @vitest-environment node
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import fontkit from "@pdf-lib/fontkit";
import { buildDocDefinition, FONT_FILES, toHex } from "../components/tools/docwriter/pdfExport";
import { CHART_TYPES, renderChartSvg, sanitizeChart, type ChartSpec } from "../components/tools/docwriter/chartModel";
import { sanitizeFloats, sanitizeSettings, safeColor, safeImageSrc } from "../components/tools/docwriter/sanitize";
import { DEFAULT_SETTINGS, FONTS, PAGE_SIZES, type DocJson, type FloatKind, type FloatObj, type PageSizeId } from "../components/tools/docwriter/docModel";

const require = createRequire(import.meta.url);
const dir = path.resolve("public/fonts/docwriter");
const tables = new Map<string, { hasGlyphForCodePoint(c: number): boolean; layout(t: string): { advanceWidth: number }; unitsPerEm: number }>();
for (const [id, f] of Object.entries(FONT_FILES)) tables.set(id, (fontkit as unknown as { create(b: Buffer): never }).create(fs.readFileSync(path.join(dir, f.normal))));
const has = (font: string, cp: number) => tables.get(font)?.hasGlyphForCodePoint(cp) ?? false;
const measure = (f: string, t: string, z: number) => ((tables.get(f)?.layout(t).advanceWidth ?? t.length * 500) / (tables.get(f)?.unitsPerEm ?? 1000)) * z;

const T = (text: string, marks?: DocJson["marks"]): DocJson => ({ type: "text", text, marks });
const P = (...c: DocJson[]): DocJson => ({ type: "paragraph", content: c });
const PNG = "data:image/png;base64," + fs.readFileSync(path.resolve("public/icons/icon-128.png")).toString("base64");

async function makePdf(content: DocJson[], floats: FloatObj[] = [], s = DEFAULT_SETTINGS): Promise<Buffer> {
  const def = buildDocDefinition({ type: "doc", content }, s, floats, has as never, measure as never);
  const pdfmake = require("pdfmake");
  const fonts: Record<string, Record<string, string>> = {};
  for (const [id, f] of Object.entries(FONT_FILES)) fonts[id] = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, path.join(dir, v)]));
  pdfmake.setFonts(fonts);
  return Buffer.from(await pdfmake.createPdf(def).getBuffer());
}
const pageCount = (b: Buffer) => (b.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
const isPdf = (b: Buffer) => b.subarray(0, 5).toString() === "%PDF-" && b.length > 1000;

describe("gerçek PDF üretimi — tüm varyasyonlar", () => {
  it.each(Object.keys(PAGE_SIZES) as PageSizeId[])("kâğıt %s dikey ve yatay", async (size) => {
    for (const orientation of ["portrait", "landscape"] as const) {
      const b = await makePdf([P(T("Merhaba ğüşıöçİ"))], [], { ...DEFAULT_SETTINGS, size, orientation });
      expect(isPdf(b)).toBe(true);
    }
  }, 30000);

  it.each(FONTS.map((f) => f.id))("yazı tipi %s (kalın/italik/altı çizili/üstü çizili)", async (font) => {
    const marks: DocJson["marks"][] = [[], [{ type: "bold" }], [{ type: "italic" }], [{ type: "bold" }, { type: "italic" }], [{ type: "underline" }, { type: "strike" }], [{ type: "code" }], [{ type: "subscript" }], [{ type: "superscript" }]];
    const b = await makePdf([P(...marks.map((m, i) => T(`Metin${i} ğüşıöçİ `, m)))], [], { ...DEFAULT_SETTINGS, defaultFont: font });
    expect(isPdf(b)).toBe(true);
  }, 30000);

  it.each(CHART_TYPES.map((t) => t.id))("grafik %s: normal, tek değer, negatif, büyük sayı, çok kategori, boş", async (type) => {
    const variants: ChartSpec[] = [
      { type, title: "Normal", categories: ["a", "b", "c"], series: [{ name: "x", values: [1, 2, 3] }, { name: "y", values: [3, 2, 1] }], showLegend: true, showValues: true },
      { type, title: "", categories: ["a"], series: [{ name: "x", values: [5] }], showLegend: false, showValues: false },
      { type, title: "Negatif", categories: ["a", "b"], series: [{ name: "x", values: [-5, 10] }], showLegend: true, showValues: true },
      { type, title: "Büyük", categories: ["a", "b"], series: [{ name: "x", values: [1e9, 2.5e9] }], showLegend: true, showValues: true },
      { type, title: "Çok", categories: Array.from({ length: 30 }, (_, i) => `K${i}`), series: [{ name: "x", values: Array.from({ length: 30 }, (_, i) => i * 3) }], showLegend: true, showValues: false },
      { type, title: "Sıfır", categories: ["a", "b"], series: [{ name: "x", values: [0, 0] }], showLegend: true, showValues: true },
    ];
    for (const spec of variants) {
      expect(renderChartSvg(spec)).not.toMatch(/NaN|Infinity|undefined/);
      const b = await makePdf([{ type: "chart", attrs: { spec, width: 420 } }]);
      expect(isPdf(b)).toBe(true);
    }
  }, 60000);

  it("tablo varyasyonları: tek hücre, geniş, birleşik karışık, iç içe liste, sütun genişlikleri", async () => {
    const cell = (t: string, a: Record<string, unknown> = {}, type = "tableCell"): DocJson => ({ type, attrs: a, content: [P(T(t))] });
    const tbls: DocJson[] = [
      { type: "table", content: [{ type: "tableRow", content: [cell("tek")] }] },
      { type: "table", content: [{ type: "tableRow", content: Array.from({ length: 12 }, (_, i) => cell(`S${i}`, {}, "tableHeader")) }, { type: "tableRow", content: Array.from({ length: 12 }, (_, i) => cell(`${i}`)) }] },
      { type: "table", content: [
        { type: "tableRow", content: [cell("a", { rowspan: 2, colspan: 2 }), cell("b")] },
        { type: "tableRow", content: [cell("c")] },
        { type: "tableRow", content: [cell("d"), cell("e", { backgroundColor: "#bbf7d0" }), cell("f")] },
      ] },
      { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { colwidth: [100] }, content: [{ type: "bulletList", content: [{ type: "listItem", content: [P(T("m1")), { type: "orderedList", attrs: { start: 3 }, content: [{ type: "listItem", content: [P(T("alt"))] }] }] }] }] }, { type: "tableCell", attrs: { colwidth: [200] }, content: [P()] }] }] },
    ];
    for (const t of tbls) expect(isPdf(await makePdf([t]))).toBe(true);
  }, 30000);

  it("uzun belge çok sayfa ve sayfa numarası; tablo satırları sayfaya bölünür", async () => {
    const paras = Array.from({ length: 120 }, (_, i) => P(T(`Satır ${i} `.repeat(12))));
    const rows = Array.from({ length: 80 }, (_, i) => ({ type: "tableRow", content: [{ type: "tableCell", content: [P(T(`h${i}`))] }] }) as DocJson);
    const b = await makePdf([...paras, { type: "table", content: rows }], [], { ...DEFAULT_SETTINGS, pageNumbers: "page-n-of-m", headerText: "Üst", footerText: "Alt", watermark: "TASLAK" });
    expect(pageCount(b)).toBeGreaterThan(3);
  }, 60000);

  it("tüm serbest nesne türleri, önde/arkada, her sayfada", async () => {
    const kinds: FloatKind[] = ["image", "chart", "text", "rect", "ellipse", "line"];
    const floats: FloatObj[] = [];
    for (const [i, kind] of kinds.entries()) for (const front of [true, false]) floats.push({ id: `f${i}${front}`, kind, x: 20 + i * 30, y: 30 + i * 40 + (front ? 0 : 900), w: 120, h: 80, front, opacity: 0.8, src: PNG, chart: sanitizeChart({}), text: "Kutu ğş", fontSize: 12, fill: "#fef9c3", stroke: "#ca8a04", strokeW: 1 });
    const b = await makePdf([P(T("x")), { type: "pageBreak" }, P(T("y"))], floats);
    expect(isPdf(b)).toBe(true);
    expect(pageCount(b)).toBeGreaterThanOrEqual(2);
  }, 60000);

  it("sembol ve emoji içeren metin çökmez", async () => {
    const b = await makePdf([P(T("₺ ∑ → ★ ☑ ✓ ½ α β 😀 👍🏽 \u200b \t sekme"))]);
    expect(isPdf(b)).toBe(true);
  }, 30000);

  it("boş belge", async () => expect(isPdf(await makePdf([]))).toBe(true), 30000);
  it("sayfa sonuyla biten belge", async () => expect(isPdf(await makePdf([P(T("a")), { type: "pageBreak" }]))).toBe(true), 30000);
});

describe("güvenlik", () => {
  const evil = `"><script>alert(1)</script><img src=x onerror=alert(1)>`;
  it("grafik SVG'sinde kullanıcı metni asla etiket olmaz", () => {
    const svg = renderChartSvg(sanitizeChart({ type: "column", title: evil, categories: [evil], series: [{ name: evil, values: [1], color: `red" onload="alert(1)` }] }));
    expect(svg).not.toMatch(/<script|<img|sonerror="|sonload="/i);
    expect(svg.match(/<svg/g)).toHaveLength(1);
  });
  it("renk yalnızca #rrggbb kabul eder", () => {
    for (const bad of ["red", "javascript:1", "url(x)", "#12", `#fff" x="`, "expression(1)", 5, null, undefined]) expect(safeColor(bad, "#000000")).toBe("#000000");
    expect(safeColor("#AbCdEf")).toBe("#AbCdEf");
  });
  it("renk dönüştürücü bozuk girdiyi reddeder", () => {
    expect(toHex("rgb(255, 0, 10)")).toBe("#ff000a");
    expect(toHex("#abc")).toBe("#aabbcc");
    for (const bad of ["red", "rgb(a)", "url(javascript:1)", "", 7]) expect(toHex(bad)).toBeNull();
  });
  it("resim kaynağı yalnızca güvenli data URL", () => {
    for (const bad of ["https://evil/x.png", "javascript:alert(1)", "data:image/svg+xml;base64,PHN2Zz4=", "data:text/html;base64,PGI+", "file:///c:/x.png", "", null, 5]) expect(safeImageSrc(bad)).toBe("");
    expect(safeImageSrc("data:image/png;base64,iVBORw0KGgo=")).not.toBe("");
    expect(safeImageSrc("data:image/jpeg;base64,/9j/4AAQ")).not.toBe("");
  });
  it("PDF'e giren resim süzülür", () => {
    const d = buildDocDefinition({ type: "doc", content: [{ type: "image", attrs: { src: "data:image/svg+xml;base64,PHN2Zz4=", width: 50 } }] }, DEFAULT_SETTINGS, [], has as never) as { content: Record<string, unknown>[] };
    expect(d.content[0]!.image).toBeUndefined();
  });
  it("tehlikeli bağlantılar PDF'e yazılmaz", () => {
    for (const href of ["javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "vbscript:x"]) {
      const d = buildDocDefinition({ type: "doc", content: [P(T("link", [{ type: "link", attrs: { href } }]))] }, DEFAULT_SETTINGS, [], has as never) as { content: { text: { link?: string }[] }[] };
      expect(d.content[0]!.text[0]!.link).toBeUndefined();
    }
    const ok = buildDocDefinition({ type: "doc", content: [P(T("l", [{ type: "link", attrs: { href: "https://a.com" } }]))] }, DEFAULT_SETTINGS, [], has as never) as { content: { text: { link?: string }[] }[] };
    expect(ok.content[0]!.text[0]!.link).toBe("https://a.com");
  });
  it("yerel kayıttan gelen bozuk/kötü serbest nesneler temizlenir", () => {
    const f = sanitizeFloats([
      { kind: "image", src: "https://evil/x.png", x: 1, y: 1, w: 10, h: 10 },
      { kind: "script", x: 1 },
      null, 5, "x",
      { kind: "rect", id: `a"b`, x: "NaN", y: -50, w: 1e12, h: -3, fill: `red" onload="x`, stroke: "javascript:1", opacity: 99 },
      { kind: "text", text: 7, color: "url(x)", fontSize: 1e9, align: "evil" },
    ]);
    expect(f).toHaveLength(2);
    for (const o of f) {
      expect(o.id).toMatch(/^[a-z0-9]+$/i);
      expect(Number.isFinite(o.x) && Number.isFinite(o.y) && o.w <= 5000 && o.h >= 4).toBe(true);
      expect(o.opacity).toBeLessThanOrEqual(1);
      expect(o.fill).toBe("");
    }
    expect(f[1]!.align).toBe("left");
  });
  it("sayfa ayarları sınırlanır", () => {
    const s = sanitizeSettings({ size: "A0", margins: { top: -1, left: 9999 }, defaultFont: "Comic", defaultSize: 1e6, headerText: "x".repeat(5000), pageNumbers: "evil" });
    expect(s.size).toBe("A4");
    expect(s.margins.top).toBe(5);
    expect(s.margins.left).toBe(60);
    expect(s.defaultFont).toBe("Carlito");
    expect(s.defaultSize).toBe(24);
    expect(s.headerText.length).toBe(200);
    expect(s.pageNumbers).toBe("none");
    expect(sanitizeSettings(null).size).toBe("A4");
    expect(sanitizeSettings("zzz").orientation).toBe("portrait");
  });
  it("metin kutusu SVG'sinde enjeksiyon olmaz", () => {
    const o: FloatObj = { id: "t", kind: "text", x: 0, y: 0, w: 100, h: 50, front: true, opacity: 1, text: evil, color: `red" onload="x`, fill: "x", stroke: "y", fontSize: 12 };
    const d = buildDocDefinition({ type: "doc", content: [P()] }, DEFAULT_SETTINGS, [o], has as never, measure as never) as { footer: (c: number, t: number) => { stack: { svg: string }[] } };
    const svg = d.footer(1, 1).stack[0]!.svg;
    expect(svg).not.toMatch(/<script|<img|sonerror="|sonload="/i);
  });
});
