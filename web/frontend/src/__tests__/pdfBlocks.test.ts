import { describe, expect, it } from "vitest";
import { pagesToBlocks } from "../lib/docExport";

const textOf = (blocks: ReturnType<typeof pagesToBlocks>) => JSON.stringify(blocks);

describe("PDF metnini bloklara çevirme", () => {
  it("sayfaları yalnız rakamda ayrışan belgede metin kaybolmaz", () => {
    const pages = [1, 2, 3, 4].map((n) => [{ text: `Dekont ${n}`, h: 10 }, { text: `Tutar ${n}00 TL`, h: 10 }]);
    const out = textOf(pagesToBlocks(pages));
    expect(out).toContain("Tutar 100 TL");
    expect(out).toContain("Tutar 400 TL");
  });

  it("uzun gövde atılmaz, kısa tekrar eden üst bilgi atılır", () => {
    const body = (n: number) => `Satır ${n}: `.repeat(30);
    const pages = [1, 2, 3, 4].map((n) => [{ text: "Gizli Rapor", h: 10 }, { text: body(n), h: 10 }]);
    const out = textOf(pagesToBlocks(pages));
    expect(out).not.toContain("Gizli Rapor");
    expect(out).toContain("Satır 4:");
  });
});
