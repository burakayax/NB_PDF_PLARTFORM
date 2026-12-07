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
  it("Uzantı Değiştir: 6 HEIC eklenince ilk 5'i ücretsiz işlenir, kalanı için Pro bildirimi çıkar", () => {
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(6), paid: false, multiple: true })).toEqual({ process: 5, limited: true });
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(9), paid: false, multiple: true })).toEqual({ process: 5, limited: true });
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(6), paid: true, multiple: true })).toEqual({ process: 6, limited: false });
  });
  it("Uzantı Değiştir: 5 HEIC'e kadar ücretsiz, karışık liste ya da başka araç sınırlanır", () => {
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(5), paid: false, multiple: true }).limited).toBe(false);
    expect(batchAllowance({ toolId: "resim-donusturucu", files: heics(6), paid: false, multiple: true }).limited).toBe(true);
    expect(batchAllowance({ toolId: "resim-donusturucu", files: [...heics(2), ...jpgs(1)], paid: false, multiple: true }).limited).toBe(true);
    expect(batchAllowance({ toolId: "exif-silme", files: heics(3), paid: false, multiple: true }).limited).toBe(true);
  });
});
