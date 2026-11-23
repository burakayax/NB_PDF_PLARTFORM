/**
 * BAŞVURU FOTOĞRAFI — tarayıcıda çizim ve kodlama (tamamen cihazda).
 * Ölçekleme pica (mks2013) ile yapılır; kırpma kaynağın kendi çözünürlüğünde.
 */
import { decodeImage } from "../imageCompress";
import { analyzeBackground, type BgStats, type CropRect, type EncodeFn } from "./engine";

export type Rot = 0 | 90 | 180 | 270;

export type SourceImage = {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  /** Özgün dosyanın piksel ölçüsü (uyarılar için). */
  originalW: number;
  originalH: number;
};

/** Çok büyük fotoğrafları bellek için bu uzun kenara indirir (çıktı bundan çok küçüktür). */
const MAX_LONG_SIDE = 4096;

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function releaseCanvas(c: HTMLCanvasElement | null | undefined): void {
  if (c) {
    c.width = 0;
    c.height = 0;
  }
}

/** Dosyayı çöz (EXIF yönüyle), gerekirse döndür; kullanıcıya gösterilecek kaynak tuval. */
export async function loadSource(file: File, rot: Rot): Promise<SourceImage> {
  const dec = await decodeImage(file);
  try {
    const q = rot === 90 || rot === 270;
    const baseW = q ? dec.height : dec.width;
    const baseH = q ? dec.width : dec.height;
    const k = Math.min(1, MAX_LONG_SIDE / Math.max(baseW, baseH));
    const w = Math.max(1, Math.round(baseW * k));
    const h = Math.max(1, Math.round(baseH * k));
    const canvas = makeCanvas(w, h);
    const g = canvas.getContext("2d");
    if (!g) throw new Error("canvas 2d yok");
    g.imageSmoothingQuality = "high";
    g.translate(w / 2, h / 2);
    g.rotate((rot * Math.PI) / 180);
    const dw = (q ? h : w);
    const dh = (q ? w : h);
    g.drawImage(dec.source, -dw / 2, -dh / 2, dw, dh);
    return { canvas, w, h, originalW: baseW, originalH: baseH };
  } finally {
    dec.release();
  }
}

type PicaInstance = {
  resize: (from: HTMLCanvasElement, to: HTMLCanvasElement, options?: { filter?: string }) => Promise<HTMLCanvasElement>;
};
let picaPromise: Promise<PicaInstance> | null = null;
async function getPica(): Promise<PicaInstance> {
  if (!picaPromise) {
    picaPromise = import("pica").then((m) => {
      const factory = (m.default ?? m) as unknown as (o?: unknown) => PicaInstance;
      return factory();
    });
  }
  return picaPromise;
}

/**
 * Kırpma bölgesini kaynaktan alıp (dışarı taşan kısım zemin rengiyle dolar)
 * istenen ölçüye pica ile küçültür/büyütür. Dönen tuval çağıranındır.
 */
export async function renderRegion(src: SourceImage, rect: CropRect, outW: number, outH: number, bg: string): Promise<HTMLCanvasElement> {
  // Bölgeyi kaynağın kendi çözünürlüğünde hazırla (en fazla 2 kat çıktı ölçüsü kadar —
  // aşırı büyük ara tuval açmamak için; pica yine de Lanczos ile indirir).
  const regionW = Math.max(1, Math.round(rect.w));
  const regionH = Math.max(1, Math.round(rect.h));
  const region = makeCanvas(regionW, regionH);
  const rg = region.getContext("2d");
  if (!rg) throw new Error("canvas 2d yok");
  rg.fillStyle = bg;
  rg.fillRect(0, 0, regionW, regionH);
  const sx = Math.max(0, rect.x);
  const sy = Math.max(0, rect.y);
  const ex = Math.min(src.w, rect.x + rect.w);
  const ey = Math.min(src.h, rect.y + rect.h);
  if (ex > sx && ey > sy) {
    rg.drawImage(src.canvas, sx, sy, ex - sx, ey - sy, sx - rect.x, sy - rect.y, ex - sx, ey - sy);
  }
  const out = makeCanvas(outW, outH);
  if (regionW === outW && regionH === outH) {
    out.getContext("2d")!.drawImage(region, 0, 0);
  } else {
    const pica = await getPica();
    await pica.resize(region, out, { filter: "mks2013" });
  }
  releaseCanvas(region);
  return out;
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b && b.type === "image/jpeg" ? resolve(b) : reject(new Error("jpeg encode failed"))),
      "image/jpeg",
      Math.max(0.05, Math.min(1, quality)),
    );
  });
}

/**
 * `fitToBytes` için kodlayıcı: her ölçü bir kez çizilir (önbellek), kalite
 * denemeleri aynı tuvali yeniden kodlar. `dispose()` ile tuvaller bırakılır.
 */
export function makeEncoder(src: SourceImage, rect: CropRect, bg: string) {
  const cache = new Map<string, HTMLCanvasElement>();
  const encode: EncodeFn = async (w, h, q) => {
    const key = `${w}x${h}`;
    let c = cache.get(key);
    if (!c) {
      c = await renderRegion(src, rect, w, h, bg);
      cache.set(key, c);
    }
    return canvasToJpeg(c, q);
  };
  return {
    encode,
    canvasFor: async (w: number, h: number) => {
      const key = `${w}x${h}`;
      let c = cache.get(key);
      if (!c) {
        c = await renderRegion(src, rect, w, h, bg);
        cache.set(key, c);
      }
      return c;
    },
    dispose: () => {
      cache.forEach((c) => releaseCanvas(c));
      cache.clear();
    },
  };
}

/** Çıktı tuvalinin kenar şeritlerinden zemin istatistiği. */
export function measureBackground(canvas: HTMLCanvasElement): BgStats | null {
  try {
    const maxSide = 160;
    const k = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
    const w = Math.max(8, Math.round(canvas.width * k));
    const h = Math.max(8, Math.round(canvas.height * k));
    const small = makeCanvas(w, h);
    const g = small.getContext("2d");
    if (!g) return null;
    g.drawImage(canvas, 0, 0, w, h);
    const data = g.getImageData(0, 0, w, h).data;
    const stats = analyzeBackground(data, w, h);
    releaseCanvas(small);
    return stats;
  } catch {
    return null;
  }
}
