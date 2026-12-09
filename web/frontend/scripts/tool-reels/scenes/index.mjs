/**
 * Videosu hazır olan araçlar. Her araç için `<id>.html` (sahne) + bir müzik gerekir
 * (`sounds.mjs` içinde elle yazılmış parça ya da `muzik.mjs` → `PARCALAR` satırı).
 *
 * `processing`, videodaki gizlilik anlatımının hangi söze göre yazıldığıdır; üretimde
 * `src/content/toolProcessing.mjs` ile karşılaştırılır ve uyuşmazsa video ÜRETİLMEZ.
 *   device → "cihazından çıkmaz" (yalnız koşulsuz cihazda çalışan araç)
 *   server → "dosyan bize gelir, iş bitince bizden silinir"
 *   none   → videoda dosyanın nerede işlendiğine dair söz yok (koşullu ya da karma çalışan araçlar)
 *   ai-text → "PDF dosyan sende kalır, yapay zekâya yalnızca metni gider" (tabloda ai olan araçlar)
 *   ai-file → yapay zekâ aracı ama PDF'in kendisi de bize gelir: "iş bitince bizden silinir".
 *             pdf-ceviri böyle: sayfa düzenini korumak için PDF çözümleme ve yazma ucuna yüklenir.
 *   onayliNot → tablodaki not cihazda çalışmayı doğruluyorsa notun birebir kopyası.
 *
 * API tarafındaki liste (`web/api/src/modules/social/tool-reel-scenes.ts`) bununla aynı olmalıdır.
 */

export const SCENES = {
  "udf-to-pdf": { processing: "device" },
  "gorsel-sikistir": { processing: "device" },
  "aranabilir-pdf": { processing: "device" },
  "pdf-to-excel": { processing: "server" },
  compress: { processing: "server" },
  "grayscale-pdf": { processing: "server" },
  "pdf-to-word": { processing: "server" },
  "pdf-to-ppt": { processing: "server" },
  "word-to-pdf": { processing: "server" },
  "excel-to-pdf": { processing: "server" },
  "ppt-to-pdf": { processing: "server" },
  "pdf-to-text": { processing: "server" },
  "pdf-to-pdfa": { processing: "server" },
  "deskew-pdf": { processing: "server" },
  "repair-pdf": { processing: "server" },
  "extract-images": { processing: "server" },
  "resize-pdf": { processing: "server" },
  "flip-pdf": { processing: "server" },
  encrypt: { processing: "server" },
  "unlock-pdf": { processing: "server" },
  "pdf-to-image": { processing: "server" },
  "alternate-mix-pdf": { processing: "server" },
  "gorsel-boyutlandir": { processing: "device" },
  "ustveri-temizle": { processing: "device" },
  "form-doldur": { processing: "device" },
  "taranmis-pdf-ocr": { processing: "device" },
  merge: { processing: "none" },
  "image-to-pdf": { processing: "none" },
  "cv-olustur": { processing: "none" },
  "html-to-pdf": { processing: "none" },
  split: { processing: "none" },
  "rotate-pdf": { processing: "none" },
  "delete-pages": { processing: "none" },
  "organize-pdf": { processing: "none" },
  "belge-tara": { processing: "none" },
  "pdf-imzala": { processing: "device" },
  "pdf-yorumla": { processing: "device" },
  "pdf-kesit-al": { processing: "device" },
  "pdf-qr-ekle": { processing: "device" },
  "pdf-birlestir-icindekiler": { processing: "device" },
  "sayfa-duzeni": { processing: "device" },
  "pdf-to-udf": { processing: "device" },
  "word-to-udf": { processing: "device" },
  "udf-to-word": { processing: "device" },
  "udf-viewer": { processing: "device" },
  "image-to-udf": { processing: "device" },
  "txt-to-pdf": { processing: "device" },
  "markdown-to-pdf": { processing: "device" },
  "rtf-to-pdf": { processing: "device" },
  "odt-to-pdf": { processing: "device" },
  "epub-to-pdf": { processing: "device" },
  "pdf-to-epub": { processing: "device" },
  "pdf-to-markdown": { processing: "device" },
  "e-basvuru-uyumluluk": { processing: "device" },
  "dilekce-sablonlari": { processing: "device" },
  "kimlik-karti-tek-sayfa": { processing: "device", onayliNot: "Kimlik fotoğrafı yalnızca tarayıcıda işlenir; sunucuya gönderilmez" },
  "tiff-to-pdf": { processing: "device" },
  "pdf-ust-alt-bilgi": { processing: "device" },
  "pdf-sesli-oku": { processing: "device", onayliNot: "Yapay zekâ sesi tarayıcıda çalışır; metin sunucuya gönderilmez" },
  "ai-fotograf-studyosu": { processing: "device", onayliNot: "Yapay zekâ modelleri tarayıcıda çalışır; fotoğraf cihazdan çıkmaz" },
  watermark: { processing: "server" },
  "page-numbers": { processing: "server" },
  "pdf-yatay-yap": { processing: "server" },
  "pdf-tablo-buyut": { processing: "server" },
  "hassas-veri-gizle": { processing: "server" },
  "pdf-duzenle": { processing: "server" },
  "imza-iste": { processing: "none" },
  "pdf-ozetle": { processing: "ai-text" },
  "pdf-sohbet": { processing: "ai-text" },
  "pdf-ceviri": { processing: "ai-file" },
  "pdf-sinav-olustur": { processing: "ai-text" },
  "pdf-karsilastir": { processing: "ai-text" },
  "pdf-veri-cikar": { processing: "ai-text" },
  "ai-toplu-islem": { processing: "ai-text" },
  "sozlesme-denetci": { processing: "ai-text" },
  "resim-donusturucu": { processing: "device" },
  "fotograflari-birlestirme": { processing: "device" },
  "resimden-yaziya-cevir": { processing: "device" },
  "exif-silme": { processing: "device" },
  "basvuru-fotografi-hazirla": { processing: "device" },
  "qr-kod-olusturma": { processing: "device" },
  "resim-buyutme": { processing: "device" },
  "fotograf-kirpma": { processing: "device" },
  "fotograf-dondurme": { processing: "device" },
  "online-fotograf-duzenleme": { processing: "device" },
  "resme-yazi-ekleme": { processing: "device" },
  "resme-cerceve-ekleme": { processing: "device" },
  "resme-filigran-ekleme": { processing: "device" },
  "fotograf-bulaniklastirma": { processing: "device" },
  "fotograf-kolaji-yapma": { processing: "device" },
  "youtube-kucuk-resim-yapma": { processing: "device" },
  "exif-goruntuleyici": { processing: "device" },
  "fotografi-yuvarlak-yapma": { processing: "device" },
  "fotograftan-gif-yapma": { processing: "device" },
  "instagram-fotograf-bolme": { processing: "device" },
  "toplu-resim-boyutlandirma": { processing: "device" },
  "raw-jpg-cevirme": { processing: "device" },
  "fotograf-baski-boyutu": { processing: "device" },
  "vesikalik-fotograf-baski-sayfasi": { processing: "device" },
  "seffaf-imza-yapma": { processing: "device" },
  "toplu-dosya-adi-degistirme": { processing: "device" },
  "fotografa-telif-hakki-ekleme": { processing: "device" },
  "resimden-renk-bulma": { processing: "device" },
  "kontak-sayfasi": { processing: "device" },
  "resim-dpi-degistirme": { processing: "device" },
  "resim-baski-kalitesi-kontrol": { processing: "device" },
  "kupa-baski-hazirlama": { processing: "device" },
  "magnet-baski-sayfasi": { processing: "device" },
  "tasma-payi-verme": { processing: "device" },
  "belge-fotografi-duzeltme": { processing: "device" },
  "urun-fotografi-hazirlama": { processing: "device" },
};

/**
 * Sahnesi yazılmış ama YAYINA ALINMAYAN araçlar. Neden giderilmeden `SCENES` listesine taşınmaz.
 *   flatten-pdf → araç, doldurulan form yazılarını ve işaret kutusunu sayfaya işlemeden siliyor.
 */
export const BEKLEYEN_SAHNELER = ["flatten-pdf"];

/** Aynı sahnenin üç sürümü; yalnız kapanıştaki yönlendirme satırı farklıdır. */
export const LINK_LINES = {
  profile: "Bağlantı profilde", // Instagram + TikTok
  caption: "Bağlantı açıklamada", // YouTube
  comment: "Bağlantı yorumlarda", // Facebook
};

/** Kapanıştaki araç vitrininin uzunluğu (sn). Sürümler yalnız bu bölümde ayrışır. */
export const OUTRO_SECONDS = 5.5;

/** Dosyanın nerede işlendiğine dair söz sayılan kalıplar; `none` sahnelerinde bulunamaz. */
export const PRIVACY_CLAIMS = [/cihazından çıkmaz/i, /sadece sende kalır/i, /bizden silinir/i, /bize gelir/i];

/** Videoda ASLA geçmeyecek sözler (README.md → kurallar). */
export const BANNED_PHRASES = [
  /sunucu/i,
  /göremeyiz/i,
  /kimse göremez/i,
  /bize gelmi/i,
  /24 saat/i,
  /%\s*100\s*güven/i,
  /\d+\s?MB['’]?(a|ı|tan)?\s+(kadar|sınır|limit|üstü)/i,
];

/** Sahnenin gizlilik anlatımı aracın gerçek çalışma biçimiyle uyuşuyor mu? Uyuşmuyorsa nedeni döner. */
export function processingMismatch(id, toolRows) {
  const scene = SCENES[id];
  const row = toolRows.find((t) => t.id === id);
  if (!scene) return `${id}: sahne tanımlı değil`;
  if (!row) return `${id}: araç işleme tablosunda yok`;
  if (scene.processing === "none") return null;
  const beklenen = scene.processing.startsWith("ai-") ? "ai" : scene.processing;
  if (row.where !== beklenen) return `${id}: sahne "${scene.processing}" diyor, araç "${row.where}" çalışıyor`;
  if (scene.processing === "device" && (row.noteTr ?? "") !== "" && row.noteTr !== scene.onayliNot) {
    return `${id}: araç koşullu olarak cihazda çalışıyor ("${row.noteTr}"); videoda koşulsuz söz verilemez`;
  }
  return null;
}
