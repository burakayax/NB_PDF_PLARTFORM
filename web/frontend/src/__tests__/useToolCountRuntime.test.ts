import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { ARAC_SAYISI, TOPLAM_ARAC_SAYISI } from "../seo/seoContent.mjs";
import { PHOTO_TOOL_SLUGS } from "../seo/photoTools.mjs";

let settings: unknown = null;
vi.mock("../contexts/SettingsContext", () => ({ useOptionalSettings: () => settings }));

import { usePdfToolCount, useToolCount } from "../lib/useToolCount";

/** Ayar gelmeden önce ve geldikten sonra aynı sayı görünmeli (sayfada atlama olmaz). */
describe("useToolCount çalışma zamanı", () => {
  it("ayar yokken: toplam ve PDF sayısı derleme değerleri", () => {
    settings = null;
    expect(renderHook(() => useToolCount()).result.current).toBe(TOPLAM_ARAC_SAYISI);
    expect(renderHook(() => usePdfToolCount()).result.current).toBe(ARAC_SAYISI);
  });
  it("ayar gelince (kapalı araç yok) sayılar AYNI kalır", () => {
    settings = { runtimeHydrated: true, error: null, TOOLSPublic: { disabledFeatures: [] } };
    expect(renderHook(() => useToolCount()).result.current).toBe(TOPLAM_ARAC_SAYISI);
    expect(renderHook(() => usePdfToolCount()).result.current).toBe(ARAC_SAYISI);
  });
  it("kapatılan foto aracı yalnız toplamı düşürür, PDF sayısını değil", () => {
    settings = { runtimeHydrated: true, error: null, TOOLSPublic: { disabledFeatures: [PHOTO_TOOL_SLUGS[0]] } };
    expect(renderHook(() => useToolCount()).result.current).toBe(TOPLAM_ARAC_SAYISI - 1);
    expect(renderHook(() => usePdfToolCount()).result.current).toBe(ARAC_SAYISI);
  });
});
