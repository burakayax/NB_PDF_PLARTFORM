import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { BANNED_PHRASES, BEKLEYEN_SAHNELER, LINK_LINES, PRIVACY_CLAIMS, SCENES, processingMismatch } from "../../scripts/tool-reels/scenes/index.mjs";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { composeScene } from "../../scripts/tool-reels/scenes/compose.mjs";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { PARCALAR } from "../../scripts/tool-reels/scenes/muzik.mjs";
// @ts-expect-error — tip tanımı olmayan içerik modülü
import { TOOL_PROCESSING } from "../content/toolProcessing.mjs";

const root = resolve(__dirname, "../..");
const scenesDir = resolve(root, "scripts/tool-reels/scenes");
const scenes = SCENES as Record<string, { processing: string }>;
const ids = Object.keys(scenes);
const source = (id: string) => readFileSync(resolve(scenesDir, `${id}.html`), "utf8");
/** Ortak altyapıyla (kit) yazılan sahneler. */
const kitIds = ids.filter((id) => source(id).includes("KIT.kur("));

/** Kapanıştaki vitrinin yerleşim adı. */
const showcaseForm = (id: string) => source(id).match(/vitrin:\s*\{\s*"?bicim"?:\s*"([a-z]+)"/)?.[1];

describe("araç tanıtım videosu sahneleri", () => {
  it("API'deki sahne listesi ile aynıdır", () => {
    const api = readFileSync(resolve(root, "../api/src/modules/social/tool-reel-scenes.ts"), "utf8");
    const list = api.match(/REEL_SCENE_TOOL_IDS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "";
    expect([...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort()).toEqual([...ids].sort());
  });

  it("her sahne dosyası ya yayındadır ya da beklemededir", () => {
    const files = readdirSync(scenesDir).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
    expect(files.sort()).toEqual([...ids, ...(BEKLEYEN_SAHNELER as string[])].sort());
  });

  it("gizlilik anlatımı aracın gerçek çalışma biçimiyle uyuşur", () => {
    for (const id of ids) expect(processingMismatch(id, TOOL_PROCESSING)).toBeNull();
  });

  it("koşullu cihaz aracında koşulsuz söz reddedilir", () => {
    expect(processingMismatch("udf-to-pdf", [{ id: "udf-to-pdf", where: "device", noteTr: "büyük dosyada sunucu" }])).toContain("koşullu");
    expect(processingMismatch("udf-to-pdf", [{ id: "udf-to-pdf", where: "server", noteTr: "" }])).toContain("server");
  });

  it("söz vermeyen sahnelerde dosyanın yeri hakkında cümle yoktur", () => {
    for (const id of ids.filter((x) => scenes[x].processing === "none")) {
      for (const claim of PRIVACY_CLAIMS as RegExp[]) expect(source(id), id).not.toMatch(claim);
    }
  });

  it("her aracın kapanış yerleşimi kendine özgüdür", () => {
    const forms = kitIds.map(showcaseForm);
    expect(forms.every(Boolean)).toBe(true);
    expect(new Set(forms).size).toBe(forms.length);
  });

  it("kapanışta yalnız sitede gerçekten olan araç adları geçer", () => {
    const names = new Set((TOOL_PROCESSING as { id: string; nameTr: string }[]).map((t) => t.nameTr));
    for (const id of kitIds) {
      const list = source(id).match(/"?araclar"?:\s*\[([^\]]*)\]/)?.[1] ?? "";
      const used = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      expect(used.length, id).toBeGreaterThanOrEqual(10);
      expect(used.filter((n) => !names.has(n)), id).toEqual([]);
    }
  });

  /** Elle yazılmış (ORTAK) sahneler: kapanışta gerçek araç adları, her birinin kendi biçimi. */
  const elIds = ids.filter((id) => source(id).includes("/*ORTAK*/"));

  it("elle yazılan sahnelerin her birinin kendi biçim imzası vardır ve hiçbiri tekrarlanmaz", () => {
    const bicim = elIds.map((id) => source(id).match(/BICIM:\s*([a-z-]+)/)?.[1]);
    expect(bicim.every(Boolean)).toBe(true);
    expect(new Set(bicim).size).toBe(bicim.length);
  });

  it("elle yazılan sahnelerin kapanış listesindeki araç adları sitede gerçekten vardır", () => {
    const names = new Set((TOOL_PROCESSING as { id: string; nameTr: string }[]).map((t) => t.nameTr));
    for (const id of elIds) {
      const list = source(id).match(/VITRIN_ADLARI\s*=\s*\[([^\]]*)\]/)?.[1];
      if (!list) continue;
      const used = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      expect(used.filter((n) => !names.has(n)), id).toEqual([]);
    }
  });

  it("foto araçlarının müzikleri birbirinden ayrıdır (tempo + ton)", () => {
    const foto = ["resim-donusturucu", "fotograflari-birlestirme", "resimden-yaziya-cevir", "exif-silme", "gorsel-boyutlandir", "basvuru-fotografi-hazirla", "qr-kod-olusturma", "resim-buyutme", "fotograf-kirpma", "fotograf-dondurme", "online-fotograf-duzenleme", "resme-yazi-ekleme", "resme-cerceve-ekleme", "resme-filigran-ekleme", "fotograf-bulaniklastirma", "fotograf-kolaji-yapma", "youtube-kucuk-resim-yapma", "exif-goruntuleyici", "fotografi-yuvarlak-yapma", "fotograftan-gif-yapma", "instagram-fotograf-bolme", "toplu-resim-boyutlandirma", "raw-jpg-cevirme", "fotograf-baski-boyutu", "vesikalik-fotograf-baski-sayfasi", "seffaf-imza-yapma", "toplu-dosya-adi-degistirme", "fotografa-telif-hakki-ekleme", "resimden-renk-bulma", "kontak-sayfasi", "resim-dpi-degistirme", "resim-baski-kalitesi-kontrol", "kupa-baski-hazirlama", "magnet-baski-sayfasi", "tasma-payi-verme", "belge-fotografi-duzeltme", "urun-fotografi-hazirlama"];
    const p = PARCALAR as Record<string, [number, number, string[], string, number]>;
    const keys = foto.map((id) => `${p[id][0]}/${p[id][1]}`);
    expect(new Set(keys).size).toBe(foto.length);
    expect(new Set(foto.map((id) => p[id][4])).size).toBe(foto.length);
  });

  it.each(ids)("%s: yer tutucular, müzik, kapanış vitrini var ve yasak söz yok", (id) => {
    const raw = source(id);
    // Birleştirilmiş sahne: ortak altyapı yerine konmuş hali (yazı tipleri hariç).
    const html = composeScene(id) as string;
    expect(raw).toContain("/*FONTLAR*/");
    for (const part of ["window.META", "window.render", "window.ARAC_SAYISI", "window.BAGLANTI"]) {
      expect(html).toContain(part);
    }
    expect(html).not.toContain("__EMBLEM__");
    // Yasak sözler yalnız sahnenin kendi metninde aranır (CSS'teki "100%" yanlış alarm vermesin).
    for (const banned of BANNED_PHRASES as RegExp[]) expect(raw).not.toMatch(banned);
    const handMade = readFileSync(resolve(scenesDir, "sounds.mjs"), "utf8").includes(`"${id}"(sure)`);
    expect(handMade || id in (PARCALAR as object)).toBe(true);
    expect(existsSync(resolve(root, `public/reel-covers/${id}.jpg`))).toBe(true);
  });

  it("üç platform için ayrı yönlendirme satırı vardır", () => {
    expect(new Set(Object.values(LINK_LINES as Record<string, string>)).size).toBe(3);
  });
});
