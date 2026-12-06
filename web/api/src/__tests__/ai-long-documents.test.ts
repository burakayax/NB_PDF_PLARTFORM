/**
 * UZUN BELGE (ör. ihale şartnamesi): belge kesilmeden okunur, hak uzunlukla orantılıdır,
 * okunamayan tarama "hiçbir şey bulunamadı" sayılmaz.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("../lib/site-config.service.js", () => ({ getSetting: vi.fn(async () => null) }));

const ai = await import("../modules/ai/ai.service.js");
const { env } = await import("../config/env.js");

type Body = { system: unknown; messages: Array<{ content: string }> };
const bodies: Body[] = [];

function mockClaude(reply: (body: Body) => string, stop = "end_turn") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: { body: string }) => {
      const body = JSON.parse(init.body) as Body;
      bodies.push(body);
      return {
        ok: true,
        json: async () => ({ content: [{ type: "text", text: reply(body) }], stop_reason: stop, model: "m", usage: {} }),
      };
    }),
  );
}

beforeAll(() => {
  (env as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY = "test";
});
afterEach(() => {
  bodies.length = 0;
  vi.unstubAllGlobals();
});

const tender = (chars: number) => `${"Madde metni. ".repeat(Math.ceil(chars / 13)).slice(0, chars - 12)} SON-MADDE-X`;

describe("uzun belge", () => {
  it("hak uzunlukla orantılı ve üst sınırla bağlı", () => {
    expect(ai.docCreditUnits(100)).toBe(1);
    expect(ai.docCreditUnits(60_000)).toBe(1);
    expect(ai.docCreditUnits(60_001)).toBe(2);
    expect(ai.docCreditUnits(360_000)).toBe(6);
    expect(ai.docCreditUnits(5_000_000)).toBe(6);
  });

  it("özet ve sohbet belgenin SONUNU da görür", async () => {
    mockClaude(() => "tamam");
    const doc = tender(300_000);
    await ai.summarizeDocument(doc, "tr");
    expect(bodies.at(-1)!.messages[0]!.content).toContain("SON-MADDE-X");
    await ai.chatWithDocument(doc, [], "son madde ne?", "tr");
    expect(JSON.stringify(bodies.at(-1)!.system)).toContain("SON-MADDE-X");
    // Peş peşe sorularda maliyet düşsün diye belge önbelleğe alınır.
    expect(JSON.stringify(bodies.at(-1)!.system)).toContain("ephemeral");
  });

  it("karşılaştırma her belgenin 30 bin karakterden sonrasını da görür", async () => {
    mockClaude(() => '{"summary":"s","changes":[]}');
    await ai.compareDocuments(tender(150_000), tender(150_000).replace("SON-MADDE-X", "SON-MADDE-Y"), "tr");
    expect(bodies[0]!.messages[0]!.content).toContain("SON-MADDE-X");
    expect(bodies[0]!.messages[0]!.content).toContain("SON-MADDE-Y");
  });

  it("hassas veri taraması her parçayı tarar ve sonuçları birleştirir", async () => {
    mockClaude((b) =>
      JSON.stringify({
        items: [
          { type: "name", value: "Ortak Kişi" },
          ...(b.messages[0]!.content.includes("SON-MADDE-X") ? [{ type: "name", value: "Sondaki Kişi" }] : []),
        ],
      }),
    );
    const items = await ai.detectSensitive(tender(200_000), "tr");
    expect(bodies.length).toBe(4);
    expect(items.map((i) => i.value).sort()).toEqual(["Ortak Kişi", "Sondaki Kişi"]);
  });

  it("okunamayan tarama sonucu 'bulunamadı' sayılmaz", async () => {
    mockClaude(() => "bozuk yanıt");
    await expect(ai.detectSensitive("kısa belge metni", "tr")).rejects.toThrow("AI_REDACT_PARSE");
  });

  it("yarım kalan özet teslim edilmez", async () => {
    mockClaude(() => "yarım", "max_tokens");
    await expect(ai.summarizeDocument("belge", "tr")).rejects.toThrow("AI_OUTPUT_TRUNCATED");
  });
});
