// @vitest-environment node
/**
 * Yayındaki TÜM video sahneleri gerçekten yüklenir, baştan sona çizilir ve sesi üretilir.
 * Metin denetimleri (reelScenes.test.ts) tanımsız bir akoru ya da silinmiş bir öğeyi göremez;
 * burada böyle bir hata, video üretilmeden önce testi düşürür.
 */
import { describe, expect, it } from "vitest";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — jsdom'un tip paketi kurulu değil
import { JSDOM, VirtualConsole } from "jsdom";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { BEKLEYEN_SAHNELER, OUTRO_SECONDS, SCENES } from "../../scripts/tool-reels/scenes/index.mjs";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { composeScene } from "../../scripts/tool-reels/scenes/compose.mjs";
// @ts-expect-error — tip tanımı olmayan üretim betiği
import { seslendir } from "../../scripts/tool-reels/scenes/sounds.mjs";

type Meta = { sure: number; kontrol: number[] };

/** jsdom'da olmayan, yalnız çizimde kullanılan tarayıcı yetenekleri. */
function eksikleriTamamla(window: any) {
  const svg = window.SVGElement.prototype;
  svg.getTotalLength = () => 1000;
  svg.getPointAtLength = (s: number) => ({ x: s, y: s / 2 });
  // tuval: her çizim çağrısı sessizce kabul edilir, ölçü ve piksel isteyenlere makul bir karşılık verilir
  const tuval: any = new Proxy({} as Record<string | symbol, unknown>, {
    get: (hedef, ad) => {
      if (ad in hedef) return hedef[ad];
      if (ad === "measureText") return (t: string) => ({ width: String(t).length * 20 });
      if (ad === "getImageData" || ad === "createImageData") {
        return (...a: number[]) => ({ data: new Uint8ClampedArray(4 * Math.abs(a[a.length - 2] * a[a.length - 1]) || 4) });
      }
      return () => tuval;
    },
  });
  tuval.addColorStop = () => {};
  window.HTMLCanvasElement.prototype.getContext = () => tuval;
  window.document.fonts = { ready: Promise.resolve(), check: () => true };
  window.ARAC_SAYISI = 100;
  window.BAGLANTI = "Bağlantı profilde";
}

function sahneyiAc(id: string) {
  const hatalar: string[] = [];
  const konsol = new VirtualConsole();
  konsol.on("jsdomError", (e: { message: string; detail?: unknown }) => hatalar.push(`${e.message} ${e.detail ?? ""}`));
  const dom = new JSDOM(composeScene(id), { runScripts: "dangerously", virtualConsole: konsol, beforeParse: eksikleriTamamla });
  return { window: dom.window, hatalar };
}

const ids = [...Object.keys(SCENES as object), ...(BEKLEYEN_SAHNELER as string[])];
const yayinda = Object.keys(SCENES as object);

describe("tüm video sahneleri çalışır", () => {
  it.each(ids)("%s: yüklenir ve baştan sona çizilir", (id) => {
    const { window, hatalar } = sahneyiAc(id);
    expect(hatalar).toEqual([]);
    const meta = window.META as Meta;
    expect(meta.sure).toBeGreaterThan(OUTRO_SECONDS as number);
    expect(meta.sure).toBeLessThan(60);
    for (let t = 0; t < meta.sure; t += 0.5) window.render(t);
    for (const t of meta.kontrol) window.render(t);
    expect(hatalar).toEqual([]);
    window.close();
  }, 30_000);

  it.each(yayinda)("%s: sesi eksiksiz üretilir", (id) => {
    const { window } = sahneyiAc(id);
    const meta = window.META as Meta;
    const [sol, sag] = seslendir(id, meta) as [Float32Array, Float32Array];
    window.close();
    for (const kanal of [sol, sag]) {
      let tepe = 0;
      let bozuk = 0;
      for (const v of kanal) {
        if (!Number.isFinite(v)) bozuk++;
        else if (Math.abs(v) > tepe) tepe = Math.abs(v);
      }
      expect(bozuk).toBe(0);
      expect(tepe).toBeGreaterThan(0.05);
    }
  }, 30_000);
});
