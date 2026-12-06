import { describe, expect, it } from "vitest";
import { describeAction } from "../admin/activityText";

describe("describeAction", () => {
  it("bilinen anahtarı sade Türkçeye çevirir", () => {
    expect(describeAction("plans.override")).toBe("Paketler değiştirildi");
    expect(describeAction("user_grant_credits")).toBe("Kullanıcı verildi kredi");
  });
  it("bilinmeyeni bozmadan döndürür", () => {
    expect(describeAction("xyz.abc")).toBe("Xyz abc");
  });
  it("boş girdide patlamaz", () => {
    expect(describeAction("")).toBe("");
  });
});
