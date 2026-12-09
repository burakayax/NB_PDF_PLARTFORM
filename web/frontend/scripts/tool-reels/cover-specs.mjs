/**
 * Araç videosu kapaklarının (Reels/Shorts) araç başına metni ve tasarım yönü.
 *
 * Tasarım dilleri `scripts/lib/cover-designs.mjs` içinde: poster, steps, dark, grid, split. Dağılım
 * bilerek karışık tutulur: profil ızgarasında yan yana duran kapaklar birbirine benzemesin.
 *
 * KELİME OYUNU KURALI: büyük harfli iri yazı + küçük harfli, daha küçük anahtar kelime ("BÜYÜK PDF'İ" / küçült).
 * İÇERİK KURALI: yalnızca aracın gerçek yaptığını söyle (araç kataloğu ve senaryo metinleri). Rakam örnekse "Örnek" yazılır.
 *
 * YENİ ARAÇ: buraya bir satır ekle; eklenmezse `generate-reel-covers.mjs` senaryo başlığından sade bir poster üretir.
 */

const step = (a, b, c) => [a, b, c];

export const COVER_SPECS = {
  // ── Poster ──
  compress: { design: "poster", lines: ["BÜYÜK", "PDF'İ"], word: "küçült", ba: ["48 MB", "6 MB"] },
  merge: { design: "poster", lines: ["ÇOK", "PDF"], word: "tek dosya yap", icon: "merge", sub: "Birden çok PDF'i tek dosyada topla" },
  "flatten-pdf": { design: "poster", lines: ["KAYAN", "FORM"], word: "sabitle", icon: "layers", sub: "Formu sabitle, değiştirilemez yap" },
  "pdf-to-text": { design: "poster", lines: ["PDF'TEKİ", "YAZI"], word: "düz metin", icon: "text", sub: "Belgedeki yazıyı düz metin olarak al" },
  "resize-pdf": { design: "poster", lines: ["SAYFA", "BOYUTU"], word: "sen seç", icon: "resize", sub: "Sayfaları A4, A5 ya da Letter yap" },
  "flip-pdf": { design: "poster", lines: ["SAYFAYI", "ÇEVİR"], word: "ayna gibi", icon: "flip", sub: "Sayfaları ayna gibi çevir" },
  encrypt: { design: "poster", lines: ["GİZLİ", "BELGE"], word: "parolayla koru", icon: "lock", sub: "Belgeyi parolayla koru" },
  "repair-pdf": { design: "poster", lines: ["AÇILMAYAN", "PDF"], word: "kurtar", icon: "tool", sub: "Açılmayan dosyayı kurtar" },
  "extract-images": { design: "poster", lines: ["PDF'TEKİ", "GÖRSELİ"], word: "çıkar", icon: "image", sub: "Belgedeki fotoğrafları ayrı dosya yap" },
  "html-to-pdf": { design: "poster", lines: ["WEB", "SAYFASI"], word: "PDF'e al", icon: "globe", sub: "Web sayfasını olduğu gibi PDF'e al" },
  "gorsel-boyutlandir": { design: "poster", lines: ["FOTOĞRAF", "BOYUTU"], word: "ölçüye getir", icon: "resize", sub: "Fotoğrafı istediğin ölçüye getir" },

  // ── Koyu premium ──
  "pdf-to-word": { design: "dark", l1: "PDF'i", l2: "Word'e çevir", from: "PDF", to: "W", caption: "Düzenlenebilir Word belgesine çevir" },
  "pdf-to-excel": { design: "dark", l1: "Tablo", l2: "Excel'e geçsin", from: "PDF", to: "X", caption: "Tabloları hesaplanabilir Excel'e aktar" },
  "pdf-to-ppt": { design: "dark", l1: "Sayfalar", l2: "slayt olsun", from: "PDF", to: "P", caption: "Sayfaları düzenlenebilir slaytlara çevir" },
  "word-to-pdf": { design: "dark", l1: "Word'ü", l2: "PDF yap", from: "W", to: "PDF", caption: "Herkesin açabildiği PDF yap" },
  "excel-to-pdf": { design: "dark", l1: "Tabloyu", l2: "PDF yap", from: "X", to: "PDF", caption: "Tabloyu bozmadan PDF yap" },
  "ppt-to-pdf": { design: "dark", l1: "Sunumu", l2: "PDF yap", from: "P", to: "PDF", caption: "Her cihazda aynı görünen PDF" },
  "pdf-to-pdfa": { design: "dark", l1: "Arşive", l2: "uygun PDF", from: "PDF", to: "PDF/A", caption: "Kurumların istediği arşiv biçimi" },
  "udf-to-pdf": { design: "dark", l1: "UYAP belgesi", l2: "PDF olsun", from: "UDF", to: "PDF", caption: "Program kurmadan PDF yap" },

  // ── Adım adım ──
  "cv-olustur": {
    design: "steps", top: "3 adımda", hl: "CV'n hazır",
    steps: [step("Şablon seç", "30 hazır şablondan birini seç", "list"), step("Bilgilerini gir", "CV'n yanında canlı oluşsun", "edit"), step("Kontrol et, indir", "ATS röntgeni + PDF olarak indir", "check")],
  },
  "image-to-pdf": {
    design: "steps", top: "Fotoğrafları", hl: "tek PDF yap",
    steps: [step("Görselleri seç", "Birden çok fotoğraf ekleyebilirsin", "image"), step("PDF'e çevir", "Hepsi tek dosyada toplanır", "layers"), step("Dosyayı indir", "Hazır PDF'i kaydet ya da paylaş", "check")],
  },
  "form-doldur": {
    design: "steps", top: "Çıktı almadan", hl: "formu doldur",
    steps: [step("Formu aç", "PDF formunu seç", "word"), step("Alanları doldur", "Bilgisayarında yaz", "edit"), step("PDF'i indir", "Doldurulmuş hâlini kaydet", "check")],
  },
  "taranmis-pdf-ocr": {
    design: "steps", top: "Taranmış sayfa", hl: "metne dönsün",
    steps: [step("Taranmış PDF'i seç", "Yazısı resim olan belge", "scan"), step("Yazı okunsun", "OCR ile metin tanınır", "search"), step("Metni al", "Seçilebilir, kopyalanabilir yazı", "text")],
  },
  "aranabilir-pdf": {
    design: "steps", top: "Taranmış belgede", hl: "Ctrl+F çalışsın",
    steps: [step("Taranmış PDF'i seç", "Aranamayan belgeni yükle", "scan"), step("Yazı tanınsın", "Sayfalardaki metin okunur", "search"), step("Aranabilir PDF'i indir", "Artık Ctrl+F ile ara", "check")],
  },
  "alternate-mix-pdf": {
    design: "steps", top: "İki PDF'i", hl: "sırayla karıştır",
    steps: [step("İki PDF seç", "Sayfaları serpiştirilecek belgeler", "word"), step("Sırayla birleşsin", "Birinden bir, ötekinden bir sayfa", "shuffle"), step("Tek PDF indir", "Sonuç tek dosyada", "check")],
  },
  "gorsel-sikistir": {
    design: "steps", top: "Fotoğrafı", hl: "küçült",
    steps: [step("Fotoğrafı seç", "Birden çok görsel olabilir", "image"), step("Boyutu küçült", "Kaliteyi koruyarak sıkıştır", "compress"), step("İndir", "Küçülmüş hâlini kaydet", "check")],
  },

  // ── Özellik ızgarası (aracı vurgular) ──
  "unlock-pdf": { design: "grid", l1: "Parolasını bildiğin", l2: "PDF'in kilidini aç", toolIcon: "unlock", toolLabel: "Şifre Kaldır" },
  "ustveri-temizle": { design: "grid", l1: "Belgenin gizli", l2: "izlerini sil", toolIcon: "eraser", toolLabel: "Üstveri Temizle" },
  "deskew-pdf": { design: "grid", l1: "Eğri taranmış", l2: "sayfayı düzelt", toolIcon: "rotate", toolLabel: "Eğri Düzelt" },
  "pdf-to-image": { design: "grid", l1: "Her sayfa", l2: "bir fotoğraf olsun", toolIcon: "image", toolLabel: "PDF'den Görsel" },

  // ── Fotoğraf araçları (2026-12) ──
  "resim-donusturucu": { design: "dark", l1: "Fotoğraf açılmıyor mu?", l2: "Uzantısını değiştir", from: "HEIC", to: "JPG", caption: "JPG, PNG, WebP, AVIF ve daha fazlasına çevir" },
  "fotograflari-birlestirme": { design: "poster", lines: ["ÇOK", "FOTOĞRAF"], word: "tek görsel", hero: "merge", icon: "merge", sub: "Alt alta ya da yan yana birleştir" },
  "resimden-yaziya-cevir": { design: "steps", hero: "ocr", top: "Resimdeki yazıyı", hl: "metne çevir", steps: [step("Fotoğrafı ekle", "Not, belge ya da ekran görüntüsü", "image"), step("Yazıyı oku", "Türkçe ve İngilizce okunur", "search"), step("Kopyala", "Metni istediğin yere yapıştır", "check")] },
  "exif-silme": { design: "grid", hero: "shield", l1: "Paylaşmadan önce", l2: "konumu sil", toolIcon: "eraser", toolLabel: "EXIF ve Konum Bilgisi Silme" },

  "basvuru-fotografi-hazirla": { design: "steps", hero: "photo", top: "Başvuru fotoğrafın", hl: "ölçüye uysun", steps: [step("Kurumu seç", "ÖSYM, vize, kimlik ya da CV", "list"), step("Yüzünü ortala", "Çerçeveyi kaydır", "image"), step("Hazır, indir", "Ölçüyü araç ayarlar", "check")] },
  "qr-kod-olusturma": { design: "dark", l1: "Wi-Fi şifresini", l2: "her gün söyleme", from: "şifre", to: "QR", caption: "Ağ adını yaz, QR kodu masaya koy" },
  "resim-buyutme": { design: "dark", l1: "Küçük logoyu", l2: "kareli çıkmadan büyüt", from: "1×", to: "4×", caption: "2, 3 ya da 4 kat büyüt; kenarlar net kalsın" },

  "fotograf-kirpma": { design: "poster", hero: "photo", lines: ["FOTOĞRAFI", "KIRP"], word: "yalnız sen", icon: "crop", sub: "Kare, 4:5 ya da 9:16 hazır oran" },
  "fotograf-dondurme": { design: "poster", hero: "photo", lines: ["YAN ÇIKAN", "FOTOĞRAF"], word: "doğrult", icon: "rotate", sub: "90 derece çevir ya da ayna gibi döndür" },
  "online-fotograf-duzenleme": { design: "grid", hero: "photo", l1: "Soluk fotoğrafı", l2: "canlandır", toolIcon: "edit", toolLabel: "Online Fotoğraf Düzenleme" },
  "resme-yazi-ekleme": { design: "grid", hero: "photo", l1: "Fotoğrafa", l2: "başlık yaz", toolIcon: "edit", toolLabel: "Resme Yazı Ekleme" },
  "resme-cerceve-ekleme": { design: "poster", hero: "photo", lines: ["FOTOĞRAFA", "ÇERÇEVE"], word: "polaroid", icon: "image", sub: "Polaroid, çift çizgili ya da gölgeli çerçeve" },
  "resme-filigran-ekleme": { design: "grid", hero: "photo", l1: "Fotoğrafın", l2: "çalınmasın", toolIcon: "drop", toolLabel: "Resme Filigran Ekleme" },
  "fotograf-bulaniklastirma": { design: "grid", hero: "photo", l1: "Plakayı ve numarayı", l2: "paylaşmadan gizle", toolIcon: "eyeoff", toolLabel: "Fotoğraf Bulanıklaştırma" },
  "fotograf-kolaji-yapma": { design: "poster", hero: "photo", lines: ["ALTI", "FOTOĞRAF"], word: "tek görsel", icon: "layers", sub: "Hazır yerleşimle kolaj yap" },
  "youtube-kucuk-resim-yapma": { design: "grid", hero: "photo", l1: "Videon için", l2: "küçük resim yap", toolIcon: "image", toolLabel: "YouTube Küçük Resim Yapma" },

  "exif-goruntuleyici": { design: "poster", hero: "photo", lines: ["FOTOĞRAF", "NEREDE"], word: "çekildi", icon: "search", sub: "Cihaz, tarih, ayar ve konum bilgisi" },
  "fotografi-yuvarlak-yapma": { design: "grid", hero: "photo", l1: "Profil fotoğrafın", l2: "yuvarlak olsun", toolIcon: "image", toolLabel: "Fotoğrafı Yuvarlak Yapma" },
  "fotograftan-gif-yapma": { design: "poster", hero: "photo", lines: ["FOTOĞRAFLAR", "HAREKETLENSİN"], word: "GIF", icon: "layers", sub: "Kare süresini seç, döngülü GIF al" },
  "instagram-fotograf-bolme": { design: "grid", hero: "photo", l1: "Tek fotoğraf", l2: "kaydırdıkça aksın", toolIcon: "split", toolLabel: "Instagram Fotoğraf Bölme" },
  "toplu-resim-boyutlandirma": { design: "poster", hero: "photo", lines: ["YÜZ", "FOTOĞRAF"], word: "tek seferde", icon: "layers", sub: "Küçült, çevir, filigranla; tek ZIP" },
  "raw-jpg-cevirme": { design: "grid", hero: "photo", l1: "RAW dosyayı", l2: "JPG olarak al", toolIcon: "image", toolLabel: "RAW JPG Çevirme" },
  "fotograf-baski-boyutu": { design: "poster", hero: "photo", lines: ["FOTOĞRAF", "BASKIYA"], word: "hazır", icon: "image", sub: "10×15, 13×18, A4 için 300 DPI" },
  "vesikalik-fotograf-baski-sayfasi": { design: "grid", hero: "photo", l1: "Tek vesikalık,", l2: "bir sayfa dolusu", toolIcon: "list", toolLabel: "Vesikalık Fotoğraf Baskı Sayfası" },
  "seffaf-imza-yapma": { design: "poster", hero: "photo", lines: ["İMZAN", "ŞEFFAF"], word: "PNG", icon: "edit", sub: "Kâğıdı sil, imzayı belgeye koy" },

  "toplu-dosya-adi-degistirme": { design: "grid", hero: "photo", l1: "IMG_4821 değil", l2: "tatil-001 olsun", toolIcon: "list", toolLabel: "Toplu Dosya Adı Değiştirme" },
  "fotografa-telif-hakki-ekleme": { design: "poster", hero: "photo", lines: ["FOTOĞRAF", "KİMİN"], word: "senin", icon: "edit", sub: "Adını ve telif notunu dosyaya yaz" },
  "resimden-renk-bulma": { design: "grid", hero: "photo", l1: "Bu renk", l2: "hangi kod?", toolIcon: "drop", toolLabel: "Resimden Renk Bulma" },
  "kontak-sayfasi": { design: "poster", hero: "photo", lines: ["YÜZLERCE", "FOTOĞRAF"], word: "tek sayfada", icon: "table", sub: "Adlarıyla birlikte A4 PDF" },
  "resim-dpi-degistirme": { design: "grid", hero: "photo", l1: "Matbaa", l2: "300 DPI istiyor", toolIcon: "hash", toolLabel: "Resim DPI Değiştirme" },
  "resim-baski-kalitesi-kontrol": { design: "poster", hero: "photo", lines: ["BASINCA", "NASIL"], word: "görünecek", icon: "search", sub: "Net, iyi ya da bulanık: önceden gör" },
  "kupa-baski-hazirlama": { design: "grid", hero: "photo", l1: "Fotoğraflı kupa", l2: "ölçüsünde olsun", toolIcon: "image", toolLabel: "Kupa ve Magnet Baskı Hazırlama" },
  "magnet-baski-sayfasi": { design: "poster", hero: "photo", lines: ["TEK KÂĞIT", "ÇOK"], word: "magnet", icon: "layers", sub: "Kesim işaretli baskı sayfası" },
  "tasma-payi-verme": { design: "grid", hero: "photo", l1: "Kesimde", l2: "beyaz kenar yok", toolIcon: "crop", toolLabel: "Taşma Payı Ekleme" },
  "belge-fotografi-duzeltme": { design: "poster", hero: "photo", lines: ["EĞRİ", "BELGE"], word: "dümdüz", icon: "crop", sub: "Dört köşeyi işaretle, düzelsin" },
  "urun-fotografi-hazirlama": { design: "grid", hero: "photo", l1: "Ürünün", l2: "vitrine hazır", toolIcon: "image", toolLabel: "Ürün Fotoğrafı Hazırlama" },

  // ── Henüz video senaryosu olmayan araçlar ──
  // Kimlik = site araç sayfası adı. Video eklenirken katalog kimliği farklıysa (ör. merge / merge-pdf) satır kopyalanır.
  // Metinler aracın adından ve bilinen davranışından türetildi; yapay zekâ araçlarında iddia kasıtlı olarak genel tutuldu.
  "split-pdf": { design: "poster", lines: ["UZUN", "PDF"], word: "böl", icon: "split", sub: "İstediğin sayfaları ayır" },
  "delete-pages": { design: "poster", lines: ["FAZLA", "SAYFA"], word: "sil", icon: "trash", sub: "Gereksiz sayfaları PDF'ten çıkar" },
  "rotate-pdf": { design: "poster", lines: ["YAN", "SAYFA"], word: "döndür", icon: "rotate", sub: "Sayfaları istediğin yöne çevir" },
  "organize-pdf": { design: "poster", lines: ["KARIŞIK", "SAYFA"], word: "sırala", icon: "list", sub: "Sayfaları yeniden düzenle" },
  "page-numbers": { design: "poster", lines: ["SAYFA", "NUMARASI"], word: "ekle", icon: "hash", sub: "PDF sayfalarına numara ekle" },
  watermark: { design: "poster", lines: ["BELGEYE", "FİLİGRAN"], word: "ekle", icon: "drop", sub: "PDF'e metin filigranı ekle" },
  "pdf-imzala": { design: "poster", lines: ["PDF'E", "İMZA"], word: "at", icon: "edit", sub: "Belgeyi cihazında imzala" },
  "imza-iste": { design: "poster", lines: ["İMZA", "İSTE"], word: "e-postayla", icon: "mail", sub: "Karşı tarafa imza isteği gönder" },
  "pdf-yorumla": { design: "poster", lines: ["PDF'E", "NOT"], word: "düş", icon: "message", sub: "Belgeyi işaretle, yorum ekle" },
  "pdf-kesit-al": { design: "poster", lines: ["SAYFADAN", "KESİT"], word: "al", icon: "crop", sub: "Sayfanın istediğin bölümünü kırp" },
  "pdf-duzenle": { design: "poster", lines: ["PDF'TEKİ", "YAZI"], word: "düzenle", icon: "edit", sub: "Belgedeki metni düzenle" },
  "hassas-veri-gizle": { design: "poster", lines: ["HASSAS", "VERİ"], word: "gizle", icon: "eyeoff", sub: "Belgedeki hassas bilgileri gizle" },
  "pdf-veri-cikar": { design: "poster", lines: ["PDF'TEN", "VERİ"], word: "çıkar", icon: "table", sub: "Belgedeki verileri al" },
  "belge-tara": {
    design: "steps", top: "Telefonunla", hl: "belge tara",
    steps: [step("Kamerayı aç", "Belgeyi çerçeveye al", "scan"), step("Kenarlar bulunsun", "Eğri çekim düzelir", "crop"), step("PDF'i kaydet", "Kaydet ya da paylaş", "check")],
  },
  "ai-fotograf-studyosu": {
    design: "steps", top: "Fotoğrafını", hl: "hazırla",
    steps: [step("Fotoğrafı seç", "Fotoğrafın tarayıcıdan çıkmaz", "image"), step("Düzenle", "Yapay zekâ cihazında çalışır", "edit"), step("İndir", "Hazır fotoğrafı kaydet", "check")],
  },
  "pdf-ozetle": { design: "dark", l1: "Uzun PDF'i", l2: "özetle", from: "PDF", to: "Özet", caption: "Yapay zekâ ile belgenin özetini al" },
  "pdf-sohbet": { design: "dark", l1: "PDF'inle", l2: "sohbet et", from: "PDF", to: "Soru", caption: "Belgene soru sor, yanıt al" },
  "pdf-ceviri": { design: "dark", l1: "PDF'i", l2: "çevir", from: "PDF", to: "Çeviri", caption: "Belgeyi başka bir dile çevir" },
  "pdf-karsilastir": { design: "dark", l1: "İki PDF'i", l2: "karşılaştır", from: "PDF 1", to: "PDF 2", caption: "Farkları tek bakışta gör" },
  "sozlesme-denetci": { design: "dark", l1: "Sözleşmeyi", l2: "denetle", from: "Sözleşme", to: "Rapor", caption: "Riskli maddeleri belgede işaretle" },
  "sayfa-duzeni": { design: "grid", l1: "Sayfa düzenini", l2: "sen belirle", toolIcon: "columns", toolLabel: "Sayfa Düzeni" },
  "ai-toplu-islem": { design: "grid", l1: "Çok dosya", l2: "tek seferde", toolIcon: "layers", toolLabel: "Toplu İşlem" },

  // ── Yeni video biçimiyle eklenenler ──
  split: { design: "poster", lines: ["UZUN", "PDF"], word: "böl", icon: "split", sub: "İstediğin sayfaları ayır" },
  "pdf-qr-ekle": { design: "poster", lines: ["PDF'E", "QR KOD"], word: "ekle", icon: "image", sub: "Bağlantıyı koda çevirip sayfaya yerleştir" },
  "pdf-birlestir-icindekiler": { design: "poster", lines: ["ÇOK", "DOSYA"], word: "içindekiler", icon: "list", sub: "Birleştir ve içindekiler sayfası ekle" },
  "pdf-yatay-yap": { design: "poster", lines: ["DİKEY", "SAYFA"], word: "yatay yap", icon: "rotate", sub: "Sayfayı yatay kâğıda yerleştir" },
  "pdf-tablo-buyut": { design: "poster", lines: ["KÜÇÜK", "TABLO"], word: "büyüt", icon: "resize", sub: "Tabloyu sayfaya doldur, yazılar iri olsun" },
  "pdf-sesli-oku": { design: "poster", lines: ["PDF'İ", "DİNLE"], word: "sesli oku", icon: "text", sub: "Belgedeki yazıyı sesli dinle" },
  "pdf-ust-alt-bilgi": { design: "poster", lines: ["HER", "SAYFAYA"], word: "bilgi ekle", icon: "hash", sub: "Üst ve alt bilgi yerleştir" },
  "kimlik-karti-tek-sayfa": { design: "poster", lines: ["KİMLİK", "ÖN ARKA"], word: "tek sayfa", icon: "layers", sub: "İki yüzü bir A4 sayfada topla" },
  "dilekce-sablonlari": { design: "poster", lines: ["DİLEKÇE", "ŞABLONU"], word: "doldur", icon: "edit", sub: "Şablonu seç, bilgilerini yaz" },
  "e-basvuru-uyumluluk": { design: "poster", lines: ["BAŞVURU", "DOSYASI"], word: "kontrol et", icon: "search", sub: "Yüklemeden önce dosyanı gözden geçir" },
  "pdf-sinav-olustur": { design: "dark", l1: "Ders notu", l2: "soru olsun", from: "PDF", to: "Test", caption: "Belgeden soru ve cevap anahtarı üret" },
  "pdf-to-udf": { design: "dark", l1: "PDF'i", l2: "UDF yap", from: "PDF", to: "UDF", caption: "PDF'ten UDF dosyası oluştur" },
  "word-to-udf": { design: "dark", l1: "Word'ü", l2: "UDF yap", from: "W", to: "UDF", caption: "Word belgesinden UDF oluştur" },
  "udf-to-word": { design: "dark", l1: "UDF'yi", l2: "Word'e çevir", from: "UDF", to: "W", caption: "UDF'yi Word belgesi olarak al" },
  "udf-viewer": { design: "dark", l1: "UDF'yi", l2: "aç ve oku", from: "UDF", to: "Göz", caption: "Program kurmadan görüntüle" },
  "image-to-udf": { design: "dark", l1: "Görseli", l2: "UDF yap", from: "JPG", to: "UDF", caption: "Görsel ve TIFF'ten UDF oluştur" },
  "txt-to-pdf": { design: "dark", l1: "Düz metni", l2: "PDF yap", from: "TXT", to: "PDF", caption: "TXT dosyasını sayfaya döktür" },
  "markdown-to-pdf": { design: "dark", l1: "Markdown'ı", l2: "PDF yap", from: "MD", to: "PDF", caption: "Başlık ve listelerle PDF al" },
  "rtf-to-pdf": { design: "dark", l1: "RTF'yi", l2: "PDF yap", from: "RTF", to: "PDF", caption: "RTF belgesinin metnini PDF yap" },
  "odt-to-pdf": { design: "dark", l1: "ODT'yi", l2: "PDF yap", from: "ODT", to: "PDF", caption: "ODT belgesinin metnini PDF yap" },
  "epub-to-pdf": { design: "dark", l1: "E-kitabı", l2: "PDF yap", from: "EPUB", to: "PDF", caption: "EPUB dosyasını PDF'e çevir" },
  "pdf-to-epub": { design: "dark", l1: "PDF'i", l2: "e-kitap yap", from: "PDF", to: "EPUB", caption: "Metni EPUB olarak al" },
  "pdf-to-markdown": { design: "dark", l1: "PDF'i", l2: "Markdown yap", from: "PDF", to: "MD", caption: "Metni Markdown olarak al" },
  "tiff-to-pdf": { design: "dark", l1: "TIFF'i", l2: "PDF yap", from: "TIF", to: "PDF", caption: "Taranmış TIFF dosyasını PDF yap" },

  // ── Önce / sonra ──
  "grayscale-pdf": { design: "split", l1: "Renkliden", l2: "siyah-beyaza" },
};

/** Spec'i olmayan araç için sade poster: başlığın son kelimesi küçük harfli bant olur. */
export function fallbackSpec(scenario) {
  const words = String(scenario.title).replace(/\s*→\s*/g, " ").split(/\s+/).filter(Boolean);
  const word = (words.length > 1 ? words.pop() : "dene").toLocaleLowerCase("tr");
  const head = words.join(" ");
  const half = Math.ceil(words.length / 2);
  return {
    design: "poster",
    lines: [words.slice(0, half).join(" ") || head, words.slice(half).join(" ") || "PDF"],
    word,
    icon: "tool",
    sub: scenario.sub || "",
  };
}
