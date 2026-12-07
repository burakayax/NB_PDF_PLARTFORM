import { describe, expect, it } from "vitest";
import { batchAllowance } from "../lib/photoBatch";

const f = (name: string, type = "image/jpeg") => new File(["x"], name, { type });
const jpgs = (n: number) => Array.from({ length: n }, (_, i) => f(`a${i}.jpg`));
const heics = (n: number) => Array.from({ length: n }, (_, i) => f(`a${i}.heic`, "image/heic"));

describe("foto araçlarında toplu işlem kuralı", () => {
  it("tek dosya herkese ücretsiz", () => {
    expect(batchAllowance({ toolId: "fotograf-kirpma", files: jpgs(1), paid: false, multiple: true })).toEqual({ process: 1, limited: false });
  });
  it("ücretsizde çok dosyada yalnız ilki işlenir (engellenmez)", () => {
    expect(batchAllowance({ toolId: "toplu-resim-boyutlandirma", files: jpgs(8), paid: false, multiple: true })).toEqual({ process: 1, limited: true });
  });
  it("Pro hepsini işler", () => {
    expect(batchAllowance({ toolId: "toplu-resim-boyutlandirma", files: jpgs(8), paid: true, multiple: true }).process).toBe(8);
  });
  it("birlikte tek çıktı üreten araçlar toplu işlem sayılmaz", () => {
    expect(batchAllowance({ toolId: "fotograf-kolaji-yapma", files: jpgs(6), paid: false, multiple: true, combine: true }).limited).toBe(false);
  });
  it("HEIC'te de istisna yok: ücretsizde yalnız ilk dosya, Pro'da hepsi", () => {
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(3), paid: false, multiple: true })).toEqual({ process: 1, limited: true });
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(1), paid: false, multiple: true })).toEqual({ process: 1, limited: false });
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(6), paid: true, multiple: true })).toEqual({ process: 6, limited: false });
  });
});
