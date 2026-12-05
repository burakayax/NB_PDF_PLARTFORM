import { describe, expect, it } from "vitest";

import { isPublicApiPath } from "../middleware/api-security.middleware.js";

describe("yönetici giriş adresi", () => {
  it("oturum açmadan erişilebilir (aksi halde şifreyle giriş hiç yapılamaz)", () => {
    expect(isPublicApiPath("POST", "/auth/nbadmin")).toBe(true);
  });

  it("yalnız giriş isteği açıktır", () => {
    expect(isPublicApiPath("GET", "/auth/nbadmin")).toBe(false);
    expect(isPublicApiPath("POST", "/admin/users")).toBe(false);
  });
});
