import { describe, expect, it, vi } from "vitest";

vi.mock("pdfjs-dist", () => ({ GlobalWorkerOptions: {}, OPS: {}, getDocument: () => ({}) }));
vi.mock("pdfjs-dist/build/pdf.worker.mjs?url", () => ({ default: "" }));

import { annotationText, redactLimitWarnings } from "../lib/scannedPdf";

describe("gizlemenin sınırları", () => {
  it("form değerleri ve serbest metin notları tespit metnine girer; boş ve işaretsiz kutular girmez", () => {
    expect(
      annotationText([
        { subtype: "Widget", fieldValue: "10000000146" },
        { subtype: "Widget", fieldValue: ["Trabzon", ""] },
        { subtype: "Widget", fieldValue: "Off" },
        { subtype: "FreeText", contentsObj: { str: "Tel 0532 000 00 00" } },
        { subtype: "Text", contentsObj: { str: "balon notu" } },
        { subtype: "Link" },
      ]),
    ).toEqual(["10000000146", "Trabzon", "Tel 0532 000 00 00"]);
  });

  it("yalnız belgede olan şey için uyarı çıkar", () => {
    const none = { hasImages: false, hasAttachments: false, hasFormsOrNotes: false };
    expect(redactLimitWarnings(none, "tr")).toEqual([]);
    expect(redactLimitWarnings({ ...none, hasImages: true }, "tr")[0]).toContain("Resimlerin üzerindeki bilgileri");
    expect(redactLimitWarnings({ hasImages: true, hasAttachments: true, hasFormsOrNotes: true }, "en")).toHaveLength(3);
  });
});
