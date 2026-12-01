import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  EDITOR_SERVER_MAX_MB,
  SIGNATURE_REQUEST_MAX_MB,
  TXT_TO_PDF_APPROX_PAGES,
  TXT_TO_PDF_MAX_MB,
  pageLimitLabel,
  toolSizeLimitMB,
  toolSizeMessage,
} from "../lib/toolSizeLimit";

const MB = 1024 * 1024;
const file = (mb: number) => [{ name: "a.pdf", size: mb * MB }];
const read = (p: string) => readFileSync(resolve(__dirname, "../../..", p), "utf8");

describe("tek dosyalı araçların boyut kuralı", () => {
  it("misafir ve ücretsiz üye her zaman 80 MB", () => {
    for (const paidCapMB of [150, 100, 80, null]) expect(toolSizeLimitMB(80, { paidCapMB })).toBe(80);
  });

  it("ücretli plan aracın önceki sınırını korur", () => {
    expect(toolSizeLimitMB(100, { paidCapMB: 150 })).toBe(150);
    expect(toolSizeLimitMB(500, { paidCapMB: 100 })).toBe(100);
    expect(toolSizeLimitMB(500, { paidCapMB: 80 })).toBe(80);
    expect(toolSizeLimitMB(500, { paidCapMB: null })).toBeNull();
  });

  it("80 MB geçer, üstü reddedilir", () => {
    expect(toolSizeMessage(file(80), 80, { paidCapMB: 150 }, "tr")).toBeNull();
    expect(toolSizeMessage(file(81), 80, { paidCapMB: 150 }, "tr")).toContain("80 MB sınırını aştınız");
    expect(toolSizeMessage(file(120), 500, { paidCapMB: 150 }, "tr")).toBeNull();
    expect(toolSizeMessage(file(900), 500, { paidCapMB: null }, "tr")).toBeNull();
  });

  it("sunucu sınırlı araçlarda sınır herkes için aynı", () => {
    for (const user of [80, 500, 999999]) expect(toolSizeLimitMB(user, { fixedMB: 50 })).toBe(50);
  });

  it("sunucu sınırlı araçlarda ve herkese 80 olanlarda plan önerilmez", () => {
    const plain = (m: string | null) => expect(m).not.toMatch(/plan|paket|yükselt/i);
    plain(toolSizeMessage(file(60), 80, { fixedMB: 50 }, "tr"));
    plain(toolSizeMessage(file(90), 80, { paidCapMB: 80 }, "tr"));
  });

  it("metinden PDF: sınır sayfa cinsinden yazılır, soru-cevapla aynı", () => {
    expect(pageLimitLabel(TXT_TO_PDF_APPROX_PAGES, true, "tr")).toBe("yaklaşık 3.000 sayfaya kadar ücretsiz");
    expect(pageLimitLabel(TXT_TO_PDF_APPROX_PAGES, false, "tr")).toBe("yaklaşık 3.000 sayfaya kadar");
    const rule = { fixedMB: TXT_TO_PDF_MAX_MB, approxPages: TXT_TO_PDF_APPROX_PAGES };
    expect(toolSizeMessage(file(10), 80, rule, "tr")).toBeNull();
    expect(toolSizeMessage(file(12), 500, rule, "tr")).toContain("En fazla 10 MB (yaklaşık 3.000 sayfa)");
    expect(read("frontend/src/seo/seoToolData.mjs")).toContain(`Dosya başına ${TXT_TO_PDF_MAX_MB} MB; bu yaklaşık 3.000 sayfaya`);
  });

  it("sunucu sınırlı araçların sayıları sunucuyla aynı", () => {
    expect(read("api/src/modules/signature/signature.service.ts")).toContain(
      `EN_BUYUK_BELGE = ${SIGNATURE_REQUEST_MAX_MB} * 1024 * 1024`,
    );
    expect(read("backend/app/api/tool_routes_extra.py")).toContain(`decision = {"fileSizeLimitMB": ${EDITOR_SERVER_MAX_MB}}`);
  });
});
