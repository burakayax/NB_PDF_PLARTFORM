/**
 * ORTAK GÖRÜNTÜ İŞLEME — renk ayarı, bulanıklaştırma, çerçeve, yazı, perspektif.
 * Hepsi saf tuval işlemidir (üçüncü taraf paket yok); önizleme ve çıktı AYNI kodu kullanır.
 */
import { decodeAny, encodeCanvas, type OutputFormat } from "./imageEdit";

export function makeCanvas(w: number, h: number): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas 2d yok");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { c, ctx };
}

/** Dosyayı tam çözünürlükte bir tuvale çizer (HEIC dahil, EXIF yönü uygulanır). */
export async function fileToCanvas(file: File, maxSide?: number): Promise<HTMLCanvasElement> {
  const dec = await decodeAny(file);
  try {
    const s = maxSide ? Math.min(1, maxSide / Math.max(dec.width, dec.height)) : 1;
    const { c, ctx } = makeCanvas(dec.width * s, dec.height * s);
    ctx.drawImage(dec.source, 0, 0, c.width, c.height);
    return c;
  } finally {
    dec.release();
  }
}

export async function canvasToBlob(c: HTMLCanvasElement, format: OutputFormat, quality: number, bg = "#ffffff"): Promise<Blob> {
  if (format === "image/jpeg") {
    const { c: flat, ctx } = makeCanvas(c.width, c.height);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(c, 0, 0);
    return encodeCanvas(flat, format, quality);
  }
  return encodeCanvas(c, format, quality);
}

/** Kaynak görseli hedef dikdörtgene "kapla" (cover) ya da "sığdır" (contain) çizer. */
export function drawFit(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  mode: "cover" | "contain",
) {
  const k = mode === "cover" ? Math.max(dw / sw, dh / sh) : Math.min(dw / sw, dh / sh);
  const w = sw * k;
  const h = sh * k;
  ctx.drawImage(src, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
}

// ───────────────────────── RENK AYARI ─────────────────────────

export type Adjust = {
  brightness: number; // -100..100
  contrast: number; // -100..100
  saturation: number; // -100..100
  warmth: number; // -100..100 (sıcak +)
  sharpen: number; // 0..100
  vignette: number; // 0..100
  filter: "none" | "bw" | "sepia" | "vintage" | "cool" | "warm" | "fade";
};

export const ADJUST_DEFAULT: Adjust = { brightness: 0, contrast: 0, saturation: 0, warmth: 0, sharpen: 0, vignette: 0, filter: "none" };

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function applyAdjust(ctx: CanvasRenderingContext2D, w: number, h: number, a: Adjust) {
  const noChange =
    !a.brightness && !a.contrast && !a.saturation && !a.warmth && !a.sharpen && !a.vignette && a.filter === "none";
  if (noChange) return;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const br = (a.brightness / 100) * 255;
  const ct = a.contrast / 100;
  const cf = (259 * (ct * 255 + 255)) / (255 * (259 - ct * 255));
  const sat = 1 + a.saturation / 100;
  const warm = a.warmth / 100;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]!, g = d[i + 1]!, b = d[i + 2]!;
    r += br; g += br; b += br;
    if (a.contrast) { r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128; }
    if (a.saturation) {
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat;
    }
    if (warm) { r += warm * 30; b -= warm * 30; }
    switch (a.filter) {
      case "bw": { const l = 0.299 * r + 0.587 * g + 0.114 * b; r = g = b = l; break; }
      case "sepia": {
        const nr = 0.393 * r + 0.769 * g + 0.189 * b, ng = 0.349 * r + 0.686 * g + 0.168 * b, nb = 0.272 * r + 0.534 * g + 0.131 * b;
        r = nr; g = ng; b = nb; break;
      }
      case "vintage": { r = r * 0.95 + 25; g = g * 0.9 + 15; b = b * 0.8 + 10; const l = 0.299 * r + 0.587 * g + 0.114 * b; r = l + (r - l) * 0.8; g = l + (g - l) * 0.8; b = l + (b - l) * 0.8; break; }
      case "cool": r -= 12; b += 18; break;
      case "warm": r += 18; b -= 12; break;
      case "fade": r = r * 0.85 + 38; g = g * 0.85 + 38; b = b * 0.85 + 38; break;
      default: break;
    }
    d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b);
  }
  if (a.vignette) {
    const cx = w / 2, cy = h / 2, maxD = Math.hypot(cx, cy), k = a.vignette / 100;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = Math.hypot(x - cx, y - cy) / maxD;
        const f = 1 - k * Math.max(0, t - 0.35) * 1.5;
        const i = (y * w + x) * 4;
        d[i] = clamp(d[i]! * f); d[i + 1] = clamp(d[i + 1]! * f); d[i + 2] = clamp(d[i + 2]! * f);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (a.sharpen) sharpen(ctx, w, h, a.sharpen / 100);
}

/** Keskinleştirme: 3×3 çekirdek, `amount` 0–1 karışımı. */
export function sharpen(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  const src = ctx.getImageData(0, 0, w, h);
  const out = ctx.createImageData(w, h);
  const s = src.data, o = out.data;
  const k = amount;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        o[i] = s[i]!; o[i + 1] = s[i + 1]!; o[i + 2] = s[i + 2]!; o[i + 3] = s[i + 3]!;
        continue;
      }
      for (let c = 0; c < 3; c++) {
        const v = 5 * s[i + c]! - s[i - 4 + c]! - s[i + 4 + c]! - s[i - w * 4 + c]! - s[i + w * 4 + c]!;
        o[i + c] = clamp(s[i + c]! * (1 - k) + v * k);
      }
      o[i + 3] = s[i + 3]!;
    }
  }
  ctx.putImageData(out, 0, 0);
}

// ───────────────────────── GİZLEME (bulanıklaştır / mozaik / kutu) ─────────────────────────

export type ObscureMode = "pixelate" | "blur" | "box";
export type Region = { x: number; y: number; w: number; h: number };

/**
 * Bölgeyi geri döndürülemez biçimde gizler.
 * - pixelate: iri mozaik, blur: güçlü bulanıklık, box: düz siyah kutu (en güvenlisi).
 * Kaynak tuval (w×h) üzerinde, bölge koordinatları tuval pikselidir.
 */
export function obscureRegion(ctx: CanvasRenderingContext2D, r: Region, mode: ObscureMode, strength: number) {
  const x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y));
  const w = Math.min(ctx.canvas.width - x, Math.ceil(r.w)), h = Math.min(ctx.canvas.height - y, Math.ceil(r.h));
  if (w < 1 || h < 1) return;
  if (mode === "box") {
    ctx.fillStyle = "#000";
    ctx.fillRect(x, y, w, h);
    return;
  }
  const { c: tmp, ctx: t } = makeCanvas(1, 1);
  const factor = mode === "pixelate" ? Math.max(4, strength) : Math.max(8, strength * 1.6);
  const sw = Math.max(1, Math.round(w / factor)), sh = Math.max(1, Math.round(h / factor));
  tmp.width = sw; tmp.height = sh;
  t.imageSmoothingEnabled = mode === "blur";
  t.drawImage(ctx.canvas, x, y, w, h, 0, 0, sw, sh);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.imageSmoothingEnabled = mode === "blur";
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tmp, 0, 0, sw, sh, x, y, w, h);
  ctx.restore();
  if (mode === "blur") {
    // İkinci tur: küçültüp büyütme izini yumuşat → ayrık kareler kalmasın.
    const sw2 = Math.max(1, Math.round(sw / 2)), sh2 = Math.max(1, Math.round(sh / 2));
    tmp.width = sw2; tmp.height = sh2;
    t.imageSmoothingEnabled = true;
    t.drawImage(ctx.canvas, x, y, w, h, 0, 0, sw2, sh2);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(tmp, 0, 0, sw2, sh2, x, y, w, h);
    ctx.restore();
  }
}

// ───────────────────────── YAZI ─────────────────────────

export type TextOverlay = {
  text: string;
  /** 0–1: görselin içinde merkez konumu */
  fx: number;
  fy: number;
  /** yazı yüksekliği: kısa kenarın yüzdesi */
  sizePct: number;
  color: string;
  stroke: string;
  strokeOn: boolean;
  box: string | null;
  font: "sans" | "serif" | "mono" | "impact" | "hand";
  bold: boolean;
};

const FONT_STACK: Record<TextOverlay["font"], string> = {
  sans: '"Segoe UI", Arial, Helvetica, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"Courier New", Consolas, monospace',
  impact: 'Impact, "Arial Black", sans-serif',
  hand: '"Comic Sans MS", "Segoe Print", cursive',
};

export function drawTextOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, t: TextOverlay) {
  const text = t.text.trim();
  if (!text) return;
  const px = Math.max(8, (Math.min(w, h) * t.sizePct) / 100);
  ctx.save();
  ctx.font = `${t.bold ? 700 : 400} ${px}px ${FONT_STACK[t.font]}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = t.text.split("\n").map((l) => l.trimEnd()).filter((l, i, a) => l || i < a.length - 1);
  const lh = px * 1.2;
  const total = lines.length * lh;
  const cx = t.fx * w;
  let cy = t.fy * h - total / 2 + lh / 2;
  if (t.box) {
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.fillStyle = t.box;
    const pad = px * 0.35;
    ctx.fillRect(cx - mw / 2 - pad, t.fy * h - total / 2 - pad / 2, mw + pad * 2, total + pad);
  }
  for (const line of lines) {
    if (t.strokeOn) {
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(2, px / 7);
      ctx.strokeStyle = t.stroke;
      ctx.strokeText(line, cx, cy);
    }
    ctx.fillStyle = t.color;
    ctx.fillText(line, cx, cy);
    cy += lh;
  }
  ctx.restore();
}

// ───────────────────────── ÇERÇEVE ─────────────────────────

export type FrameStyle = "plain" | "polaroid" | "rounded" | "double" | "shadow";

export function buildFrame(
  src: HTMLCanvasElement,
  o: { style: FrameStyle; thicknessPct: number; color: string; inner: string },
): HTMLCanvasElement {
  const base = Math.min(src.width, src.height);
  const t = Math.max(2, Math.round((base * o.thicknessPct) / 100));
  if (o.style === "rounded") {
    const { c, ctx } = makeCanvas(src.width, src.height);
    const r = Math.round(base * 0.08 + t);
    ctx.beginPath();
    ctx.roundRect(0, 0, c.width, c.height, r);
    ctx.clip();
    ctx.drawImage(src, 0, 0);
    if (t > 2) {
      ctx.lineWidth = t * 2;
      ctx.strokeStyle = o.color;
      ctx.beginPath();
      ctx.roundRect(0, 0, c.width, c.height, r);
      ctx.stroke();
    }
    return c;
  }
  if (o.style === "shadow") {
    const m = t * 2;
    const { c, ctx } = makeCanvas(src.width + m * 2, src.height + m * 2);
    ctx.fillStyle = o.color;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = t * 1.4;
    ctx.shadowOffsetY = t * 0.5;
    ctx.drawImage(src, m, m);
    return c;
  }
  const extraBottom = o.style === "polaroid" ? t * 3 : 0;
  const outer = o.style === "double" ? t : 0;
  const { c, ctx } = makeCanvas(src.width + t * 2 + outer * 2, src.height + t * 2 + extraBottom + outer * 2);
  if (o.style === "double") {
    ctx.fillStyle = o.inner;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = o.color;
    ctx.fillRect(outer / 2, outer / 2, c.width - outer, c.height - outer);
  } else {
    ctx.fillStyle = o.color;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.drawImage(src, t + outer, t + outer);
  return c;
}

// ───────────────────────── PERSPEKTİF DÜZELTME ─────────────────────────

export type Pt = { x: number; y: number };

/** Dört köşe (sol-üst, sağ-üst, sağ-alt, sol-alt) → dikdörtgen. Ters eşleme + çift doğrusal örnekleme. */
export function warpPerspective(src: HTMLCanvasElement, quad: [Pt, Pt, Pt, Pt], outW: number, outH: number): HTMLCanvasElement {
  // Hedef dikdörtgenden kaynak dörtgene homografi H (3×3), 8 bilinmeyenli doğrusal sistem.
  const dst: Pt[] = [{ x: 0, y: 0 }, { x: outW, y: 0 }, { x: outW, y: outH }, { x: 0, y: outH }];
  const A: number[][] = [];
  const B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = dst[i]!;
    const { x: u, y: v } = quad[i]!;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
  }
  const h = solve(A, B);
  const { c, ctx } = makeCanvas(outW, outH);
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  const sd = sctx.getImageData(0, 0, src.width, src.height);
  const out = ctx.createImageData(outW, outH);
  const sw = src.width, sh = src.height;
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const den = h[6]! * x + h[7]! * y + 1;
      const u = (h[0]! * x + h[1]! * y + h[2]!) / den;
      const v = (h[3]! * x + h[4]! * y + h[5]!) / den;
      const o = (y * outW + x) * 4;
      if (u < 0 || v < 0 || u >= sw - 1 || v >= sh - 1) { out.data[o + 3] = 255; out.data[o] = out.data[o + 1] = out.data[o + 2] = 255; continue; }
      const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
      const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      for (let k = 0; k < 4; k++) {
        out.data[o + k] =
          sd.data[i00 + k]! * (1 - fx) * (1 - fy) + sd.data[i10 + k]! * fx * (1 - fy) +
          sd.data[i01 + k]! * (1 - fx) * fy + sd.data[i11 + k]! * fx * fy;
      }
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

/** Gauss eleme: 8×8 doğrusal sistem → [h0..h7]. */
export function solve(A: number[][], B: number[]): number[] {
  const n = B.length;
  const M = A.map((row, i) => [...row, B[i]!]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r]![col]!) > Math.abs(M[piv]![col]!)) piv = r;
    [M[col], M[piv]] = [M[piv]!, M[col]!];
    const p = M[col]![col]! || 1e-12;
    for (let c = col; c <= n; c++) M[col]![c] = M[col]![c]! / p;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r]![col]!;
      if (!f) continue;
      for (let c = col; c <= n; c++) M[r]![c] = M[r]![c]! - f * M[col]![c]!;
    }
  }
  return M.map((row) => row[n]!);
}

/** Belge görünümü: gri tonlama + kontrast (okunur "taranmış" görüntü). */
export function documentLook(c: HTMLCanvasElement, mode: "color" | "gray" | "bw") {
  if (mode === "color") return;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  // Eşik: Otsu benzeri — ortalama parlaklığa göre.
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
  const mean = sum / (d.length / 4);
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
    const v = mode === "bw" ? (l > mean * 0.82 ? 255 : 0) : clamp((l - mean * 0.5) * 1.6 + 40);
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

// ───────────────────────── RENK PALETİ ─────────────────────────

export function extractPalette(c: HTMLCanvasElement, k = 6): { hex: string; share: number }[] {
  const s = Math.min(1, 96 / Math.max(c.width, c.height));
  const { c: sm, ctx } = makeCanvas(c.width * s, c.height * s);
  ctx.drawImage(c, 0, 0, sm.width, sm.height);
  const d = ctx.getImageData(0, 0, sm.width, sm.height).data;
  const pts: number[][] = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 128) pts.push([d[i]!, d[i + 1]!, d[i + 2]!]);
  if (!pts.length) return [];
  // k-means (sabit tohum: eşit aralıklı başlangıç → tekrarlanabilir)
  let cent = Array.from({ length: k }, (_, i) => pts[Math.floor(((i + 0.5) * pts.length) / k)]!.slice());
  const assign = new Array<number>(pts.length).fill(0);
  for (let it = 0; it < 12; it++) {
    for (let i = 0; i < pts.length; i++) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < cent.length; j++) {
        const dd = (pts[i]![0]! - cent[j]![0]!) ** 2 + (pts[i]![1]! - cent[j]![1]!) ** 2 + (pts[i]![2]! - cent[j]![2]!) ** 2;
        if (dd < bd) { bd = dd; best = j; }
      }
      assign[i] = best;
    }
    const sums = cent.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      const s2 = sums[assign[i]!]!;
      s2[0]! += pts[i]![0]!; s2[1]! += pts[i]![1]!; s2[2]! += pts[i]![2]!; s2[3]!++;
    }
    cent = cent.map((old, j) => (sums[j]![3]! ? [sums[j]![0]! / sums[j]![3]!, sums[j]![1]! / sums[j]![3]!, sums[j]![2]! / sums[j]![3]!] : old));
  }
  const counts = new Array<number>(k).fill(0);
  assign.forEach((a) => counts[a]!++);
  return cent
    .map((col, j) => ({ hex: rgbHex(col[0]!, col[1]!, col[2]!), share: counts[j]! / pts.length }))
    .filter((p) => p.share > 0)
    .sort((a, b) => b.share - a.share);
}

export function rgbHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((v) => Math.round(clamp(v)).toString(16).padStart(2, "0")).join("");
}
