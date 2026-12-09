import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/site-config.service.js", () => ({
  getSetting: vi.fn().mockRejectedValue(new Error("Can't reach database server")),
}));

import { getApiSecurityResolved } from "../lib/api-security-settings.js";

describe("veritabanı kopukken istek sınırları", () => {
  it("ayar okunamazsa hata vermez, varsayılan sınırları döndürür", async () => {
    const cfg = await getApiSecurityResolved();
    expect(cfg.defaultPerMinute).toBeGreaterThan(0);
    expect(cfg.healthPerMinute).toBeGreaterThan(0);
  });
});
