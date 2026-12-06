import { describe, expect, it } from "vitest";
import { periodBounds } from "../modules/admin/admin-today.service.js";

describe("admin Bugün dönemleri", () => {
  const now = Date.UTC(2026, 11, 5, 14, 30);
  it("1 gün: bugün UTC gün başından, önceki dönem dün", () => {
    const b = periodBounds(1, now);
    expect(b.curFrom.toISOString()).toBe("2026-12-05T00:00:00.000Z");
    expect(b.prevFrom.toISOString()).toBe("2026-12-04T00:00:00.000Z");
    expect(b.prevTo.getTime()).toBe(b.curFrom.getTime());
  });
  it("7 gün: son 7 gün, önceki dönem aynı uzunlukta", () => {
    const b = periodBounds(7, now);
    expect(b.curFrom.getTime()).toBe(now - 7 * 86_400_000);
    expect(b.prevFrom.getTime()).toBe(now - 14 * 86_400_000);
  });
});
