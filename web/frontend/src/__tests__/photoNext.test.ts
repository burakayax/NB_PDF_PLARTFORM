import { describe, expect, it } from "vitest";
import { nextToolsFor, PHOTO_NEXT, setPhotoHandoff, takePhotoHandoff } from "../lib/photoNext";
import { TOOLS } from "../lib/toolCatalog";
import { PHOTO_TOOL_META } from "../seo/photoTools.mjs";

const jpg = (name = "a.jpg") => new File(["x"], name, { type: "image/jpeg" });

describe("fotoğraf araçları arası devam önerileri", () => {
  it("her fotoğraf aracında 3–5 geçerli öneri vardır, kendisi önerilmez", () => {
    const sources = [...PHOTO_TOOL_META.map((m) => m.slug), "gorsel-sikistir", "gorsel-boyutlandir", "basvuru-fotografi-hazirla", "kimlik-karti-tek-sayfa"];
    for (const slug of sources) {
      const next = nextToolsFor(slug, [jpg()]);
      expect(next.length, slug).toBeGreaterThanOrEqual(3);
      expect(next.length, slug).toBeLessThanOrEqual(5);
      expect(next, slug).not.toContain(slug);
    }
    for (const target of Object.values(PHOTO_NEXT).flat()) expect(TOOLS.some((t) => t.id === target), target).toBe(true);
  });

  it("birden çok fotoğrafta yalnız toplu çalışan araçlar önerilir", () => {
    const next = nextToolsFor("resim-donusturucu", [jpg("a.jpg"), jpg("b.jpg")]);
    expect(next.length).toBeGreaterThanOrEqual(3);
    expect(next).not.toContain("fotograf-kirpma");
  });

  it("dosya yalnız hedef araca ve bir kez teslim edilir", () => {
    const f = jpg();
    setPhotoHandoff("fotograf-kirpma", [f]);
    expect(takePhotoHandoff("gorsel-sikistir")).toBeNull();
    expect(takePhotoHandoff("fotograf-kirpma")).toEqual([f]);
    expect(takePhotoHandoff("fotograf-kirpma")).toBeNull();
  });
});
