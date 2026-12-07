/**
 * BASKI BİLGİSİ — DPI okuma/yazma ve renk kipi denetimi. Bağımlılıksız, kayıpsız (piksel verisine dokunmaz).
 */

export type PrintInfo = {
  kind: "jpeg" | "png" | "other";
  dpiX?: number;
  dpiY?: number;
  /** JPEG bileşen sayısı: 1 gri, 3 RGB/YCbCr, 4 CMYK/YCCK */
  components?: number;
  colorMode?: "gray" | "rgb" | "cmyk";
  iccName?: string;
  hasIcc: boolean;
  width?: number;
  height?: number;
};

const u16 = (b: Uint8Array, o: number) => (b[o]! << 8) | b[o + 1]!;

export function readPrintInfo(b: Uint8Array): PrintInfo {
  const out: PrintInfo = { kind: "other", hasIcc: false };
  if (b[0] === 0xff && b[1] === 0xd8) {
    out.kind = "jpeg";
    let p = 2;
    while (p + 4 < b.length) {
      if (b[p] !== 0xff) break;
      const m = b[p + 1]!;
      if (m === 0xd9 || m === 0xda) break;
      const len = u16(b, p + 2);
      if (m === 0xe0 && b[p + 4] === 0x4a && b[p + 5] === 0x46) {
        const units = b[p + 11]!;
        const x = u16(b, p + 12), y = u16(b, p + 14);
        if (units === 1) { out.dpiX = x; out.dpiY = y; }
        else if (units === 2) { out.dpiX = Math.round(x * 2.54); out.dpiY = Math.round(y * 2.54); }
      }
      if (m === 0xe2 && String.fromCharCode(...b.subarray(p + 4, p + 15)) === "ICC_PROFILE") {
        out.hasIcc = true;
        const prof = p + 18;
        const space = String.fromCharCode(...b.subarray(prof + 16, prof + 20)).trim();
        if (space === "CMYK") out.colorMode = "cmyk";
        const descAt = findTag(b, prof, "desc");
        if (descAt) out.iccName = readDesc(b, descAt);
      }
      if ((m >= 0xc0 && m <= 0xcf) && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        out.height = u16(b, p + 5);
        out.width = u16(b, p + 7);
        out.components = b[p + 9];
      }
      p += 2 + len;
    }
    if (!out.colorMode) out.colorMode = out.components === 1 ? "gray" : out.components === 4 ? "cmyk" : "rgb";
    return out;
  }
  if (b[0] === 0x89 && b[1] === 0x50) {
    out.kind = "png";
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    out.width = dv.getUint32(16);
    out.height = dv.getUint32(20);
    out.colorMode = b[25] === 0 || b[25] === 4 ? "gray" : "rgb";
    let p = 8;
    while (p + 12 <= b.length) {
      const len = dv.getUint32(p);
      const t = String.fromCharCode(b[p + 4]!, b[p + 5]!, b[p + 6]!, b[p + 7]!);
      if (t === "pHYs" && b[p + 16] === 1) {
        out.dpiX = Math.round(dv.getUint32(p + 8) * 0.0254);
        out.dpiY = Math.round(dv.getUint32(p + 12) * 0.0254);
      }
      if (t === "iCCP") { out.hasIcc = true; out.iccName = String.fromCharCode(...b.subarray(p + 8, p + 8 + 40)).split("\0")[0]; }
      if (t === "IDAT") break;
      p += 12 + len;
    }
  }
  return out;
}

function findTag(b: Uint8Array, prof: number, sig: string): number | null {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const n = dv.getUint32(prof + 128);
  for (let i = 0; i < n && i < 100; i++) {
    const e = prof + 132 + i * 12;
    if (String.fromCharCode(b[e]!, b[e + 1]!, b[e + 2]!, b[e + 3]!) === sig) return prof + dv.getUint32(e + 4);
  }
  return null;
}
function readDesc(b: Uint8Array, at: number): string {
  const type = String.fromCharCode(b[at]!, b[at + 1]!, b[at + 2]!, b[at + 3]!);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (type === "desc") {
    const n = dv.getUint32(at + 8);
    return String.fromCharCode(...b.subarray(at + 12, at + 12 + Math.max(0, n - 1)));
  }
  return "";
}

/** JPEG'in DPI'sini değiştirir (JFIF APP0 yoksa ekler). Piksel verisi aynen kalır. */
export function setJpegDpi(b: Uint8Array, dpi: number): Uint8Array {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error("not-jpeg");
  const d = Math.max(1, Math.min(65535, Math.round(dpi)));
  if (b[2] === 0xff && b[3] === 0xe0 && b[6] === 0x4a && b[7] === 0x46) {
    const out = b.slice();
    out[13] = 1;
    out[14] = d >> 8; out[15] = d & 255; out[16] = d >> 8; out[17] = d & 255;
    return out;
  }
  const jfif = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    d >> 8, d & 255, d >> 8, d & 255, 0x00, 0x00,
  ]);
  const out = new Uint8Array(b.length + jfif.length);
  out.set(b.subarray(0, 2), 0);
  out.set(jfif, 2);
  out.set(b.subarray(2), 2 + jfif.length);
  return out;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
export function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** PNG'nin DPI'sini (pHYs) değiştirir/ekler. */
export function setPngDpi(b: Uint8Array, dpi: number): Uint8Array {
  const ppm = Math.round((Math.max(1, dpi) / 25.4) * 1000);
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);
  dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
  dv.setUint32(17, crc32(chunk.subarray(4, 17)));
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  const bdv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 8, placed = false;
  while (p + 12 <= b.length) {
    const len = bdv.getUint32(p);
    const t = String.fromCharCode(b[p + 4]!, b[p + 5]!, b[p + 6]!, b[p + 7]!);
    if (t === "pHYs") { p += 12 + len; continue; }
    if (t === "IDAT" && !placed) { parts.push(chunk); placed = true; }
    parts.push(b.subarray(p, p + 12 + len));
    p += 12 + len;
  }
  const total = parts.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const a of parts) { out.set(a, o); o += a.length; }
  return out;
}

export async function withDpi(blob: Blob, dpi: number): Promise<Blob> {
  const b = new Uint8Array(await blob.arrayBuffer());
  if (blob.type === "image/jpeg") return new Blob([setJpegDpi(b, dpi) as BlobPart], { type: "image/jpeg" });
  if (blob.type === "image/png") return new Blob([setPngDpi(b, dpi) as BlobPart], { type: "image/png" });
  return blob;
}

/** Baskı kâğıtları (mm) ve genellikle ne için kullanıldıkları. Hepsi yaygın standart ölçülerdir. */
const P = (id: string, name: string, w: number, h: number, useTr: string, useEn: string) =>
  ({ id, tr: `${name} (${useTr})`, en: `${name} (${useEn})`, w, h });
export const PAPERS: { id: string; tr: string; en: string; w: number; h: number }[] = [
  P("9x13", "9×13 cm", 90, 130, "küçük albüm baskısı", "small album print"),
  P("10x15", "10×15 cm", 100, 150, "standart hatıra ve albüm fotoğrafı, en yaygını", "standard keepsake and album photo, the most common"),
  P("13x18", "13×18 cm", 130, 180, "albüm, küçük çerçeve", "album, small frame"),
  P("15x21", "15×21 cm", 150, 210, "büyük albüm baskısı, masa çerçevesi", "large album print, desk frame"),
  P("20x25", "20×25 cm", 200, 250, "portre, masa ve duvar çerçevesi", "portrait, desk and wall frame"),
  P("20x30", "20×30 cm", 200, 300, "duvar çerçevesi, küçük poster", "wall frame, small poster"),
  P("30x40", "30×40 cm", 300, 400, "duvar tablosu, büyük poster", "wall canvas, large poster"),
  P("a6", "A6", 105, 148, "kartpostal, not kartı", "postcard, note card"),
  P("a5", "A5", 148, 210, "broşür, davetiye, not defteri", "flyer, invitation, notebook"),
  P("a4", "A4", 210, 297, "belge, ofis çıktısı, dilekçe", "documents, office printouts"),
  P("a3", "A3", 297, 420, "poster, afiş, çizim", "poster, large drawing"),
];

export const mmToPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

/** Kişiye özel / hediyelik ürün baskı alanları (mm). Yaygın ölçülerdir; baskı firmasının kendi şablonu esastır. */
export type PrintProduct = {
  id: string;
  tr: string;
  en: string;
  w: number;
  h: number;
  /** Yuvarlak baskı alanı (rozet): çizim kılavuzu daire olur. */
  circle?: boolean;
  /** Önemli yazı ve yüzlerin kenardan uzak durması gereken güvenli pay (mm). */
  safe: number;
  /** Kupa gibi ürünlerde sol/sağ uçta ek pay (kulp bölgesi, mm). */
  sideSafe?: number;
};
const PR = (id: string, name: string, w: number, h: number, safe: number, useTr: string, useEn: string, extra: Partial<PrintProduct> = {}): PrintProduct =>
  ({ id, tr: `${name} (${useTr})`, en: `${name} (${useEn})`, w, h, safe, ...extra });
export const PRODUCTS: PrintProduct[] = [
  PR("mug", "Kupa sarma baskı 21×9 cm", 210, 90, 3, "11 oz seramik kupanın etrafına tek parça", "wraps around an 11 oz ceramic mug", { sideSafe: 15 }),
  PR("magnet-6x9", "Magnet 6×9 cm", 60, 90, 3, "buzdolabı hatıra magneti", "fridge keepsake magnet"),
  PR("magnet-75x10", "Magnet 7,5×10 cm", 75, 100, 3, "büyük buzdolabı magneti", "larger fridge magnet"),
  PR("magnet-10x15", "Magnet 10×15 cm", 100, 150, 4, "fotoğraf boyutunda magnet", "photo-size magnet"),
  PR("magnet-5x5", "Kare magnet 5×5 cm", 50, 50, 3, "küçük kare hatıra magneti", "small square keepsake magnet"),
  PR("badge-58", "Yuvarlak rozet 58 mm", 58, 58, 4, "iğneli rozet, çanta ve yaka", "pin badge, bag and lapel", { circle: true }),
  PR("pillow-40", "Yastık 40×40 cm", 400, 400, 15, "fotoğraflı dekoratif yastık", "photo decorative pillow"),
  PR("mousepad", "Mousepad 20×24 cm", 200, 240, 5, "masa üstü mousepad", "desk mouse pad"),
  PR("tshirt", "Tişört ön baskı 30×40 cm", 300, 400, 10, "göğüs ve ön yüz baskısı", "chest and front print"),
  PR("canvas-30x40", "Kanvas tablo 30×40 cm", 300, 400, 10, "duvar dekorasyonu", "wall decoration"),
  PR("canvas-20x30", "Kanvas tablo 20×30 cm", 200, 300, 8, "küçük duvar tablosu", "small wall canvas"),
  PR("frame-13x18", "Çerçeve 13×18 cm", 130, 180, 5, "masa çerçevesi", "desk frame"),
  PR("notebook-a5", "Defter kapağı A5", 148, 210, 8, "kişiye özel defter ve ajanda", "custom notebook and planner"),
];

/** Kişinin yazdığı ölçüyü (mm) kâğıt/ürün kaydı biçimine çevirir. */
export function customPaper(w: number, h: number) {
  const cm = (mm: number) => String(Math.round(mm) / 10).replace(".", ",");
  return { id: "custom", tr: `${cm(w)}×${cm(h)} cm (kendi ölçünüz)`, en: `${String(Math.round(w) / 10)}×${String(Math.round(h) / 10)} cm (your own size)`, w, h };
}
export const CUSTOM_PAPER_OPTION = { id: "custom", tr: "Başka bir ölçü (siz yazın)", en: "Another size (type it)" };
