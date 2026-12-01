import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/site-config.service.js", () => ({ getSetting: vi.fn(async () => null) }));
vi.mock("../modules/ai/ai-usage.js", () => ({ recordClaudeUsage: vi.fn() }));

const { splitForTranslation, translationTextCreditCost, AI_UNIT_CHARS } = await import("../modules/ai/ai.service.js");

describe("uzun çeviri sessizce kesilmez", () => {
  it("parçalar birleşince metnin tamamını verir ve sınırı aşmaz", () => {
    const text = Array.from({ length: 4000 }, (_, i) => `Satır ${i} metni.`).join("\n");
    expect(text.length).toBeGreaterThan(AI_UNIT_CHARS);
    const parts = splitForTranslation(text);
    expect(parts.join("")).toBe(text);
    expect(Math.max(...parts.map((p) => p.length))).toBeLessThanOrEqual(12_000);
  });

  it("boşluksuz metin de bölünür", () => {
    const text = "a".repeat(30_000);
    expect(splitForTranslation(text).join("")).toBe(text);
    expect(splitForTranslation(text).length).toBe(3);
  });

  it("hak uzunlukla orantılı düşer", () => {
    expect(translationTextCreditCost("kısa")).toBe(1);
    expect(translationTextCreditCost("a".repeat(20_001))).toBe(2);
    expect(translationTextCreditCost("a".repeat(180_000))).toBe(9);
  });
});
