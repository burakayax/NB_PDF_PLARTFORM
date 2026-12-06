import { describe, expect, it } from "vitest";
import { needsReencode, readExif, stripJpeg, stripPng, writeJpegExifText } from "../lib/exif";
import { aspectValue, clampRect, fitAspectRect, nextTurn, positionFraction, turnedSize } from "../lib/imageEdit";

/** Küçük, geçerli bir JPEG iskeleti: SOI + APP0 + APP1(Exif, yön=6) + COM + SOS + veri + EOI */
function jpegWithExif(orientation: number): Uint8Array {
  // TIFF (little endian): 1 giriş (0x0112 yön, SHORT)
  const tiff = [
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, // başlık, IFD0 ofseti 8
    0x01, 0x00, // 1 giriş
    0x12, 0x01, 0x03, 0x00, 0x01, 0x00, 0x00, 0x00, orientation, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, // sonraki IFD yok
  ];
  const exifBody = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00, ...tiff];
  const app1Len = exifBody.length + 2;
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46, // APP0 (kısa)
    0xff, 0xe1, (app1Len >> 8) & 0xff, app1Len & 0xff, ...exifBody,
    0xff, 0xfe, 0x00, 0x04, 0x68, 0x69, // COM "hi"
    0xff, 0xda, 0x00, 0x02, 0xaa, 0xbb, 0xcc, 0xff, 0xd9,
  ]);
}

describe("exif", () => {
  it("yön bilgisini okur", () => {
    expect(readExif(jpegWithExif(6)).orientation).toBe(6);
    expect(readExif(jpegWithExif(6)).hasExif).toBe(true);
  });
  it("yön 1 dışındaysa yeniden kodlama gerekir", () => {
    expect(needsReencode(readExif(jpegWithExif(6)))).toBe(true);
    expect(needsReencode(readExif(jpegWithExif(1)))).toBe(false);
  });
  it("JPEG'den EXIF ve yorumu atar, tarama verisini korur", () => {
    const src = jpegWithExif(1);
    const out = stripJpeg(src);
    expect(readExif(out).hasExif).toBe(false);
    expect(out.length).toBeLessThan(src.length);
    expect(Array.from(out.slice(-5))).toEqual([0xaa, 0xbb, 0xcc, 0xff, 0xd9]);
    expect(Array.from(out.slice(0, 2))).toEqual([0xff, 0xd8]);
  });
  it("JPEG olmayan girdide hata verir", () => {
    expect(() => stripJpeg(new Uint8Array([1, 2, 3, 4]))).toThrow();
  });
  it("PNG'den metin parçalarını atar", () => {
    const chunk = (type: string, data: number[]) => [
      0, 0, 0, data.length, ...[...type].map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0,
    ];
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ...chunk("IHDR", [0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]),
      ...chunk("tEXt", [65, 0, 66]),
      ...chunk("IDAT", [1, 2, 3]),
      ...chunk("IEND", []),
    ]);
    const out = stripPng(png);
    const text = String.fromCharCode(...out);
    expect(text.includes("tEXt")).toBe(false);
    expect(text.includes("IDAT")).toBe(true);
    expect(text.includes("IEND")).toBe(true);
  });
});

describe("kırpma yardımcıları", () => {
  it("oran değerleri", () => {
    expect(aspectValue("1:1", 100, 50)).toBe(1);
    expect(aspectValue("16:9", 100, 50)).toBeCloseTo(16 / 9);
    expect(aspectValue("orig", 200, 100)).toBe(2);
    expect(aspectValue("free", 200, 100)).toBeNull();
  });
  it("görsele sığan ortalı dikdörtgen", () => {
    const r = fitAspectRect(1, 400, 200);
    expect(r).toEqual({ x: 100, y: 0, w: 200, h: 200 });
    const r2 = fitAspectRect(2, 100, 400);
    expect(r2.w).toBe(100);
    expect(r2.h).toBe(50);
  });
  it("sınır dışına taşan dikdörtgen içeri alınır", () => {
    expect(clampRect({ x: -5, y: 90, w: 50, h: 50 }, 100, 100)).toEqual({ x: 0, y: 50, w: 50, h: 50 });
    expect(clampRect({ x: 0, y: 0, w: 999, h: 0 }, 100, 80)).toEqual({ x: 0, y: 0, w: 100, h: 1 });
  });
});

describe("döndürme", () => {
  it("90/270'te ölçü yer değiştirir", () => {
    expect(turnedSize(300, 200, 90)).toEqual({ w: 200, h: 300 });
    expect(turnedSize(300, 200, 180)).toEqual({ w: 300, h: 200 });
  });
  it("tur döngüsü", () => {
    expect(nextTurn(270, 1)).toBe(0);
    expect(nextTurn(0, -1)).toBe(270);
  });
});

describe("filigran konumu", () => {
  it("köşe ve orta oranları", () => {
    expect(positionFraction("tl")).toEqual({ fx: 0, fy: 0 });
    expect(positionFraction("mc")).toEqual({ fx: 0.5, fy: 0.5 });
    expect(positionFraction("br")).toEqual({ fx: 1, fy: 1 });
  });
});

import { extractLargestJpeg } from "../lib/rawPreview";
import { readPrintInfo, setJpegDpi, setPngDpi } from "../lib/printMeta";
import { encodeGif } from "../lib/gifEncoder";
import { solve } from "../lib/imageOps";

function miniJpeg(payloadLen: number): number[] {
  // SOI, APP0 kısa, SOS + veri + EOI
  return [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xda, 0x00, 0x02, ...new Array(payloadLen).fill(0x11), 0xff, 0xd9];
}

describe("raw önizleme", () => {
  it("en büyük gömülü JPEG'i bulur", () => {
    const junk = new Array(50).fill(0x07);
    const big = miniJpeg(30000);
    const small = miniJpeg(100);
    const file = new Uint8Array([...junk, ...small, ...junk, ...big, ...junk]);
    const out = extractLargestJpeg(file)!;
    expect(out.length).toBe(big.length);
    expect(out[0]).toBe(0xff);
    expect(out[out.length - 1]).toBe(0xd9);
  });
  it("JPEG yoksa null", () => {
    expect(extractLargestJpeg(new Uint8Array(1000))).toBeNull();
  });
});

describe("dpi", () => {
  it("JPEG'e JFIF ekleyip DPI'yı okur", () => {
    const src = new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0x00, 0x02, 0x11, 0xff, 0xd9]);
    const out = setJpegDpi(src, 300);
    expect(readPrintInfo(out).dpiX).toBe(300);
    expect(readPrintInfo(setJpegDpi(out, 72)).dpiX).toBe(72);
  });
  it("PNG'ye pHYs yazar ve geri okur", () => {
    const chunk = (type: string, data: number[]) => [0, 0, 0, data.length, ...[...type].map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0];
    const ihdr = [0, 0, 0, 2, 0, 0, 0, 2, 8, 2, 0, 0, 0];
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunk("IHDR", ihdr), ...chunk("IDAT", [1, 2]), ...chunk("IEND", [])]);
    const out = setPngDpi(png, 300);
    expect(readPrintInfo(out).dpiX).toBe(300);
  });
});

describe("gif", () => {
  it("geçerli başlık ve bitiş üretir", () => {
    const f = { data: new Uint8ClampedArray(4 * 4 * 4).fill(200), width: 4, height: 4 } as unknown as ImageData;
    const g = encodeGif([f, f], 200);
    expect(String.fromCharCode(...g.slice(0, 6))).toBe("GIF89a");
    expect(g[g.length - 1]).toBe(0x3b);
  });
});

describe("doğrusal sistem", () => {
  it("2x2 çözer", () => {
    const r = solve([[2, 1], [1, 3]], [5, 10]);
    expect(r[0]).toBeCloseTo(1);
    expect(r[1]).toBeCloseTo(3);
  });
});

describe("telif bilgisi yazma", () => {
  it("JPEG'e ad ve telif yazar; yönü korur, piksel verisine dokunmaz", () => {
    const src = jpegWithExif(6);
    const out = writeJpegExifText(src, { artist: "Ayşe Kaya", copyright: "© 2026 Ayşe Kaya", description: "Düğün" });
    const r = readExif(out);
    expect(r.artist).toBe("Ayşe Kaya");
    expect(r.copyright).toBe("© 2026 Ayşe Kaya");
    expect(r.description).toBe("Düğün");
    expect(r.orientation).toBe(6);
    expect(Array.from(out.slice(-5))).toEqual([0xaa, 0xbb, 0xcc, 0xff, 0xd9]);
  });
  it("alan yoksa EXIF'siz temiz dosya döner", () => {
    const out = writeJpegExifText(jpegWithExif(1), {});
    expect(readExif(out).hasExif).toBe(false);
  });
  it("JPEG olmayan girdide hata verir", () => {
    expect(() => writeJpegExifText(new Uint8Array([1, 2, 3, 4]), { artist: "a" })).toThrow();
  });
});
