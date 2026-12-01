import { describe, expect, it, vi } from "vitest";

vi.mock("pdfjs-dist", () => ({ GlobalWorkerOptions: {}, getDocument: vi.fn(), OPS: {} }));
vi.mock("pdfjs-dist/build/pdf.worker.mjs?url", () => ({ default: "" }));

import { isScannedPage, paintedImageArea, scannedRejectMessage, type OpCodes } from "../lib/scannedPdf";

const OPS: OpCodes = {
  save: 1, restore: 2, transform: 3, paintFormXObjectBegin: 4, paintFormXObjectEnd: 5,
  paintImageXObject: 6, paintInlineImageXObject: 7, paintImageMaskXObject: 8,
};

describe("taranmış sayfa tespiti", () => {
  it("görüntü alanını matristen hesaplar, restore sonrası eski matrise döner", () => {
    const area = paintedImageArea(
      {
        fnArray: [1, 3, 6, 2, 3, 6],
        argsArray: [null, [595, 0, 0, 842, 0, 0], ["a"], null, [10, 0, 0, 10, 0, 0], ["b"]],
      },
      OPS,
    );
    expect(area).toBe(595 * 842 + 100);
  });

  it("iç içe form matrisini hesaba katar", () => {
    const area = paintedImageArea(
      { fnArray: [4, 3, 6, 5], argsArray: [[[2, 0, 0, 2, 0, 0], null], [100, 0, 0, 100, 0, 0], ["a"], null] },
      OPS,
    );
    expect(area).toBe(40000);
  });

  it("yalnız metinsiz VE büyük görüntülü sayfa taranmıştır", () => {
    expect(isScannedPage(0, 1)).toBe(true);
    expect(isScannedPage(500, 1)).toBe(false);
    expect(isScannedPage(0, 0.05)).toBe(false);
  });

  it("ret mesajı nedeni ve sayfayı söyler", () => {
    const m = scannedRejectMessage([2, 5], "tr");
    expect(m).toContain("2, 5. sayfa taranmış");
    expect(m).toContain("hak düşülmedi");
  });
});
