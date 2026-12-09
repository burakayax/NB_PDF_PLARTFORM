/**
 * CV FOTOĞRAFI AKTARIMI — "Başvuru Fotoğrafı Hazırla" ile "CV Oluştur" arasında.
 *
 * Kullanıcı fotoğrafı hazırlayıp «CV'mde kullan» deyince bitmiş fotoğraf burada
 * geçici olarak durur; CV Oluştur açılınca alınır ve CV'nin fotoğraf alanına konur.
 *
 * GİZLİLİK: Veri yalnızca bu sekmenin sessionStorage'ında durur (sekme kapanınca
 * gider, sunucuya hiç gitmez), 30 dakika sonra geçersizdir ve alındığı anda silinir.
 * sessionStorage kullanılamıyorsa (özel pencere, kota) sessizce atlanır; CV tarafı
 * fotoğrafı kullanıcıya yine elle yükletebilir.
 */

const KEY = "nb_cv_photo_handoff";
export const CV_HANDOFF_TTL_MS = 30 * 60 * 1000;

export type CvPhotoHandoff = {
  /** data: URL (JPEG). */
  src: string;
  /** Kaydedildiği an (ms). */
  at: number;
  /** Hangi araç üretti (analitik/uyarı için). */
  from: string;
};

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error ?? new Error("read failed"));
    r.readAsDataURL(blob);
  });
}

export function saveCvPhotoHandoff(src: string, from = "basvuru-fotografi-hazirla"): boolean {
  try {
    const v: CvPhotoHandoff = { src, at: Date.now(), from };
    sessionStorage.setItem(KEY, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

/** Süresi dolmamış aktarımı SİLMEDEN oku. */
export function peekCvPhotoHandoff(now = Date.now()): CvPhotoHandoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<CvPhotoHandoff>;
    if (typeof v.src !== "string" || !v.src.startsWith("data:image/") || typeof v.at !== "number") {
      sessionStorage.removeItem(KEY);
      return null;
    }
    if (now - v.at > CV_HANDOFF_TTL_MS) {
      sessionStorage.removeItem(KEY);
      return null;
    }
    return { src: v.src, at: v.at, from: typeof v.from === "string" ? v.from : "basvuru-fotografi-hazirla" };
  } catch {
    return null;
  }
}

const CHANNEL = "nb-cv-photo";

/**
 * CV başka sekmede AÇIKSA fotoğrafı doğrudan oraya yollar (hiçbir yere yazılmaz).
 * CV sekmesi alındı yanıtı verirse true; 700 ms içinde yanıt yoksa false.
 */
export function sendPhotoToOpenCv(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof BroadcastChannel === "undefined") return resolve(false);
    const ch = new BroadcastChannel(CHANNEL);
    const id = Math.random().toString(36).slice(2);
    const finish = (ok: boolean) => {
      window.clearTimeout(t);
      ch.close();
      resolve(ok);
    };
    const t = window.setTimeout(() => finish(false), 700);
    ch.onmessage = (e: MessageEvent) => {
      if (e.data?.type === "ack" && e.data.id === id) finish(true);
    };
    ch.postMessage({ type: "photo", id, src });
  });
}

/** CV açıkken, hazırlanan fotoğrafı başka sekmeden almak için dinler. Dönüş: dinlemeyi bırak. */
export function listenCvPhoto(onPhoto: (src: string) => void): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const ch = new BroadcastChannel(CHANNEL);
  ch.onmessage = (e: MessageEvent) => {
    const d = e.data;
    if (d?.type === "photo" && typeof d.src === "string" && d.src.startsWith("data:image/")) {
      onPhoto(d.src);
      ch.postMessage({ type: "ack", id: d.id });
    }
  };
  return () => ch.close();
}

export function clearCvPhotoHandoff(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* yoksay */
  }
}
