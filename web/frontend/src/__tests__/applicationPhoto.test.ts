import { describe, expect, it } from "vitest";
import { RULES, GROUP_LABEL, ruleById, mmToPx, type AppPhotoRule } from "../lib/applicationPhoto/rules";
import {
  analyzeBackground,
  buildSpec,
  computeCropRect,
  fitToBytes,
  insideRatio,
  overallStatus,
  runChecks,
  type EncodeFn,
} from "../lib/applicationPhoto/engine";

/** Sahte kodlayıcı: boyut ≈ piksel sayısı × kaliteye bağlı katsayı. Gerçek JPEG'e benzer eğri. */
const fakeEncode: EncodeFn = async (w, h, q) => {
  const bytes = Math.round(w * h * (0.04 + 0.5 * q * q));
  return new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
};

describe("kurallar — veri bütünlüğü", () => {
  it("her kuralın tr/en metni ve benzersiz kimliği var", () => {
    const ids = new Set<string>();
    for (const r of RULES) {
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(r.tr.name.length).toBeGreaterThan(3);
      expect(r.en.name.length).toBeGreaterThan(3);
      expect(r.tr.tips.length).toBeGreaterThan(0);
      expect(r.en.tips.length).toBe(r.tr.tips.length);
      expect(GROUP_LABEL[r.group]).toBeTruthy();
    }
  });

  it("resmî kuralların kaynağı (URL + kontrol tarihi) var; kaynak yoksa 'resmî' denemez", () => {
    for (const r of RULES.filter((x) => x.trust === "official")) {
      expect(r.source, r.id).toBeTruthy();
      expect(r.source!.url).toMatch(/^https:\/\//);
      expect(r.source!.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("'ekranda yazan sınır' kuralları kendi rakamını UYDURMAZ (px/KB yok)", () => {
    for (const r of RULES.filter((x) => x.trust === "screen")) {
      expect(r.px, r.id).toBeUndefined();
      expect(r.kb, r.id).toBeUndefined();
      expect(r.userLimits, r.id).toBe(true);
    }
  });

  it("alt sınırlar üst sınırlardan büyük değil; kesin ölçü aralığın içinde", () => {
    for (const r of RULES) {
      if (r.kb?.min != null && r.kb?.max != null) expect(r.kb.min).toBeLessThanOrEqual(r.kb.max);
      if (r.px && r.pxMin) {
        expect(r.px.w).toBeGreaterThanOrEqual(r.pxMin.w);
        expect(r.px.h).toBeGreaterThanOrEqual(r.pxMin.h);
      }
      if (r.px && r.pxMax) {
        expect(r.px.w).toBeLessThanOrEqual(r.pxMax.w);
        expect(r.px.h).toBeLessThanOrEqual(r.pxMax.h);
      }
      if (r.px && !r.userLimits) expect(Math.abs(r.px.w / r.px.h - r.aspect)).toBeLessThan(0.01);
    }
  });

  it("doğrulanmış resmî rakamlar kaynaktaki değerlerle aynı", () => {
    expect(ruleById("us-visa")!.px).toEqual({ w: 600, h: 600 });
    expect(ruleById("us-visa")!.kb!.max).toBe(240);
    expect(ruleById("uk-passport")!.pxMin).toEqual({ w: 600, h: 750 });
    expect(ruleById("uk-passport")!.kb).toEqual({ min: 50, max: 10000 });
    expect(ruleById("in-evisa")!.kb).toEqual({ min: 10, max: 1000 });
    expect(ruleById("in-evisa")!.mustBeSquare).toBe(true);
    expect(ruleById("ca-pr-card")!.pxMin).toEqual({ w: 715, h: 1000 });
    expect(ruleById("ca-pr-card")!.pxMax).toEqual({ w: 2000, h: 2800 });
    expect(ruleById("linkedin-cover")!.px).toEqual({ w: 1584, h: 396 });
  });

  it("mm → piksel 300 DPI", () => {
    expect(mmToPx(50)).toBe(591);
    expect(mmToPx(60)).toBe(709);
    expect(mmToPx(35)).toBe(413);
    expect(mmToPx(45)).toBe(531);
  });
});

describe("buildSpec", () => {
  it("resmî kesin ölçü: ölçü sabit, KB kuraldan", () => {
    const s = buildSpec(ruleById("us-visa")!);
    expect([s.outW, s.outH]).toEqual([600, 600]);
    expect(s.maxBytes).toBe(240_000);
    expect([s.floorW, s.floorH]).toEqual([600, 600]); // küçültme yasak
  });

  it("UK: 800×1000 üretir, 600×750'ye kadar küçülebilir, 50 KB alt sınır", () => {
    const s = buildSpec(ruleById("uk-passport")!);
    expect([s.outW, s.outH]).toEqual([800, 1000]);
    expect([s.floorW, s.floorH]).toEqual([600, 750]);
    expect(s.minBytes).toBe(50 * 1024);
  });

  it("ekran modu: kullanıcının KB ve piksel sınırı uygulanır", () => {
    const s = buildSpec(ruleById("osym")!, { aspect: 3 / 4, kbMax: 100, wPx: 300, hPx: 400 });
    expect([s.outW, s.outH]).toEqual([300, 400]);
    expect(s.maxBytes).toBe(100_000);
    expect([s.floorW, s.floorH]).toEqual([300, 400]); // ölçüyü kullanıcı verdiyse küçültme yok
  });

  it("ekran modu: piksel girilmezse kısa kenar 600, KB sınırı varsa küçülebilir", () => {
    const s = buildSpec(ruleById("custom")!, { aspect: 3 / 4, kbMax: 20 });
    expect([s.outW, s.outH]).toEqual([600, 800]);
    expect(s.floorW).toBeLessThan(600);
  });

  it("standart (mm) ön ayarda kullanıcı KB sınırı girerse küçülebilir; girmezse hayır", () => {
    const a = buildSpec(ruleById("tr-biyometrik")!);
    expect(a.maxBytes).toBeNull();
    expect(a.floorW).toBe(a.outW);
    const b = buildSpec(ruleById("tr-biyometrik")!, { aspect: 50 / 60, kbMax: 100 });
    expect(b.maxBytes).toBe(100_000);
    expect(b.floorW).toBeLessThan(b.outW);
  });
});

describe("computeCropRect", () => {
  const src = { w: 4000, h: 3000 };
  it("zoom=1: oranı yakalayan en büyük bölge, kaynağın içinde", () => {
    const r = computeCropRect(src, 3 / 4, 1, 2000, 1500);
    expect(r.h).toBeCloseTo(3000, 5);
    expect(r.w / r.h).toBeCloseTo(0.75, 5);
    expect(insideRatio(src, r)).toBeCloseTo(1, 5);
  });
  it("yakınlaştırma bölgeyi küçültür", () => {
    const a = computeCropRect(src, 1, 1, 2000, 1500);
    const b = computeCropRect(src, 1, 2, 2000, 1500);
    expect(b.w).toBeCloseTo(a.w / 2, 5);
  });
  it("uzaklaştırma kaynağın dışına taşar ve içerideki oranı düşürür", () => {
    const r = computeCropRect(src, 1, 0.6, 2000, 1500);
    expect(insideRatio(src, r)).toBeLessThan(1);
  });
  it("merkez en az %25 içeride kalacak biçimde sınırlanır", () => {
    const r = computeCropRect(src, 1, 1, -99999, -99999);
    expect(insideRatio(src, r)).toBeGreaterThan(0.05);
  });
});

describe("fitToBytes", () => {
  it("KB sınırı yoksa tek kodlama, yüksek kalite", async () => {
    const s = buildSpec(ruleById("tr-biyometrik")!);
    const r = await fitToBytes(s, fakeEncode);
    expect(r.metMax).toBe(true);
    expect(r.shrunk).toBe(false);
    expect(r.quality).toBeCloseTo(0.92, 2);
  });

  it("240 KB sınırı: 600×600'de kaliteyi düşürerek sığar, ölçü korunur", async () => {
    const s = buildSpec(ruleById("us-visa")!);
    const r = await fitToBytes(s, fakeEncode);
    expect(r.blob.size).toBeLessThanOrEqual(240_000);
    expect([r.w, r.h]).toEqual([600, 600]);
    expect(r.metMax).toBe(true);
  });

  it("sığmayacak kadar sıkı sınır: ölçü sabitse dürüstçe başarısız döner", async () => {
    const s = buildSpec(ruleById("us-visa")!);
    const tight = { ...s, maxBytes: 5_000 };
    const r = await fitToBytes(tight, fakeEncode);
    expect(r.metMax).toBe(false);
    expect(r.hitFloor).toBe(true);
    expect([r.w, r.h]).toEqual([600, 600]);
  });

  it("ekran modu 20 KB: ölçüyü kademeli küçültüp sığdırır, oranı bozmaz", async () => {
    const s = buildSpec(ruleById("custom")!, { aspect: 3 / 4, kbMax: 20 });
    const r = await fitToBytes(s, fakeEncode);
    expect(r.metMax).toBe(true);
    expect(r.shrunk).toBe(true);
    expect(Math.abs(r.w / r.h - 0.75)).toBeLessThan(0.02);
    expect(r.blob.size).toBeLessThanOrEqual(20_000);
  });

  it("alt sınır (UK 50 KB): küçük dosya kaliteyi yükselterek alt sınıra çekilir", async () => {
    const s = buildSpec(ruleById("uk-passport")!);
    const small: EncodeFn = async (w, h, q) => new Blob([new Uint8Array(Math.round(w * h * 0.05 * (0.5 + q)))], { type: "image/jpeg" });
    const r = await fitToBytes(s, small);
    // sahte kodlayıcıda 800×1000 zaten > 50 KB; alt sınır sağlanmalı
    expect(r.metMin).toBe(true);
  });
});

describe("runChecks", () => {
  const make = (id: string, over: Partial<Parameters<typeof runChecks>[0]["result"]> = {}, extra: Partial<Parameters<typeof runChecks>[0]> = {}) => {
    const rule = ruleById(id) as AppPhotoRule;
    const spec = buildSpec(rule);
    return runChecks({
      rule,
      spec,
      result: { bytes: 100_000, w: spec.outW, h: spec.outH, mime: "image/jpeg", shrunk: false, metMax: true, metMin: true, ...over },
      sourceCropW: spec.outW * 2,
      insideRatio: 1,
      bg: { lum: 240, spread: 8 },
      lang: "tr",
      ...extra,
    });
  };

  it("her şey kurala uyuyorsa durum 'ok'", () => {
    expect(overallStatus(make("us-visa"))).toBe("ok");
  });
  it("yanlış ölçü 'fail'", () => {
    expect(overallStatus(make("us-visa", { w: 500, h: 500 }))).toBe("fail");
  });
  it("KB sınırı tutmadıysa 'fail' ve bunu söyler", () => {
    const c = make("us-visa", { bytes: 300_000, metMax: false });
    expect(overallStatus(c)).toBe("fail");
    expect(c.find((x) => x.id === "bytes")!.status).toBe("fail");
  });
  it("UK'de izin verilen aralıktaki küçük ölçü 'ok'", () => {
    const c = make("uk-passport", { w: 600, h: 750, shrunk: true });
    expect(c.find((x) => x.id === "size")!.status).toBe("ok");
  });
  it("koyu zemin açık zemin isteyen kuralda uyarı verir (tahmini)", () => {
    const c = make("uk-passport", {}, { bg: { lum: 60, spread: 10 } });
    expect(c.find((x) => x.id === "bg")!.status).toBe("warn");
  });
  it("zemin şartı olmayan kuralda zemin kontrolü yok", () => {
    const c = make("us-visa");
    expect(c.find((x) => x.id === "bg")).toBeUndefined();
  });
  it("küçük kaynak ve taşan kırpma uyarı üretir", () => {
    const c = make("us-visa", {}, { sourceCropW: 200, insideRatio: 0.7 });
    expect(c.find((x) => x.id === "source")!.status).toBe("warn");
    expect(c.find((x) => x.id === "padding")!.status).toBe("warn");
  });
  it("İngilizce metin", () => {
    const c = make("us-visa", {}, { lang: "en" });
    expect(c.find((x) => x.id === "format")!.label).toBe("File format");
  });
});


describe("buildSpec — kullanıcı girişi", () => {
  it("genişlik ve yükseklik ikisi de yazılınca şekil onlardan gelir (esneme olmaz)", () => {
    const sp = buildSpec(ruleById("vize-portali")!, { wPx: 300, hPx: 400, aspect: 35 / 45 });
    expect(sp.aspect).toBeCloseTo(300 / 400, 5);
    expect(sp.outW).toBe(300);
    expect(sp.outH).toBe(400);
  });
  it("yaygın ölçü kuralında kullanıcının KB sınırı kuralın varsayılanından önceliklidir", () => {
    const sp = buildSpec(ruleById("us-visa")!, { aspect: 1, kbMax: 100 });
    expect(sp.maxBytes).toBe(100_000);
  });
  it("resmî kuralda kullanıcı KB'ı kuralın sınırını değiştirmez", () => {
    const sp = buildSpec(ruleById("uk-passport")!, { aspect: 0.8, kbMax: 10 });
    expect(sp.maxBytes).toBe(10_000_000);
  });
});

describe("analyzeBackground — omuz ve saç zemini bozmaz", () => {
  it("beyaz zemin + omuzlar alt-yan kenara değiyor → yine beyaz ve düz", () => {
    const w = 100, h = 120, d = new Uint8ClampedArray(w * h * 4).fill(255);
    // alt %30: koyu giysi, yan kenarlara kadar
    for (let y = Math.round(h * 0.7); y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d[i] = 40; d[i + 1] = 60; d[i + 2] = 55; }
    const s = analyzeBackground(d, w, h);
    expect(s.lum).toBeGreaterThan(240);
    expect(s.spread).toBeLessThan(10);
  });
  it("üst kenarda dar bir saç teli (%5) sonucu bozmaz", () => {
    const w = 100, h = 120, d = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let x = 40; x < 45; x++) for (let y = 0; y < 3; y++) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 30; }
    const s = analyzeBackground(d, w, h);
    expect(s.lum).toBeGreaterThan(240);
    expect(s.spread).toBeLessThan(10);
  });
  it("gerçekten koyu zemin hâlâ koyu çıkar", () => {
    const w = 100, h = 120, d = new Uint8ClampedArray(w * h * 4).fill(40);
    expect(analyzeBackground(d, w, h).lum).toBeLessThan(60);
  });
  it("desenli (satranç) zemin dağınık çıkar", () => {
    const w = 100, h = 120, d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (x + y) % 2 ? 250 : 90; const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    expect(analyzeBackground(d, w, h).spread).toBeGreaterThan(40);
  });
});

describe("analyzeBackground", () => {
  const solid = (v: number, w = 40, h = 40) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < d.length; i += 4) { d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255; }
    return d;
  };
  it("beyaz zemin: yüksek parlaklık, düşük dağılım", () => {
    const s = analyzeBackground(solid(250), 40, 40);
    expect(s.lum).toBeGreaterThan(245);
    expect(s.spread).toBeLessThan(1);
  });
  it("koyu zemin düşük parlaklık", () => {
    expect(analyzeBackground(solid(30), 40, 40).lum).toBeLessThan(40);
  });
});
