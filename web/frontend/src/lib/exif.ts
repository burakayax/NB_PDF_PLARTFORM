/**
 * EXIF OKUMA + KAYIPSIZ TEMİZLEME (JPEG / PNG) — cihazda, bağımlılıksız.
 *
 * Temizleme JPEG'de piksel verisine DOKUNMAZ (yeniden sıkıştırma yok): yalnız
 * EXIF/XMP/IPTC bölümleri atılır. Tek istisna yön bilgisi: EXIF'teki "yön"
 * (orientation) atılırsa fotoğraf yan yatabilir; bu durumda arayüz dosyayı
 * canvas ile yeniden kodlar (yön uygulanarak) — bkz. `needsReencode`.
 */

export type ExifInfo = {
  hasExif: boolean;
  make?: string;
  model?: string;
  software?: string;
  dateTime?: string;
  artist?: string;
  copyright?: string;
  description?: string;
  /** Çekim tarihi (DateTimeOriginal), "YYYY:MM:DD HH:MM:SS". */
  dateOriginal?: string;
  orientation?: number;
  hasGps: boolean;
  gps?: { lat: number; lon: number };
  exposure?: string;
  fNumber?: string;
  iso?: number;
  focalLength?: string;
  lens?: string;
  width?: number;
  height?: number;
};

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

/** JPEG içindeki APP1 "Exif" bölümünün TIFF başlangıcını bulur. */
function findExifTiff(b: Uint8Array): { start: number; end: number } | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  while (p + 4 < b.length) {
    if (b[p] !== 0xff) return null;
    const marker = b[p + 1]!;
    if (marker === 0xda || marker === 0xd9) return null;
    const len = (b[p + 2]! << 8) | b[p + 3]!;
    if (marker === 0xe1 && b[p + 4] === 0x45 && b[p + 5] === 0x78 && b[p + 6] === 0x69 && b[p + 7] === 0x66) {
      return { start: p + 10, end: p + 2 + len };
    }
    p += 2 + len;
  }
  return null;
}

export function readExif(bytes: Uint8Array): ExifInfo {
  const out: ExifInfo = { hasExif: false, hasGps: false };
  const seg = findExifTiff(bytes);
  if (!seg) return out;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const t = seg.start;
  const little = dv.getUint16(t) === 0x4949;
  const u16 = (o: number) => dv.getUint16(t + o, little);
  const u32 = (o: number) => dv.getUint32(t + o, little);
  if (u16(2) !== 0x002a) return out;
  out.hasExif = true;

  const str = (off: number, n: number) => {
    // Metin UTF-8 olarak okunur (Türkçe karakterli ad/telif notları için); boşluk/NUL sonu kırpılır.
    let end = 0;
    while (end < n && bytes[t + off + end] !== 0) end++;
    return new TextDecoder("utf-8").decode(bytes.subarray(t + off, t + off + end)).trim();
  };
  const rational = (o: number, signed = false) => {
    const n = signed ? dv.getInt32(t + o, little) : u32(o);
    const d = signed ? dv.getInt32(t + o + 4, little) : u32(o + 4);
    return d ? n / d : 0;
  };

  type Entry = { tag: number; type: number; count: number; valOff: number };
  const readIfd = (off: number): Entry[] => {
    const res: Entry[] = [];
    if (off <= 0 || t + off + 2 > seg.end) return res;
    const n = u16(off);
    for (let i = 0; i < n && i < 200; i++) {
      const e = off + 2 + i * 12;
      if (t + e + 12 > seg.end) break;
      const type = u16(e + 2);
      const count = u32(e + 4);
      const size = (TYPE_SIZE[type] ?? 1) * count;
      res.push({ tag: u16(e), type, count, valOff: size <= 4 ? e + 8 : u32(e + 8) });
    }
    return res;
  };

  let exifPtr = 0;
  let gpsPtr = 0;
  for (const e of readIfd(u32(4))) {
    if (e.tag === 0x010f) out.make = str(e.valOff, e.count);
    else if (e.tag === 0x0110) out.model = str(e.valOff, e.count);
    else if (e.tag === 0x013b) out.artist = str(e.valOff, e.count);
    else if (e.tag === 0x8298) out.copyright = str(e.valOff, e.count);
    else if (e.tag === 0x010e) out.description = str(e.valOff, e.count);
    else if (e.tag === 0x0131) out.software = str(e.valOff, e.count);
    else if (e.tag === 0x0132) out.dateTime = str(e.valOff, e.count);
    else if (e.tag === 0x0112) out.orientation = u16(e.valOff);
    else if (e.tag === 0x8769) exifPtr = u32(e.valOff);
    else if (e.tag === 0x8825) gpsPtr = u32(e.valOff);
  }
  for (const e of exifPtr ? readIfd(exifPtr) : []) {
    if (e.tag === 0x829a) {
      const v = rational(e.valOff);
      out.exposure = v > 0 && v < 1 ? `1/${Math.round(1 / v)} sn` : `${v} sn`;
    } else if (e.tag === 0x829d) out.fNumber = `f/${rational(e.valOff).toFixed(1)}`;
    else if (e.tag === 0x8827) out.iso = u16(e.valOff);
    else if (e.tag === 0x920a) out.focalLength = `${rational(e.valOff).toFixed(0)} mm`;
    else if (e.tag === 0x9003) out.dateOriginal = str(e.valOff, e.count);
    else if (e.tag === 0xa434) out.lens = str(e.valOff, e.count);
    else if (e.tag === 0xa002) out.width = e.type === 3 ? u16(e.valOff) : u32(e.valOff);
    else if (e.tag === 0xa003) out.height = e.type === 3 ? u16(e.valOff) : u32(e.valOff);
  }
  if (gpsPtr) {
    const g = readIfd(gpsPtr);
    out.hasGps = g.length > 0;
    let latRef = "N";
    let lonRef = "E";
    let lat: number | null = null;
    let lon: number | null = null;
    const dms = (o: number) => rational(o) + rational(o + 8) / 60 + rational(o + 16) / 3600;
    for (const e of g) {
      if (e.tag === 1) latRef = str(e.valOff, 2)[0] ?? "N";
      else if (e.tag === 3) lonRef = str(e.valOff, 2)[0] ?? "E";
      else if (e.tag === 2 && e.count === 3) lat = dms(e.valOff);
      else if (e.tag === 4 && e.count === 3) lon = dms(e.valOff);
    }
    if (lat !== null && lon !== null) {
      out.gps = { lat: latRef === "S" ? -lat : lat, lon: lonRef === "W" ? -lon : lon };
    }
  }
  return out;
}

/** Yön bilgisi atılınca fotoğraf yan yatar mı? (1 veya yok → güvenli) */
export function needsReencode(info: ExifInfo): boolean {
  return !!info.orientation && info.orientation !== 1;
}

/** JPEG: EXIF (APP1), IPTC/Photoshop (APP13), yorum (COM) ve diğer APPn bölümlerini at; ICC (APP2) ve JFIF (APP0) kalsın. */
export function stripJpeg(bytes: Uint8Array): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("not-jpeg");
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  let p = 2;
  while (p + 4 <= bytes.length) {
    if (bytes[p] !== 0xff) break;
    const marker = bytes[p + 1]!;
    if (marker === 0xda) break; // tarama verisi başladı — kalanı olduğu gibi
    const len = (bytes[p + 2]! << 8) | bytes[p + 3]!;
    const seg = bytes.subarray(p, p + 2 + len);
    const drop = marker === 0xe1 || marker === 0xed || marker === 0xfe || (marker >= 0xe3 && marker <= 0xef);
    if (!drop) parts.push(seg);
    p += 2 + len;
  }
  parts.push(bytes.subarray(p));
  return concat(parts);
}

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_DROP = new Set(["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]);

/** PNG: metin ve EXIF parçalarını at; görüntü parçaları değişmez. */
export function stripPng(bytes: Uint8Array): Uint8Array {
  if (!PNG_SIG.every((v, i) => bytes[i] === v)) throw new Error("not-png");
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 8;
  while (p + 12 <= bytes.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(bytes[p + 4]!, bytes[p + 5]!, bytes[p + 6]!, bytes[p + 7]!);
    const end = p + 12 + len;
    if (!PNG_DROP.has(type)) parts.push(bytes.subarray(p, end));
    p = end;
  }
  return concat(parts);
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const a of parts) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}


export type ExifTextFields = { artist?: string; copyright?: string; description?: string };

const utf8 = (t: string) => new TextEncoder().encode(t);

/**
 * JPEG'in EXIF bölümünü YENİDEN yazar: eski EXIF/XMP/IPTC atılır, yerine yalnız
 * sanatçı (Artist), telif (Copyright) ve açıklama ile (varsa) fotoğrafın yönü konur.
 * Piksel verisine dokunulmaz (kalite kaybı yok). Kamera ve konum bilgisi KALMAZ.
 */
export function writeJpegExifText(bytes: Uint8Array, fields: ExifTextFields): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("not-jpeg");
  const orientation = readExif(bytes).orientation;
  const clean = stripJpeg(bytes);

  type Ent = { tag: number; type: 2 | 3; data: Uint8Array; count: number };
  const ents: Ent[] = [];
  const asc = (tag: number, t?: string) => {
    const v = t?.trim();
    if (!v) return;
    const d = utf8(v);
    const out = new Uint8Array(d.length + 1);
    out.set(d);
    ents.push({ tag, type: 2, data: out, count: out.length });
  };
  asc(0x010e, fields.description);
  if (orientation && orientation > 1 && orientation <= 8) ents.push({ tag: 0x0112, type: 3, data: new Uint8Array([orientation, 0]), count: 1 });
  asc(0x013b, fields.artist);
  asc(0x8298, fields.copyright);
  if (ents.length === 0) return clean;
  ents.sort((a, b) => a.tag - b.tag);

  const ifdSize = 2 + ents.length * 12 + 4;
  let dataOff = 8 + ifdSize;
  const tiffLen = dataOff + ents.reduce((n, e) => n + (e.data.length > 4 ? e.data.length + (e.data.length % 2) : 0), 0);
  const tiff = new Uint8Array(tiffLen);
  const dv = new DataView(tiff.buffer);
  tiff.set([0x49, 0x49, 0x2a, 0x00]);
  dv.setUint32(4, 8, true);
  dv.setUint16(8, ents.length, true);
  ents.forEach((e, i) => {
    const o = 10 + i * 12;
    dv.setUint16(o, e.tag, true);
    dv.setUint16(o + 2, e.type, true);
    dv.setUint32(o + 4, e.count, true);
    if (e.data.length <= 4) tiff.set(e.data, o + 8);
    else {
      dv.setUint32(o + 8, dataOff, true);
      tiff.set(e.data, dataOff);
      dataOff += e.data.length + (e.data.length % 2);
    }
  });
  const segLen = 2 + 6 + tiff.length;
  if (segLen > 0xffff) throw new Error("exif-too-long");
  const seg = new Uint8Array(4 + 6 + tiff.length);
  seg.set([0xff, 0xe1, (segLen >> 8) & 0xff, segLen & 0xff, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00]);
  seg.set(tiff, 10);
  const out = new Uint8Array(clean.length + seg.length);
  out.set(clean.subarray(0, 2), 0);
  out.set(seg, 2);
  out.set(clean.subarray(2), 2 + seg.length);
  return out;
}

/** Fotoğrafın doğru görünmesi için saat yönünde çevrilmesi gereken açı (EXIF yön bilgisi). */
export function exifAcisi(data: ArrayBuffer | Uint8Array): number {
  try {
    const o = readExif(data instanceof Uint8Array ? data : new Uint8Array(data)).orientation ?? 1;
    return o === 3 || o === 4 ? 180 : o === 5 || o === 6 ? 90 : o === 7 || o === 8 ? 270 : 0;
  } catch {
    return 0;
  }
}
