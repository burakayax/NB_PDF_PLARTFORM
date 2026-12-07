/**
 * YouTube Shorts BAŞLIKLARI — izleyicinin derdini söyleyen kısa cümleler.
 *
 * NEDEN: Katalogdaki başlık "Araç adı: ne yapar" biçiminde ve araç tanıtımı gibi okunuyor
 * ("PDF → Excel: Tabloları hesaplanabilir Excel sayfasına aktarın"). Shorts akışında izleyiciyi
 * durduran şey araç adı değil, kendi sorunu. Burada her araç için kısa bir sorun/vaat cümlesi var.
 *
 * KURAL: Yalnızca kataloğun başlığında ve `tool-reel-about.ts` açıklamasında zaten DOĞRULANMIŞ
 * olan şeyi söyle; yeni iddia (süre, oran, "ücretsiz" gibi) ekleme. Her katalog satırının bir
 * karşılığı olmalı (test denetler). Başlık 100 karakteri aşamaz (YouTube sınırı).
 */
export const TOOL_REEL_YOUTUBE_TITLES: Record<string, string> = {
  compress: "“Dosya çok büyük” hatası mı alıyorsun? PDF'i küçült",
  merge: "Birkaç PDF'i tek dosyada toplamanın en kolay yolu",
  "cv-olustur": "CV'ni sıfırdan tasarlamadan dakikalar içinde hazırla",
  "grayscale-pdf": "Renkli PDF'i siyah-beyaza çevir, renkli mürekkepten tasarruf et",
  "flatten-pdf": "Gönderdiğin PDF karşıda kaymasın: formu sabitle",
  "pdf-to-word": "PDF'te bir şeyi değiştirmen mi gerek? Word'e çevir",
  "pdf-to-excel": "PDF'teki tabloyu elle Excel'e yazma, aktar",
  "pdf-to-ppt": "Elinde yalnızca PDF sunum mu var? Slaytlara çevir",
  "word-to-pdf": "Word dosyan karşıda kaymasın: PDF'e çevir",
  "excel-to-pdf": "Excel tablonu bozulmadan gönder: PDF yap",
  "ppt-to-pdf": "Sunumun her cihazda aynı görünsün: PDF yap",
  "pdf-to-text": "PDF'teki tüm yazıyı düz metin olarak al",
  "pdf-to-pdfa": "Kurum PDF/A mı istiyor? Dosyanı arşiv biçimine çevir",
  "deskew-pdf": "Eğri taranmış sayfaları tek tıkla düzelt",
  "repair-pdf": "PDF açılmıyor mu? Bozulmuş dosyayı kurtarmayı dene",
  "extract-images": "PDF'teki tüm fotoğrafları ayrı dosya olarak al",
  "resize-pdf": "PDF'i A4, A5 ya da Letter boyutuna getir",
  "flip-pdf": "PDF sayfalarını ayna gibi çevir",
  encrypt: "PDF'ini parolayla koru, izinleri sen belirle",
  "unlock-pdf": "Parolasını bildiğin PDF'in kilidini aç",
  "pdf-to-image": "PDF'in her sayfasını ayrı fotoğraf olarak kaydet",
  "image-to-pdf": "Fotoğraflarını sıralayıp tek PDF'te topla",
  "alternate-mix-pdf": "Çift taraflı mı taradın? İki PDF'i sırayla birleştir",
  "gorsel-sikistir": "Fotoğraf boyutu çok mu büyük? Hedef boyuta küçült",
  "resim-donusturucu": "Fotoğraf açılmıyor mu? Uzantısını değiştir",
  "fotograflari-birlestirme": "Birkaç fotoğrafı tek görselde birleştir",
  "resimden-yaziya-cevir": "Fotoğraftaki yazıyı yeniden yazma: metne çevir",
  "exif-silme": "Paylaşmadan önce fotoğraftaki konumu sil",
  "gorsel-boyutlandir": "Fotoğrafı istediğin ölçüye getir",
  "udf-to-pdf": "UYAP'tan inen .udf dosyasını program kurmadan PDF yap",
  "html-to-pdf": "Bir web sayfasını olduğu gibi PDF'e al",
  "ustveri-temizle": "Göndermeden önce PDF'teki yazar ve konum izlerini sil",
  "form-doldur": "PDF formunu cihazında doldur",
  "taranmis-pdf-ocr": "Taranmış PDF'teki yazıyı okunabilir metne çevir",
  "aranabilir-pdf": "Taranmış belgede Ctrl+F ile arama yap",
  "split": "Uzun PDF'in tamamını gönderme: gereken sayfaları ayır",
  "rotate-pdf": "PDF'in bazı sayfaları yan mı duruyor? Döndür",
  "delete-pages": "PDF'teki fazla sayfaları baştan hazırlamadan sil",
  "organize-pdf": "PDF sayfaları karışmış mı? İstediğin sıraya diz",
  "belge-tara": "Tarayıcın yok mu? Belgeyi telefonla PDF yap",
  "pdf-imzala": "İmzalamak için yazdırıp tarama: PDF'e imzanı ekle",
  "pdf-yorumla": "Görüşünü ayrı mesajla anlatma: PDF'in üstüne not düş",
  "pdf-kesit-al": "PDF'ten tek bir tabloyu görsel olarak al",
  "pdf-qr-ekle": "Uzun adresi yazdırma: PDF'e QR kod ekle",
  "pdf-birlestir-icindekiler": "Birleştirdiğin dosyada aranan bulunsun: içindekiler ekle",
  "sayfa-duzeni": "Her sayfaya ayrı kâğıt harcama: tek yaprağa diz",
  "pdf-to-udf": "Elinde PDF var, UDF mi isteniyor? Çevir",
  "word-to-udf": "Dilekçen Word'de, istenen UDF: dönüştür",
  "udf-to-word": "UDF'de düzeltme mi lazım? Word'e çevir",
  "udf-viewer": "UDF dosyası açılmıyor mu? Program kurmadan oku",
  "image-to-udf": "Evrak fotoğraflarını tek UDF dosyası yap",
  "txt-to-pdf": "Düz metin dosyanı derli toplu bir PDF yap",
  "markdown-to-pdf": "Markdown notlarını okunur bir PDF yap",
  "rtf-to-pdf": "Eski RTF dosyan karşıda açılsın: PDF yap",
  "odt-to-pdf": "ODT dosyan açılmıyor mu? PDF yap",
  "epub-to-pdf": "EPUB açılmıyor mu? PDF'e çevir",
  "pdf-to-epub": "Telefonda PDF okumak yorucu mu? EPUB yap",
  "pdf-to-markdown": "PDF'teki metni notlarına Markdown olarak taşı",
  "e-basvuru-uyumluluk": "Başvuru dosyan reddedilmeden önce kontrol et",
  "dilekce-sablonlari": "Dilekçeye nereden başlayacağını bilmiyor musun?",
  "kimlik-karti-tek-sayfa": "Kimliğin önü ve arkası tek sayfada olsun",
  "tiff-to-pdf": "TIFF dosyası telefonda açılmıyor mu? PDF yap",
  "pdf-ust-alt-bilgi": "Dağılan rapor sayfaları karışmasın: üst-alt bilgi ekle",
  "pdf-sesli-oku": "Okuyacak hâlin yoksa PDF'ini dinle",
  "ai-fotograf-studyosu": "Fotoğrafını cihazından çıkarmadan düzenle",
  "watermark": "Taslağın başkasının sanılmasın: filigran ekle",
  "page-numbers": "“Kaçıncı sayfa?” sorusu bitsin: numara ekle",
  "pdf-yatay-yap": "Dikey sayfa ekranda küçücük mü? Yatay yap",
  "hassas-veri-gizle": "Siyah kutu yazıyı silmez: bilgiyi gerçekten kaldır",
  "pdf-duzenle": "Tek yanlış için belgeyi baştan hazırlama: düzenle",
  "imza-iste": "İmzalayacak kişi uzakta mı? E-postayla imza iste",
  "pdf-ozetle": "40 sayfayı okumadan önce özetini gör",
  "pdf-sohbet": "Sayfa çevirme: PDF'ine sorunu sor",
  "pdf-ceviri": "Yabancı PDF'i kendi dilinde oku",
  "pdf-sinav-olustur": "Sınav yarın mı? Ders notundan soru çıkar",
  "pdf-karsilastir": "“Ufak değişiklik” yaptık dediler: gerçekte ne değişti?",
  "pdf-veri-cikar": "Faturayı elle tabloya yazma: verisini çıkar",
  "ai-toplu-islem": "Biriken PDF'leri tek tek açma",
  "sozlesme-denetci": "İmzalamadan önce sözleşmedeki riskleri gör",
};

/** Aracın YouTube başlığı; tanımlı değilse null (çağıran katalog başlığına düşer). */
export function youtubeTitleFor(toolId: string | undefined | null): string | null {
  if (!toolId) return null;
  return TOOL_REEL_YOUTUBE_TITLES[toolId] ?? null;
}
