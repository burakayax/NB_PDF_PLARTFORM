import { humanSize } from "../imageEdit";
/**
 * BAŞVURU FOTOĞRAFI — saf (tarayıcıdan bağımsız) hesap çekirdeği.
 *
 * Canvas gerektiren her şey `render.ts`'de; burada yalnızca hesap var, böylece
 * kuralların uygulanışı birim testlerle (sahte kodlayıcıyla) denetlenebilir.
 */
import type { AppPhotoRule } from "./rules";

export type Lang = "tr" | "en";

/** Kullanıcının kurum ekranından girdiği sınırlar (hepsi isteğe bağlı). */
export type UserLimits = {
  kbMax?: number;
  kbMin?: number;
  wPx?: number;
  hPx?: number;
  aspect: number;
};

export type Spec = {
  aspect: number;
  outW: number;
  outH: number;
  /** Küçülebileceği en düşük ölçü (kuralın kendi alt sınırı ya da ekran modu tabanı). */
  floorW: number;
  floorH: number;
  /** Büyüyebileceği en yüksek ölçü (alt dosya boyutu için; yoksa outW/outH). */
  capW: number;
  capH: number;
  /** Bayt sınırları (KB: üst 1000, alt 1024 — güvenli taraf). */
  maxBytes: number | null;
  minBytes: number | null;
  /** Çıktı biçimi: şimdilik her zaman JPEG. */
  mime: "image/jpeg";
};

export const kbToMaxBytes = (kb: number): number => Math.floor(kb * 1000);
export const kbToMinBytes = (kb: number): number => Math.ceil(kb * 1024);

const SCREEN_SHORT_SIDE = 600; // piksel sınırı girilmediğinde kısa kenar
const SCREEN_FLOOR_SHORT = 150; // KB sınırı için küçülmenin tabanı (kısa kenar)

const clampInt = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(n)));

/** Kural + (varsa) kullanıcı sınırlarından çıktı tanımı üret. */
export function buildSpec(rule: AppPhotoRule, user?: UserLimits): Spec {
  // Genişlik ve yükseklik ikisi de yazıldıysa şekli onlar belirler; aksi halde kırpma
  // oranı ile çıktı ölçüsü uyuşmaz ve fotoğraf esner.
  const typedBoth = !!(rule.userLimits && user?.wPx && user?.hPx);
  const aspect = typedBoth ? (user!.wPx as number) / (user!.hPx as number) : rule.userLimits ? (user?.aspect ?? rule.aspect) : rule.aspect;
  // «Yaygın ölçü» kurallarında kullanıcının yazdığı KB sınırı, kuralın varsayılanından önceliklidir
  // (başvuru ekranındaki güncel sınır esastır). Resmî kurallarda kuralın kendi sınırı geçerli.
  const kbMax = rule.userLimits ? user?.kbMax : rule.trust === "standard" ? (user?.kbMax ?? rule.kb?.max) : rule.kb?.max;
  const kbMin = rule.userLimits ? user?.kbMin : rule.trust === "standard" ? (user?.kbMin ?? rule.kb?.min) : rule.kb?.min;

  let outW: number;
  let outH: number;
  if (rule.px && !rule.userLimits) {
    outW = rule.px.w;
    outH = rule.px.h;
  } else if (user?.wPx && user?.hPx) {
    outW = clampInt(user.wPx, 16, 6000);
    outH = clampInt(user.hPx, 16, 6000);
  } else if (user?.wPx) {
    outW = clampInt(user.wPx, 16, 6000);
    outH = clampInt(outW / aspect, 16, 6000);
  } else if (user?.hPx) {
    outH = clampInt(user.hPx, 16, 6000);
    outW = clampInt(outH * aspect, 16, 6000);
  } else if (aspect >= 1) {
    outH = SCREEN_SHORT_SIDE;
    outW = Math.round(SCREEN_SHORT_SIDE * aspect);
  } else {
    outW = SCREEN_SHORT_SIDE;
    outH = Math.round(SCREEN_SHORT_SIDE / aspect);
  }

  // Taban: kuralın kendi en küçük ölçüsü varsa o; yoksa piksel kesinse sabit
  // (küçültme yasak), ekran modunda ölçüyü kullanıcı girmediyse makul bir taban.
  let floorW = outW;
  let floorH = outH;
  if (rule.pxMin && !rule.userLimits) {
    floorW = Math.min(outW, rule.pxMin.w);
    floorH = Math.min(outH, rule.pxMin.h);
  } else if (rule.userLimits && !(user?.wPx || user?.hPx) && kbMax) {
    const s = Math.min(1, SCREEN_FLOOR_SHORT / Math.min(outW, outH));
    floorW = Math.max(16, Math.round(outW * s));
    floorH = Math.max(16, Math.round(outH * s));
  } else if (rule.trust === "standard" && kbMax) {
    // 300 DPI baskı ölçüsü; yalnız kullanıcı bir KB sınırı koyduysa dijital yükleme için küçülebilir.
    floorW = Math.max(16, Math.round(outW * 0.4));
    floorH = Math.max(16, Math.round(outH * 0.4));
  }

  const capW = rule.pxMax && !rule.userLimits ? Math.max(outW, rule.pxMax.w) : outW;
  const capH = rule.pxMax && !rule.userLimits ? Math.max(outH, rule.pxMax.h) : outH;

  return {
    aspect,
    outW,
    outH,
    floorW,
    floorH,
    capW,
    capH,
    maxBytes: kbMax ? kbToMaxBytes(kbMax) : null,
    minBytes: kbMin ? kbToMinBytes(kbMin) : null,
    mime: "image/jpeg",
  };
}

// ── Kırpma geometrisi ──────────────────────────────────────────────────────

export type CropRect = { x: number; y: number; w: number; h: number };

/**
 * Kaynakta alınacak bölge. zoom=1 → kaynağı oranla "kaplayan" en büyük bölge;
 * zoom>1 yakınlaştırır; zoom<1 uzaklaştırır (bölge kaynağın dışına taşar, dışarısı
 * zemin rengiyle dolar — fotoğraf çerçeveye fazla yakın çekilmişse işe yarar).
 * (cx, cy) bölge merkezidir; bölgenin en az %25'i kaynakta kalacak biçimde sınırlanır.
 */
export function computeCropRect(src: { w: number; h: number }, aspect: number, zoom: number, cx: number, cy: number): CropRect {
  const baseW = src.w / src.h > aspect ? src.h * aspect : src.w;
  const baseH = baseW / aspect;
  const z = Math.max(0.35, Math.min(8, zoom));
  const w = baseW / z;
  const h = baseH / z;
  const minX = -w * 0.25 + w / 2;
  const maxX = src.w + w * 0.25 - w / 2;
  const minY = -h * 0.25 + h / 2;
  const maxY = src.h + h * 0.25 - h / 2;
  const mx = Math.max(minX, Math.min(maxX, cx));
  const my = Math.max(minY, Math.min(maxY, cy));
  return { x: mx - w / 2, y: my - h / 2, w, h };
}

/** Kırpma bölgesinin ne kadarı kaynağın İÇİNDE (0–1). 1 = tamamı gerçek görüntü. */
export function insideRatio(src: { w: number; h: number }, r: CropRect): number {
  const ix = Math.max(0, Math.min(src.w, r.x + r.w) - Math.max(0, r.x));
  const iy = Math.max(0, Math.min(src.h, r.y + r.h) - Math.max(0, r.y));
  return (ix * iy) / (r.w * r.h);
}

// ── Dosya boyutuna sığdırma ────────────────────────────────────────────────

export type EncodeFn = (w: number, h: number, quality: number) => Promise<Blob>;

export type FitResult = {
  blob: Blob;
  w: number;
  h: number;
  quality: number;
  shrunk: boolean;
  metMax: boolean;
  metMin: boolean;
  /** Üst sınıra hiçbir ölçü/kalitede inilemedi. */
  hitFloor: boolean;
};

const Q_HIGH = 0.92;
const Q_LOW = 0.4;

/** Verilen ölçüde, üst sınırın altına sığan EN YÜKSEK kaliteyi bul (ikili arama). */
async function bestQualityUnder(encode: EncodeFn, w: number, h: number, max: number): Promise<{ blob: Blob; q: number } | null> {
  const top = await encode(w, h, Q_HIGH);
  if (top.size <= max) return { blob: top, q: Q_HIGH };
  const low = await encode(w, h, Q_LOW);
  if (low.size > max) return null;
  let lo = Q_LOW;
  let hi = Q_HIGH;
  let best = { blob: low, q: Q_LOW };
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    const b = await encode(w, h, mid);
    if (b.size <= max) {
      best = { blob: b, q: mid };
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}

/**
 * Üst KB sınırına sığdır: önce kaliteyi düşürür; olmazsa ölçüyü kademeli küçültür
 * (tabana kadar). Alt KB sınırı varsa kaliteyi yükseltmeyi dener. Sınır tutmazsa
 * dürüstçe `metMax/metMin = false` döner — dosyayı "tamam" diye göstermeyiz.
 */
export async function fitToBytes(spec: Spec, encode: EncodeFn): Promise<FitResult> {
  let last: { blob: Blob; w: number; h: number; q: number } | null = null;

  if (spec.maxBytes == null) {
    const top = await encode(spec.outW, spec.outH, Q_HIGH);
    last = { blob: top, w: spec.outW, h: spec.outH, q: Q_HIGH };
  } else {
    // En küçük ölçek: iki taban da korunur, oran bozulmaz.
    const sMin = Math.min(1, Math.max(spec.floorW / spec.outW, spec.floorH / spec.outH));
    const scales = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35, 0.3].filter((s) => s > sMin + 0.005);
    scales.push(sMin);
    for (const s of scales) {
      const w = Math.max(1, Math.round(spec.outW * s));
      const h = Math.max(1, Math.round(spec.outH * s));
      const hit = await bestQualityUnder(encode, w, h, spec.maxBytes);
      if (hit) {
        last = { blob: hit.blob, w, h, q: hit.q };
        break;
      }
      last = { blob: await encode(w, h, Q_LOW), w, h, q: Q_LOW };
    }
  }
  if (!last) throw new Error("fitToBytes: no result");

  // Alt sınır: kaliteyi yükselt (üst sınırı aşmadan).
  if (spec.minBytes != null && last.blob.size < spec.minBytes) {
    for (const q of [0.95, 0.98, 1]) {
      const b = await encode(last.w, last.h, q);
      if (spec.maxBytes != null && b.size > spec.maxBytes) break;
      last = { ...last, blob: b, q };
      if (b.size >= spec.minBytes) break;
    }
  }

  const size = last.blob.size;
  return {
    blob: last.blob,
    w: last.w,
    h: last.h,
    quality: last.q,
    shrunk: last.w < spec.outW || last.h < spec.outH,
    metMax: spec.maxBytes == null || size <= spec.maxBytes,
    metMin: spec.minBytes == null || size >= spec.minBytes,
    hitFloor: spec.maxBytes != null && size > spec.maxBytes,
  };
}

// ── Zemin analizi (tahmini) ────────────────────────────────────────────────

export type BgStats = { lum: number; spread: number };

/**
 * Zemin parlaklığı ve düzlüğü. Üst şerit ile yan şeritlerin ÜST kısmı örneklenir:
 * omuz ve giysi genellikle alt-yan kenarlara değdiği için o bölge zemin sayılmaz
 * (eskiden sayılıyordu ve beyaz düz zeminli fotoğraf bile "dağınık" çıkıyordu).
 * Ortanca (medyan) ve uçları atılmış dağılım kullanılır; saç teli gibi küçük
 * taşmalar sonucu bozmaz. `data` = RGBA.
 */
export function analyzeBackground(data: Uint8ClampedArray, w: number, h: number): BgStats {
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.06));
  const sideEnd = Math.max(band + 1, Math.round(h * 0.6));
  const samples: number[] = [];
  const take = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    samples.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  };
  for (let y = 0; y < band; y++) for (let x = 0; x < w; x++) take(x, y);
  for (let y = band; y < Math.min(h, sideEnd); y++) {
    for (let x = 0; x < band; x++) take(x, y);
    for (let x = w - band; x < w; x++) take(x, y);
  }
  if (samples.length === 0) return { lum: 0, spread: 255 };
  samples.sort((a, b) => a - b);
  const median = samples[Math.floor(samples.length / 2)];
  const lo = Math.floor(samples.length * 0.1);
  const hi = Math.ceil(samples.length * 0.9);
  const core = samples.slice(lo, hi);
  const mean = core.reduce((t, v) => t + v, 0) / core.length;
  const variance = core.reduce((t, v) => t + (v - mean) * (v - mean), 0) / core.length;
  return { lum: median, spread: Math.sqrt(variance) };
}

// ── Denetim listesi ────────────────────────────────────────────────────────

export type CheckStatus = "ok" | "warn" | "fail";
export type Check = { id: string; status: CheckStatus; label: string; detail: string };

export type CheckInput = {
  rule: AppPhotoRule;
  spec: Spec;
  result: { bytes: number; w: number; h: number; mime: string; shrunk: boolean; metMax: boolean; metMin: boolean };
  /** Kırpma bölgesi kaynakta kaç piksel (genişlik) ve çıktı genişliği. */
  sourceCropW: number;
  insideRatio: number;
  bg?: BgStats | null;
  lang: Lang;
};

const T = (lang: Lang, tr: string, en: string) => (lang === "tr" ? tr : en);

/** Dosya boyutu: tüm foto araçlarındaki ortak gösterimle aynı (1 KB = 1024 bayt). */
export function fmtBytes(b: number): string {
  return humanSize(b);
}

/** Kurumun yazdığı sınır: üst sınır 1000'lik, alt sınır 1024'lük kabulle saklanır; kurumun yazdığı rakama geri çevrilir. */
function fmtLimit(bytes: number, base: 1000 | 1024): string {
  const kb = Math.round(bytes / base);
  return kb >= 1000 ? `${Number((kb / 1000).toFixed(2))} MB` : `${kb} KB`;
}

export function runChecks(i: CheckInput): Check[] {
  const { rule, spec, result, lang } = i;
  const out: Check[] = [];

  // 1) Biçim
  out.push({
    id: "format",
    status: result.mime === "image/jpeg" ? "ok" : "fail",
    label: T(lang, "Dosya biçimi", "File format"),
    detail: result.mime === "image/jpeg" ? "JPEG" : result.mime,
  });

  // 2) Ölçü
  const exact = rule.px && !rule.userLimits;
  const wantTxt = exact ? `${spec.outW}×${spec.outH}` : `${spec.outW}×${spec.outH}`;
  let sizeStatus: CheckStatus = "ok";
  let sizeDetail = `${result.w}×${result.h} px`;
  if (exact) {
    const inRange = !!rule.pxMin && result.w >= rule.pxMin.w && result.h >= rule.pxMin.h && (!rule.pxMax || (result.w <= rule.pxMax.w && result.h <= rule.pxMax.h));
    if (result.w === rule.px!.w && result.h === rule.px!.h) {
      sizeDetail += T(lang, ` (istenen ${wantTxt})`, ` (required ${wantTxt})`);
    } else if (inRange) {
      sizeDetail += T(lang, ` (izin verilen aralıkta: en az ${rule.pxMin!.w}×${rule.pxMin!.h})`, ` (within the allowed range: at least ${rule.pxMin!.w}×${rule.pxMin!.h})`);
    } else if (rule.trust === "standard" && result.shrunk) {
      // Yaygın ölçü bir kurum şartı değil; girdiğiniz KB sınırı için küçültüldü → uyarı, hata değil.
      sizeStatus = "warn";
      sizeDetail += T(lang, ` — girdiğiniz KB sınırı için küçültüldü (yaygın ölçü ${wantTxt})`, ` — reduced to meet the KB limit you entered (common size ${wantTxt})`);
    } else {
      sizeStatus = "fail";
      sizeDetail += T(lang, ` (istenen ${wantTxt})`, ` (required ${wantTxt})`);
    }
  } else if (result.shrunk) {
    sizeStatus = "warn";
    sizeDetail += T(lang, " — KB sınırı için küçültüldü", " — reduced to meet the KB limit");
  }
  out.push({ id: "size", status: sizeStatus, label: T(lang, "Ölçü", "Dimensions"), detail: sizeDetail });

  // 3) Oran / kare
  if (rule.mustBeSquare) {
    out.push({
      id: "square",
      status: result.w === result.h ? "ok" : "fail",
      label: T(lang, "Kare görüntü", "Square image"),
      detail: result.w === result.h ? T(lang, "Genişlik ve yükseklik eşit", "Width equals height") : `${result.w}×${result.h}`,
    });
  }

  // 4) Dosya boyutu
  if (spec.maxBytes != null || spec.minBytes != null) {
    const parts: string[] = [];
    if (spec.minBytes != null) parts.push(T(lang, `en az ${fmtLimit(spec.minBytes, 1024)}`, `at least ${fmtLimit(spec.minBytes, 1024)}`));
    if (spec.maxBytes != null) parts.push(T(lang, `en çok ${fmtLimit(spec.maxBytes, 1000)}`, `at most ${fmtLimit(spec.maxBytes, 1000)}`));
    const ok = result.metMax && result.metMin;
    out.push({
      id: "bytes",
      status: ok ? "ok" : "fail",
      label: T(lang, "Dosya boyutu", "File size"),
      detail: `${fmtBytes(result.bytes)} (${parts.join(", ")})`,
    });
  } else {
    // Sınır yoksa "uyuyor" denemez: karşılaştırılacak bir rakam yok.
    const noLimit = rule.trust !== "official";
    out.push({
      id: "bytes",
      status: noLimit ? "warn" : "ok",
      label: T(lang, "Dosya boyutu", "File size"),
      detail: noLimit
        ? T(
            lang,
            `${fmtBytes(result.bytes)} — bu ölçü için bilinen bir KB sınırı yok, kontrol edilemedi. Başvuru ekranında bir KB sınırı yazıyorsa onu yukarıdaki sınır bölümüne girin.`,
            `${fmtBytes(result.bytes)} — no known KB limit for this size, so it could not be checked. If the application screen states a KB limit, enter it in the limit section above.`,
          )
        : fmtBytes(result.bytes),
    });
  }

  // 5) Zemin (tahmini)
  if (i.bg && rule.bg !== "any") {
    const needLum = rule.bg === "white" ? 225 : 195;
    const light = i.bg.lum >= needLum;
    const plain = i.bg.spread <= 32;
    out.push({
      id: "bg",
      status: light && plain ? "ok" : "warn",
      label: T(lang, "Zemin (tahmini)", "Background (estimate)"),
      detail: light && plain
        ? T(lang, rule.bg === "white" ? "Beyaza yakın ve düz görünüyor" : "Açık ve düz görünüyor", rule.bg === "white" ? "Looks close to white and plain" : "Looks light and plain")
        : T(lang, rule.bg === "white" ? "Beyaz ve düz zemin isteniyor; bu fotoğrafta zemin koyu ya da dağınık görünüyor" : "Açık ve düz zemin isteniyor; bu fotoğrafta zemin koyu ya da dağınık görünüyor", "A plain light background is required; this photo's background looks dark or busy"),
    });
  }

  // 6) Kaynak çözünürlüğü
  const outW = result.w;
  if (i.sourceCropW > 0 && i.sourceCropW < outW * 0.75) {
    out.push({
      id: "source",
      status: "warn",
      label: T(lang, "Kaynak çözünürlüğü", "Source resolution"),
      detail: T(lang, "Fotoğraf bu ölçü için küçük; büyütüldüğü için biraz yumuşak görünebilir. Mümkünse daha büyük bir dosya kullanın.", "The photo is small for this size and was enlarged, so it may look soft. Use a larger file if you can."),
    });
  }

  // 7) Boş alan (zemin dolgusu)
  if (i.insideRatio < 0.98) {
    out.push({
      id: "padding",
      status: "warn",
      label: T(lang, "Kenar boşluğu", "Edge padding"),
      detail: T(lang, "Kırpma fotoğrafın dışına taştı; boşluklar zemin rengiyle dolduruldu.", "The crop extends past the photo; the gaps were filled with the background colour."),
    });
  }

  return out;
}

export function overallStatus(checks: Check[]): CheckStatus {
  if (checks.some((c) => c.status === "fail")) return "fail";
  if (checks.some((c) => c.status === "warn")) return "warn";
  return "ok";
}

/** Dosya adı: basvuru-fotografi-<kural>.jpg */
export function outputFileName(ruleId: string): string {
  return `basvuru-fotografi-${ruleId}.jpg`;
}
