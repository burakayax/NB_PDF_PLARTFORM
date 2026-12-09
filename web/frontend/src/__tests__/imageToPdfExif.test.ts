import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { imagesToPdf } from "../lib/clientPdf";
import { exifAcisi } from "../lib/exif";

/** 200×100 ölçülü, EXIF yön bilgisi taşıyan en küçük JPEG iskeleti. */
function jpeg(orientation: number): Uint8Array {
  const tiff = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0];
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe1, 0, app1.length + 2, ...app1,
    0xff, 0xc0, 0, 17, 8, 0, 100, 0, 200, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1,
    0xff, 0xd9,
  ]);
}

const olcu = async (o: number, boy: "a4" | "original") => {
  const pdf = await PDFDocument.load(await imagesToPdf([{ bytes: jpeg(o), mime: "image/jpeg" }], boy));
  const { width, height } = pdf.getPage(0).getSize();
  return [Math.round(width), Math.round(height)];
};

describe("resimden PDF: telefon fotoğrafının yönü", () => {
  it("yön bilgisi açıya çevrilir", () => {
    expect([1, 3, 6, 8].map((o) => exifAcisi(jpeg(o)))).toEqual([0, 180, 90, 270]);
  });

  it("yan kaydedilmiş fotoğraf dik sayfaya girer", async () => {
    expect(await olcu(1, "original")).toEqual([200, 100]);
    expect(await olcu(6, "original")).toEqual([100, 200]);
    expect(await olcu(6, "a4")).toEqual([595, 842]);
  });
});
