/**
 * "UZANTI DEĞİŞTİR" ÇEKİRDEĞİ — bir görseli JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ya da ICO'ya çevirir.
 * Hepsi cihazda: JPG/PNG/WebP tarayıcının kendi kodlayıcısıyla; AVIF küçük bir WASM kodlayıcıyla
 * (yalnız AVIF seçilince yüklenir); GIF, BMP, TIFF ve ICO burada elle yazılır (standart, açılabilir dosya).
 * Hiçbir biçim sessizce başka bir biçime düşmez.
 */
import { decodeAny, encodeCanvas } from "./imageEdit";
import { lzw } from "./gifEncoder";

export type ConvertTargetId = "jpg" | "png" | "webp" | "avif" | "gif" | "bmp" | "tiff" | "ico";

export const CONVERT_TARGETS: { id: ConvertTargetId; ext: string; mime: string; label: string }[] = [
  { id: "jpg", ext: "jpg", mime: "image/jpeg", label: "JPG" },
  { id: "png", ext: "png", mime: "image/png", label: "PNG" },
  { id: "webp", ext: "webp", mime: "image/webp", label: "WebP" },
  { id: "avif", ext: "avif", mime: "image/avif", label: "AVIF" },
  { id: "gif", ext: "gif", mime: "image/gif", label: "GIF" },
  { id: "bmp", ext: "bmp", mime: "image/bmp", label: "BMP" },
  { id: "tiff", ext: "tiff", mime: "image/tiff", label: "TIFF" },
  { id: "ico", ext: "ico", mime: "image/x-icon", label: "ICO" },
];

/** Dosya adından/MIME'dan kaynağın hangi hedef türü olduğunu bulur (aynı türe çevirmeyi önlemek için). */
export function sourceTargetId(file: { name: string; type: string }): ConvertTargetId | null {
  const t = (file.type || "").toLowerCase();
  const e = (/\.([^.]+)$/.exec(file.name || "")?.[1] ?? "").toLowerCase();
  if (t === "image/jpeg" || e === "jpg" || e === "jpeg") return "jpg";
  if (t === "image/png" || e === "png") return "png";
  if (t === "image/webp" || e === "webp") return "webp";
  if (t === "image/avif" || e === "avif") return "avif";
  if (t === "image/gif" || e === "gif") return "gif";
  if (t === "image/bmp" || e === "bmp") return "bmp";
  if (t === "image/tiff" || e === "tif" || e === "tiff") return "tiff";
  if (t === "image/x-icon" || t === "image/vnd.microsoft.icon" || e === "ico") return "ico";
  return null;
}

function canvasFrom(source: CanvasImageSource, w: number, h: number, bg: string | null): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas 2d yok");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c;
}

function hasAlpha(d: Uint8ClampedArray): boolean {
  for (let i = 3; i < d.length; i += 4) if (d[i]! < 255) return true;
  return false;
}

// ───────────────────────── BMP (24 bit) ─────────────────────────
export function encodeBmp(img: ImageData): Uint8Array {
  const { width: w, height: h, data } = img;
  const rowBytes = Math.ceil((w * 3) / 4) * 4;
  const size = 54 + rowBytes * h;
  const out = new Uint8Array(size);
  const v = new DataView(out.buffer);
  out[0] = 0x42; out[1] = 0x4d;
  v.setUint32(2, size, true);
  v.setUint32(10, 54, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, w, true);
  v.setInt32(22, h, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 24, true);
  v.setUint32(34, rowBytes * h, true);
  v.setInt32(38, 2835, true);
  v.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) {
    let o = 54 + (h - 1 - y) * rowBytes;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4) {
      out[o++] = data[i + 2]!;
      out[o++] = data[i + 1]!;
      out[o++] = data[i]!;
    }
  }
  return out;
}

// ───────────────────────── TIFF (sıkıştırmasız) ─────────────────────────
export function encodeTiff(img: ImageData): Uint8Array {
  const { width: w, height: h, data } = img;
  const alpha = hasAlpha(data);
  const spp = alpha ? 4 : 3;
  const pixels = w * h * spp;
  const entries = alpha ? 13 : 12;
  const ifdSize = 2 + entries * 12 + 4;
  const extraStart = 8 + ifdSize;
  const bitsOff = extraStart; // spp * 2 bayt
  const xresOff = bitsOff + spp * 2 + (spp * 2) % 2;
  const dataOff = xresOff + 16;
  const out = new Uint8Array(dataOff + pixels);
  const v = new DataView(out.buffer);
  out[0] = 0x49; out[1] = 0x49;
  v.setUint16(2, 42, true);
  v.setUint32(4, 8, true);
  let p = 8;
  v.setUint16(p, entries, true); p += 2;
  const entry = (tag: number, type: number, count: number, value: number) => {
    v.setUint16(p, tag, true);
    v.setUint16(p + 2, type, true);
    v.setUint32(p + 4, count, true);
    if (type === 3 && count === 1) v.setUint16(p + 8, value, true);
    else v.setUint32(p + 8, value, true);
    p += 12;
  };
  entry(256, 4, 1, w);
  entry(257, 4, 1, h);
  entry(258, 3, spp, bitsOff);
  entry(259, 3, 1, 1);
  entry(262, 3, 1, 2);
  entry(273, 4, 1, dataOff);
  entry(277, 3, 1, spp);
  entry(278, 4, 1, h);
  entry(279, 4, 1, pixels);
  entry(282, 5, 1, xresOff);
  entry(283, 5, 1, xresOff + 8);
  entry(284, 3, 1, 1);
  if (alpha) entry(338, 3, 1, 2);
  v.setUint32(p, 0, true);
  for (let i = 0; i < spp; i++) v.setUint16(bitsOff + i * 2, 8, true);
  v.setUint32(xresOff, 72, true); v.setUint32(xresOff + 4, 1, true);
  v.setUint32(xresOff + 8, 72, true); v.setUint32(xresOff + 12, 1, true);
  let o = dataOff;
  for (let i = 0; i < data.length; i += 4) {
    out[o++] = data[i]!;
    out[o++] = data[i + 1]!;
    out[o++] = data[i + 2]!;
    if (alpha) out[o++] = data[i + 3]!;
  }
  return out;
}

// ───────────────────────── ICO (PNG gömülü, çok boyutlu) ─────────────────────────
export function encodeIco(pngs: { size: number; bytes: Uint8Array }[]): Uint8Array {
  const head = 6 + pngs.length * 16;
  const total = head + pngs.reduce((s, p) => s + p.bytes.length, 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, pngs.length, true);
  let off = head;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    out[e] = p.size >= 256 ? 0 : p.size;
    out[e + 1] = p.size >= 256 ? 0 : p.size;
    v.setUint16(e + 4, 1, true);
    v.setUint16(e + 6, 32, true);
    v.setUint32(e + 8, p.bytes.length, true);
    v.setUint32(e + 12, off, true);
    out.set(p.bytes, off);
    off += p.bytes.length;
  });
  return out;
}

// ───────────────────────── GIF (tek kare, uyarlanır 256 renk) ─────────────────────────
function medianCutPalette(rgba: Uint8ClampedArray, maxColors: number): Uint8Array {
  // Örnekleme: en çok ~200 bin piksel
  const total = rgba.length / 4;
  const step = Math.max(1, Math.floor(total / 200000));
  const counts = new Map<number, number>();
  for (let p = 0; p < total; p += step) {
    const i = p * 4;
    if (rgba[i + 3]! < 128) continue;
    const key = ((rgba[i]! >> 3) << 10) | ((rgba[i + 1]! >> 3) << 5) | (rgba[i + 2]! >> 3);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const keys = [...counts.keys()];
  if (keys.length === 0) keys.push(0);
  const rgbOf = (k: number) => [((k >> 10) & 31) << 3 | 4, ((k >> 5) & 31) << 3 | 4, (k & 31) << 3 | 4];
  const boxes: number[][] = [keys];
  while (boxes.length < maxColors) {
    // En çok pikseli olan ve bölünebilen kutuyu böl
    let bi = -1, best = 0;
    boxes.forEach((b, i) => {
      if (b.length < 2) return;
      const w = b.reduce((s, k) => s + counts.get(k)!, 0);
      if (w > best) { best = w; bi = i; }
    });
    if (bi < 0) break;
    const b = boxes[bi]!;
    let rmin = 255, rmax = 0, gmin = 255, gmax = 0, bmin = 255, bmax = 0;
    for (const k of b) {
      const [r, g, bl] = rgbOf(k) as [number, number, number];
      rmin = Math.min(rmin, r); rmax = Math.max(rmax, r);
      gmin = Math.min(gmin, g); gmax = Math.max(gmax, g);
      bmin = Math.min(bmin, bl); bmax = Math.max(bmax, bl);
    }
    const ch = rmax - rmin >= gmax - gmin && rmax - rmin >= bmax - bmin ? 0 : gmax - gmin >= bmax - bmin ? 1 : 2;
    const sorted = [...b].sort((x, y) => rgbOf(x)[ch]! - rgbOf(y)[ch]!);
    const half = sorted.reduce((s, k) => s + counts.get(k)!, 0) / 2;
    let acc = 0, cut = 1;
    for (let i = 0; i < sorted.length - 1; i++) {
      acc += counts.get(sorted[i]!)!;
      cut = i + 1;
      if (acc >= half) break;
    }
    boxes.splice(bi, 1, sorted.slice(0, cut), sorted.slice(cut));
  }
  const pal = new Uint8Array(boxes.length * 3);
  boxes.forEach((b, i) => {
    let r = 0, g = 0, bl = 0, n = 0;
    for (const k of b) {
      const c = counts.get(k)!;
      const [rr, gg, bb] = rgbOf(k) as [number, number, number];
      r += rr * c; g += gg * c; bl += bb * c; n += c;
    }
    pal[i * 3] = Math.round(r / n); pal[i * 3 + 1] = Math.round(g / n); pal[i * 3 + 2] = Math.round(bl / n);
  });
  return pal;
}

export function encodeGifSingle(img: ImageData): Uint8Array {
  const { width: w, height: h, data } = img;
  const transparent = hasAlpha(data) && (() => { for (let i = 3; i < data.length; i += 4) if (data[i]! < 128) return true; return false; })();
  const colors = transparent ? 255 : 256;
  const pal = medianCutPalette(data, colors);
  const n = pal.length / 3;
  const tIdx = transparent ? n : -1;
  const palSize = Math.max(2, 1 << Math.ceil(Math.log2(n + (transparent ? 1 : 0))));
  const bitsPerPixel = Math.log2(palSize);
  const cache = new Int16Array(32768).fill(-1);
  const nearest = (r: number, g: number, b: number): number => {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const c = cache[key]!;
    if (c >= 0) return c;
    const rr = (r & 0xf8) | 4, gg = (g & 0xf8) | 4, bb = (b & 0xf8) | 4;
    let best = 0, bd = Infinity;
    for (let i = 0; i < n; i++) {
      const dr = pal[i * 3]! - rr, dg = pal[i * 3 + 1]! - gg, db = pal[i * 3 + 2]! - bb;
      const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
      if (d < bd) { bd = d; best = i; }
    }
    cache[key] = best;
    return best;
  };
  // Floyd–Steinberg dağıtma (tek satır önde tutulur)
  const idx = new Uint8Array(w * h);
  let cur = new Float32Array((w + 2) * 3);
  let nxt = new Float32Array((w + 2) * 3);
  for (let y = 0; y < h; y++) {
    nxt.fill(0);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (transparent && data[i + 3]! < 128) { idx[y * w + x] = tIdx; continue; }
      const q = (x + 1) * 3;
      const r = Math.max(0, Math.min(255, data[i]! + cur[q]!));
      const g = Math.max(0, Math.min(255, data[i + 1]! + cur[q + 1]!));
      const b = Math.max(0, Math.min(255, data[i + 2]! + cur[q + 2]!));
      const k = nearest(r | 0, g | 0, b | 0);
      idx[y * w + x] = k;
      const er = r - pal[k * 3]!, eg = g - pal[k * 3 + 1]!, eb = b - pal[k * 3 + 2]!;
      cur[q + 3] += (er * 7) / 16; cur[q + 4] += (eg * 7) / 16; cur[q + 5] += (eb * 7) / 16;
      nxt[q - 3] += (er * 3) / 16; nxt[q - 2] += (eg * 3) / 16; nxt[q - 1] += (eb * 3) / 16;
      nxt[q] += (er * 5) / 16; nxt[q + 1] += (eg * 5) / 16; nxt[q + 2] += (eb * 5) / 16;
      nxt[q + 3] += er / 16; nxt[q + 4] += eg / 16; nxt[q + 5] += eb / 16;
    }
    [cur, nxt] = [nxt, cur];
  }
  const minCode = Math.max(2, bitsPerPixel);
  const comp = lzw(idx, minCode);
  const blocks = Math.ceil(comp.length / 255);
  const out = new Uint8Array(13 + palSize * 3 + (transparent ? 8 : 0) + 10 + 1 + comp.length + blocks + 1 + 1);
  let p = 0;
  const b = (...a: number[]) => { for (const x of a) out[p++] = x; };
  const w16 = (v: number) => b(v & 255, v >> 8);
  b(0x47, 0x49, 0x46, 0x38, 0x39, 0x61);
  w16(w); w16(h);
  b(0x80 | ((bitsPerPixel - 1) << 4) | (bitsPerPixel - 1), 0, 0);
  for (let i = 0; i < palSize; i++) {
    if (i < n) b(pal[i * 3]!, pal[i * 3 + 1]!, pal[i * 3 + 2]!);
    else b(0, 0, 0);
  }
  if (transparent) b(0x21, 0xf9, 0x04, 0x01, 0, 0, tIdx, 0);
  b(0x2c); w16(0); w16(0); w16(w); w16(h); b(0);
  b(minCode);
  for (let i = 0; i < comp.length; i += 255) {
    const len = Math.min(255, comp.length - i);
    b(len);
    out.set(comp.subarray(i, i + len), p);
    p += len;
  }
  b(0, 0x3b);
  return out.subarray(0, p);
}

// ───────────────────────── Ana işlev ─────────────────────────

export type ConvertOut = { blob: Blob; width: number; height: number; ext: string };

const ICO_SIZES = [16, 32, 48, 64, 128, 256];

/** Kayıplı biçimlerde kalite hep yüksektir (kullanıcıya sorulmaz). */
export async function convertToTarget(file: File, target: ConvertTargetId, background = "#ffffff"): Promise<ConvertOut> {
  const meta = CONVERT_TARGETS.find((t) => t.id === target)!;
  const dec = await decodeAny(file);
  try {
    const opaque = target === "jpg" || target === "bmp";
    const base = canvasFrom(dec.source, dec.width, dec.height, opaque ? background : null);
    const w = base.width, h = base.height;
    const getData = () => base.getContext("2d")!.getImageData(0, 0, w, h);
    let blob: Blob;
    if (target === "jpg" || target === "png" || target === "webp") {
      blob = await encodeCanvas(base, meta.mime as "image/jpeg", 0.92); // görsel olarak kayıpsız; 1.0 dosyayı gereksiz şişirir
    } else if (target === "avif") {
      const { default: encode } = await import("@jsquash/avif/encode");
      const buf = await encode(getData(), { quality: 85 });
      blob = new Blob([buf], { type: "image/avif" });
    } else if (target === "bmp") {
      blob = new Blob([encodeBmp(getData()) as BlobPart], { type: meta.mime });
    } else if (target === "tiff") {
      blob = new Blob([encodeTiff(getData()) as BlobPart], { type: meta.mime });
    } else if (target === "gif") {
      // Şeffaflık GIF'te korunur (tek renk şeffaf).
      blob = new Blob([encodeGifSingle(getData()) as BlobPart], { type: meta.mime });
    } else {
      const maxSide = Math.max(w, h);
      const sizes = ICO_SIZES.filter((s) => s <= Math.max(16, Math.min(256, maxSide)));
      const pngs: { size: number; bytes: Uint8Array }[] = [];
      for (const s of sizes) {
        const c = document.createElement("canvas");
        c.width = s; c.height = s;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        const sc = s / maxSide;
        const dw = Math.max(1, Math.round(w * sc)), dh = Math.max(1, Math.round(h * sc));
        // Büyük kaynak önce yarıya indirilir (daha net küçük simge)
        ctx.drawImage(stepDown(base, dw, dh), Math.round((s - dw) / 2), Math.round((s - dh) / 2), dw, dh);
        const pb = await encodeCanvas(c, "image/png", 1);
        pngs.push({ size: s, bytes: new Uint8Array(await pb.arrayBuffer()) });
      }
      blob = new Blob([encodeIco(pngs) as BlobPart], { type: meta.mime });
    }
    return { blob, width: w, height: h, ext: meta.ext };
  } finally {
    dec.release();
  }
}

function stepDown(src: HTMLCanvasElement, tw: number, th: number): HTMLCanvasElement {
  let cur = src;
  while (cur.width / 2 >= tw && cur.height / 2 >= th) {
    const n = document.createElement("canvas");
    n.width = Math.max(1, Math.round(cur.width / 2));
    n.height = Math.max(1, Math.round(cur.height / 2));
    const ctx = n.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cur, 0, 0, n.width, n.height);
    cur = n;
  }
  return cur;
}
