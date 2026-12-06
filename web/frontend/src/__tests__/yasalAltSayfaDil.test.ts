import { describe, expect, it } from "vitest";
import { isPublicSeoPath } from "../hooks/usePreferredLanguage";

// Google'ın tarayıcısı İngilizce gezer; bu yollarda dil adresten gelmezse Türkçe sayfa İngilizceye döner.
describe("hakkımızda ve yasal sayfalarda dil adresten gelir", () => {
  it.each(["/about", "/en/about", "/legal/iptal-iade", "/legal/cerez-politikasi", "/en/legal/mesafeli-satis"])("%s", (yol) => {
    expect(isPublicSeoPath(yol)).toBe(true);
  });
});
