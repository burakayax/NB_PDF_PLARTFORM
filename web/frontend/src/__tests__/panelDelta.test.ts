import { describe, expect, it } from "vitest";
import { compactNumber, formatDelta } from "../admin/shell/delta";

describe("formatDelta", () => {
  it("artış yüzdesi", () => expect(formatDelta(118, 100)).toEqual({ tone: "up", text: "%18" }));
  it("düşüş yüzdesi", () => expect(formatDelta(77, 100)).toEqual({ tone: "down", text: "%23" }));
  it("önceki 0 ise yeni", () => expect(formatDelta(5, 0)).toEqual({ tone: "up", text: "yeni" }));
  it("eşit", () => expect(formatDelta(0, 0).tone).toBe("flat"));
  it("mutlak fark", () => expect(formatDelta(12, 8, "abs")).toEqual({ tone: "up", text: "4" }));
});
describe("compactNumber", () => {
  it("küçük sayı olduğu gibi", () => expect(compactNumber(1147)).toBe("1.147"));
  it("milyon kısaltılır", () => expect(compactNumber(2_400_000)).toBe("2,4 Mn"));
});
