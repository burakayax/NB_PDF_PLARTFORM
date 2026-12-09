// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildDocDefinition } from "../components/tools/docwriter/pdfExport";
import { DEFAULT_CHART, formatNumber, niceScale, renderChartSvg, sanitizeChart, type ChartSpec } from "../components/tools/docwriter/chartModel";
import { DEFAULT_SETTINGS, contentHeightPt, pageDims, parseFontId, parseFontSizePt, type DocJson, type FloatObj } from "../components/tools/docwriter/docModel";

const T = (text: string, marks?: DocJson["marks"]): DocJson => ({ type: "text", text, marks });
const P = (...c: DocJson[]): DocJson => ({ type: "paragraph", content: c });
// Yalnız ASCII + Türkçe harfler "var" sayılır; ∑ yalnız yedek fontta var.
const has = (font: string, cp: number) => (font === "DejaVu" ? cp !== 0x1f600 : cp < 0x250 && cp !== 0x2211);
const build = (content: DocJson[], floats: FloatObj[] = [], s = DEFAULT_SETTINGS) => buildDocDefinition({ type: "doc", content }, s, floats, has as never) as Record<string, any>;

describe("grafik", () => {
  it("güzel eksen 0'dan başlar ve yuvarlak adımlıdır", () => {
    const s = niceScale(0, 37);
    expect(s.min).toBe(0);
    expect(s.max).toBeGreaterThanOrEqual(37);
    expect([1, 2, 5, 10]).toContain(s.step / Math.pow(10, Math.floor(Math.log10(s.step))));
  });
  it("her tür geçerli SVG üretir", () => {
    for (const type of ["column", "stacked", "bar", "line", "area", "pie", "donut"] as const) {
      const svg = renderChartSvg({ ...DEFAULT_CHART, type, showValues: true });
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).not.toContain("NaN");
    }
  });
  it("başlıktaki özel karakterler kaçırılır", () => {
    expect(renderChartSvg({ ...DEFAULT_CHART, title: "<b>&" })).toContain("&lt;b&gt;&amp;");
  });
  it("bozuk veri güvenli hâle gelir", () => {
    const c = sanitizeChart({ type: "xx", categories: ["a", "b"], series: [{ name: "s", values: ["7", "abc"], color: "javascript:1" }] } as unknown) as ChartSpec;
    expect(c.type).toBe("column");
    expect(c.series[0]!.values).toEqual([7, 0]);
    expect(c.series[0]!.color).toBeUndefined();
  });
  it("sayı biçimi Türkçe", () => expect(formatNumber(12500)).toBe("12.500"));
  it("boş ve sıfır toplamlı pasta çökmez", () => {
    expect(renderChartSvg({ ...DEFAULT_CHART, type: "pie", series: [{ name: "x", values: [0, 0, 0, 0] }] })).toContain("Veri yok");
  });
});

describe("belge modeli", () => {
  it("yazı tipi ve boyut ayrıştırılır", () => {
    expect(parseFontId('"Liberation Serif", serif')).toBe("Liberation Serif");
    expect(parseFontId("Arial")).toBe("Liberation Sans");
    expect(parseFontId("Comic")).toBeNull();
    expect(parseFontSizePt("14pt")).toBe(14);
    expect(parseFontSizePt("16px")).toBe(12);
  });
  it("yatay sayfa boyutları yer değiştirir", () => {
    const p = pageDims({ size: "A4", orientation: "landscape" });
    expect(p.w).toBeGreaterThan(p.h);
  });
});

describe("PDF tanımı", () => {
  it("başlık, kalın ve renkli metin", () => {
    const d = build([{ type: "heading", attrs: { level: 1 }, content: [T("Başlık")] }, P(T("a", [{ type: "bold" }]), T("b", [{ type: "textStyle", attrs: { color: "#ff0000", fontSize: "20pt" } }]))]);
    expect(d.content[0].text[0].bold).toBe(true);
    expect(d.content[0].text[0].fontSize).toBeGreaterThan(20);
    expect(d.content[1].text[0].bold).toBe(true);
    expect(d.content[1].text[1]).toMatchObject({ color: "#ff0000", fontSize: 20 });
  });
  it("fontta olmayan simge yedek fonta, hiçbir yerde olmayan emoji atılır", () => {
    const d = build([P(T("x∑y😀z"))]);
    const runs = d.content[0].text as { text: string; font: string }[];
    expect(runs.find((r) => r.text === "∑")?.font).toBe("DejaVu");
    expect(runs.map((r) => r.text).join("")).toBe("x∑yz");
  });
  it("tablo: birleşik hücre ve başlık satırı", () => {
    const cell = (t: string, a: Record<string, unknown> = {}, type = "tableCell"): DocJson => ({ type, attrs: a, content: [P(T(t))] });
    const d = build([{ type: "table", content: [{ type: "tableRow", content: [cell("A", {}, "tableHeader"), cell("B", {}, "tableHeader"), cell("C", {}, "tableHeader")] }, { type: "tableRow", content: [cell("x", { colspan: 2 }), cell("y")] }] }]);
    const t = d.content[0].table;
    expect(t.headerRows).toBe(1);
    expect(t.body[1].length).toBe(3);
    expect(t.body[1][0].colSpan).toBe(2);
    expect(t.body[1][1]).toEqual({});
  });
  it("satır birleştirme sonraki satıra boş yer ayırır", () => {
    const cell = (t: string, a: Record<string, unknown> = {}): DocJson => ({ type: "tableCell", attrs: a, content: [P(T(t))] });
    const d = build([{ type: "table", content: [{ type: "tableRow", content: [cell("a", { rowspan: 2 }), cell("b")] }, { type: "tableRow", content: [cell("c")] }] }]);
    const body = d.content[0].table.body;
    expect(body[1][0]).toEqual({});
    expect(body[1][1].stack).toBeTruthy();
  });
  it("grafik, resim ve sayfa sonu", () => {
    const png = "data:image/png;base64,AAAA";
    const d = build([{ type: "chart", attrs: { spec: DEFAULT_CHART, width: 400 } }, { type: "image", attrs: { src: png, width: 100, ratio: 0.5, align: "center" } }, { type: "pageBreak" }]);
    expect(d.content[0].svg).toContain("<svg");
    expect(d.content[1]).toMatchObject({ image: png, width: 100, height: 50, alignment: "center" });
    expect(d.content[2].pageBreak).toBe("after");
  });
  it("güvenilmeyen resim kaynağı atlanır", () => {
    const d = build([{ type: "image", attrs: { src: "https://evil.example/x.png", width: 100 } }]);
    expect(d.content).toHaveLength(1); // yalnız boş yer tutucu paragraf
    expect(d.content[0].image).toBeUndefined();
  });
  it("sayfa ölçüleri ve kenar boşlukları", () => {
    const d = build([P(T("x"))], [], { ...DEFAULT_SETTINGS, size: "A5", orientation: "landscape" });
    expect(d.pageSize.width).toBeGreaterThan(d.pageSize.height);
    expect(d.pageMargins[0]).toBeCloseTo(25 * (72 / 25.4), 1);
  });
  it("serbest nesneler doğru sayfaya ve konuma düşer", () => {
    const ch = contentHeightPt(DEFAULT_SETTINGS);
    const f = (id: string, y: number, front: boolean): FloatObj => ({ id, kind: "rect", x: 10, y, w: 50, h: 40, front, opacity: 1 });
    const d = build([P(T("x"))], [f("a", 5, false), f("b", ch + 10, false), f("c", 7, true)]);
    const p1 = d.background(1);
    const p2 = d.background(2);
    expect(p1).toHaveLength(1);
    expect(p2).toHaveLength(1);
    expect(p1[0].absolutePosition.y).toBeCloseTo(25 * (72 / 25.4) + 5, 1);
    expect(p2[0].absolutePosition.y).toBeCloseTo(25 * (72 / 25.4) + 10, 1);
    expect(d.footer(1, 2).stack).toHaveLength(1); // yalnız öndeki nesne
    expect(d.footer(2, 2)).toBeNull();
  });
  it("sayfa numarası ve ilk sayfayı atlama", () => {
    const d = build([P(T("x"))], [], { ...DEFAULT_SETTINGS, pageNumbers: "page-n-of-m", skipFirstPage: true, headerText: "Üst" });
    expect(d.footer(1, 3)).toBeNull();
    expect(JSON.stringify(d.footer(2, 3))).toContain("Sayfa 2 / 3");
    expect(d.header(1)).toBeNull();
    expect(d.header(2)).not.toBeNull();
  });
  it("metin kutusu satır sarar", () => {
    const o: FloatObj = { id: "t", kind: "text", x: 0, y: 0, w: 80, h: 80, front: true, opacity: 1, text: "bir iki üç dört beş altı yedi sekiz", fontSize: 12 };
    const d = build([P(T("x"))], [o]);
    const svg = d.footer(1, 1).stack[0].svg as string;
    expect((svg.match(/<text /g) ?? []).length).toBeGreaterThan(1);
  });
});
