import { describe, expect, it } from "vitest";
import { CONVERT_TARGETS, encodeBmp, encodeGifSingle, encodeIco, encodeTiff, sourceTargetId } from "../lib/imageFormats";
import { textFromLines } from "../components/tools/photo/ImageTextExtractTool";
import type { OcrLine } from "../lib/ocr";

function img(w: number, h: number, alpha = 255): ImageData {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = (i * 37) % 256;
    data[i * 4 + 1] = (i * 11) % 256;
    data[i * 4 + 2] = 200;
    data[i * 4 + 3] = alpha;
  }
  return { width: w, height: h, data, colorSpace: "srgb" } as ImageData;
}

describe("uzantı değiştir — elle yazılan biçimler", () => {
  it("sekiz hedef türü vardır", () => {
    expect(CONVERT_TARGETS.map((t) => t.id)).toEqual(["jpg", "png", "webp", "avif", "gif", "bmp", "tiff", "ico"]);
  });
  it("BMP başlığı ve boyutu doğru (satır 4 bayta tamamlanır)", () => {
    const b = encodeBmp(img(5, 3));
    expect(String.fromCharCode(b[0]!, b[1]!)).toBe("BM");
    expect(b.length).toBe(54 + 16 * 3);
    const v = new DataView(b.buffer);
    expect(v.getInt32(18, true)).toBe(5);
    expect(v.getInt32(22, true)).toBe(3);
    expect(v.getUint16(28, true)).toBe(24);
  });
  it("TIFF: opak görselde 3, şeffafta 4 kanal", () => {
    const a = encodeTiff(img(4, 4));
    const t = encodeTiff(img(4, 4, 100));
    expect(a[0]).toBe(0x49);
    expect(new DataView(a.buffer).getUint16(2, true)).toBe(42);
    expect(t.length - a.length).toBeGreaterThan(4 * 4 - 1); // +1 bayt/piksel (alfa) + ExtraSamples girdisi
  });
  it("ICO: başlık ve PNG kayıtları", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    const ico = encodeIco([{ size: 16, bytes: png }, { size: 256, bytes: png }]);
    const v = new DataView(ico.buffer);
    expect(v.getUint16(2, true)).toBe(1);
    expect(v.getUint16(4, true)).toBe(2);
    expect(ico[6]).toBe(16);
    expect(ico[6 + 16]).toBe(0); // 256 → 0
    expect(v.getUint32(6 + 12, true)).toBe(6 + 32);
  });
  it("GIF: imza, boyut ve bitiş baytı", () => {
    const g = encodeGifSingle(img(8, 6));
    expect(String.fromCharCode(...g.subarray(0, 6))).toBe("GIF89a");
    expect(g[6]! | (g[7]! << 8)).toBe(8);
    expect(g[8]! | (g[9]! << 8)).toBe(6);
    expect(g[g.length - 1]).toBe(0x3b);
  });
  it("GIF: şeffaf piksel varsa şeffaflık kaydı eklenir", () => {
    const g = encodeGifSingle(img(8, 6, 0));
    expect(Array.from(g).join(",")).toContain("33,249,4,1");
  });
  it("kaynak türü adından/MIME'dan bulunur", () => {
    expect(sourceTargetId({ name: "a.JPEG", type: "" })).toBe("jpg");
    expect(sourceTargetId({ name: "a.tif", type: "" })).toBe("tiff");
    expect(sourceTargetId({ name: "a.svg", type: "image/svg+xml" })).toBeNull();
  });
});

describe("resimden yazıya — metin birleştirme", () => {
  const ln = (t: string, y0: number, y1: number): OcrLine => ({
    words: t.split(" ").map((w, i) => ({ text: w, x0: i * 10, y0, x1: i * 10 + 8, y1, by: y1, conf: 90 })),
    bbox: { x0: 0, y0, x1: 100, y1 },
    baseline: null, rowHeight: y1 - y0, ascenders: 0, descenders: 0,
  });
  it("satırları alt alta yazar, büyük boşlukta boş satır koyar", () => {
    const t = textFromLines([ln("Merhaba dünya", 0, 30), ln("ikinci satır", 40, 70), ln("yeni paragraf", 160, 190)]);
    expect(t).toBe("Merhaba dünya\nikinci satır\n\nyeni paragraf");
  });
});
