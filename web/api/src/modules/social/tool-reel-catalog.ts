/**
 * Araç tanıtım videolarının METİN kataloğu.
 *
 * Video yalnız SAHNESİ hazır olan araçlar için üretilir (`tool-reel-scenes.ts`). Diğer satırlar
 * eski gönderilerin metni ve Pinterest panoları için durur.
 *
 * Başlık/özet ELLE yazılır ve doğrulanmış olmalıdır: gönderi metni bunlardan şablonla kurulur
 * (yapay zekâ kullanılmaz; model özette olmayan iddialar ekleyebiliyordu). Özette "cihazında
 * işlenir" gibi gizlilik cümlesi varsa `frontend/src/lib/onDeviceTools.ts` ile uyumlu olmalı.
 */

export type ToolReelSide = { title: string; summary: string; link: string };

export type ToolReelCatalogEntry = {
  /** Senaryo kimliğiyle aynı. */
  id: string;
  tr: ToolReelSide;
  en: ToolReelSide;
  keywords: { tr: string[]; en: string[]; tagsTr: string[]; tagsEn: string[] };
  /**
   * "ücretsiz / free" içeren arama ifadeleri etiketlenebilir mi? Yalnızca sitenin kendi sayfası aracın
   * ücretsiz kullanılabildiğini söylüyorsa true (misafir/ücretsiz üyelik hakkı). Emin değilsen ekleme.
   */
  freeClaim?: boolean;
};

export const TOOL_REEL_CATALOG: ToolReelCatalogEntry[] = [
  {
    id: "compress",
    freeClaim: true,
    tr: {
      title: "PDF Sıkıştır: büyük dosyayı saniyeler içinde küçült",
      summary:
        "Büyük PDF'i e-postaya sığacak boyuta indir. Hedef boyut belirle ya da kaliteyi seç, sonucu indir veya paylaş.",
      link: "https://www.pdfplatform.app/tools/compress",
    },
    en: {
      title: "Compress PDF: shrink a large file in seconds",
      summary:
        "Make a big PDF small enough to email. Set a target size or pick the quality, then download or share the result.",
      link: "https://www.pdfplatform.app/en/tools/compress",
    },
    keywords: {
      tr: ["pdf sıkıştırma", "pdf boyutu küçültme", "pdf küçültme"],
      en: ["compress pdf", "reduce pdf size", "shrink pdf"],
      tagsTr: ["pdf sıkıştır", "pdf küçült"],
      tagsEn: ["compress pdf", "pdf size"],
    },
  },
  {
    id: "merge",
    freeClaim: true,
    tr: {
      title: "PDF Birleştir: birden çok PDF'i tek dosyada topla",
      summary:
        "Birden çok PDF'i istediğin sıraya dizip tek dosya yap. Birleştirme cihazında yapılır; çok büyük ya da parolalı dosyada işlem bizim tarafımızda yapılır, iş bitince dosyan bizden silinir.",
      link: "https://www.pdfplatform.app/tools/merge-pdf",
    },
    en: {
      title: "Merge PDF: combine several PDFs into one file",
      summary:
        "Put several PDFs in the order you want and make a single file. Merging happens on your device; very large or password-protected files are processed on our side and deleted from us when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/merge-pdf",
    },
    keywords: {
      tr: ["pdf birleştirme", "pdf birleştir", "pdf dosyalarını birleştir"],
      en: ["merge pdf", "combine pdf", "join pdf files"],
      tagsTr: ["pdf birleştir", "pdf birleştirme"],
      tagsEn: ["merge pdf", "combine pdf"],
    },
  },
  {
    id: "cv-olustur",
    freeClaim: true,
    tr: {
      title: "CV Oluştur: hazır şablonla dakikalar içinde CV'ni hazırla",
      summary:
        "30 hazır şablondan seç, bilgilerini gir; CV'n canlı oluşsun. CV'nin başvuru sistemlerince okunabildiğini kontrol et, PDF olarak indir. CV'n tarayıcında hazırlanır; yapay zekâ asistanını kullanırsan ilgili metin işlenmek üzere bize gelir.",
      link: "https://www.pdfplatform.app/tools/cv-olustur",
    },
    en: {
      title: "CV Maker: build your CV in minutes with a ready template",
      summary:
        "Pick from 30 templates, fill in your details and watch your CV build live. Check that recruiting systems can read it, then download it as a PDF. Your CV is built in your browser; if you use the AI assistant, the related text is sent to us for processing.",
      link: "https://www.pdfplatform.app/en/tools/cv-maker",
    },
    keywords: {
      tr: ["cv hazırlama", "cv oluşturma", "cv şablonu"],
      en: ["cv maker", "resume builder", "cv template"],
      tagsTr: ["cv hazırla", "cv şablonu"],
      tagsEn: ["cv maker", "resume builder"],
    },
  },
  {
    id: "grayscale-pdf",
    tr: {
      title: "PDF Gri Tonlama: Renkli PDF'i siyah-beyaza çevirir; metin seçilebilir kalır",
      summary:
        "Renkli PDF'i siyah-beyaza çevirir; metin seçilebilir kalır.",
      link: "https://www.pdfplatform.app/tools/grayscale-pdf",
    },
    en: {
      title: "Grayscale PDF: Turns a colour PDF black-and-white; text stays selectable",
      summary:
        "Turns a colour PDF black-and-white; text stays selectable.",
      link: "https://www.pdfplatform.app/en/tools/grayscale-pdf",
    },
    keywords: {
      tr: ["pdf gri tonlama"],
      en: ["grayscale pdf"],
      tagsTr: ["pdf gri tonlama"],
      tagsEn: ["grayscale pdf"],
    },
  },
  {
    id: "flatten-pdf",
    tr: {
      title: "PDF Düzleştir: Form ve katmanları sabitleyip değiştirilemez yapın",
      summary:
        "Form ve katmanları sabitleyip değiştirilemez yapın.",
      link: "https://www.pdfplatform.app/tools/flatten-pdf",
    },
    en: {
      title: "Flatten PDF: Lock forms and layers so nothing can shift",
      summary:
        "Lock forms and layers so nothing can shift.",
      link: "https://www.pdfplatform.app/en/tools/flatten-pdf",
    },
    keywords: {
      tr: ["pdf düzleştir"],
      en: ["flatten pdf"],
      tagsTr: ["pdf düzleştir"],
      tagsEn: ["flatten pdf"],
    },
  },
  {
    id: "pdf-to-word",
    tr: {
      title: "PDF → Word: Düzenlenebilir Word belgesine çevirin",
      summary:
        "Düzenlenebilir Word belgesine çevirin.",
      link: "https://www.pdfplatform.app/tools/pdf-to-word",
    },
    en: {
      title: "PDF → Word: Convert into an editable Word document",
      summary:
        "Convert into an editable Word document.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-word",
    },
    keywords: {
      tr: ["pdf → word"],
      en: ["pdf → word"],
      tagsTr: ["pdf → word"],
      tagsEn: ["pdf → word"],
    },
  },
  {
    id: "pdf-to-excel",
    tr: {
      title: "PDF → Excel: Tabloları hesaplanabilir Excel sayfasına aktarın",
      summary:
        "Tabloları hesaplanabilir Excel sayfasına aktarın.",
      link: "https://www.pdfplatform.app/tools/pdf-to-excel",
    },
    en: {
      title: "PDF → Excel: Move tables into a spreadsheet you can calculate with",
      summary:
        "Move tables into a spreadsheet you can calculate with.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-excel",
    },
    keywords: {
      tr: ["pdf → excel"],
      en: ["pdf → excel"],
      tagsTr: ["pdf → excel"],
      tagsEn: ["pdf → excel"],
    },
  },
  {
    id: "pdf-to-ppt",
    tr: {
      title: "PDF → PowerPoint: PDF sayfalarını sunum slaytlarına çevirin",
      summary:
        "PDF sayfalarını sunum slaytlarına çevirin. Sayfalar slayta görüntü olarak yerleşir.",
      link: "https://www.pdfplatform.app/tools/pdf-to-ppt",
    },
    en: {
      title: "PDF → PowerPoint: Turn PDF pages into presentation slides",
      summary:
        "Turn PDF pages into presentation slides. Each page is placed on its slide as an image.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-ppt",
    },
    keywords: {
      tr: ["pdf → powerpoint"],
      en: ["pdf → powerpoint"],
      tagsTr: ["pdf → powerpoint"],
      tagsEn: ["pdf → powerpoint"],
    },
  },
  {
    id: "word-to-pdf",
    tr: {
      title: "Word → PDF: Word dosyasını herkesin açabildiği PDF yapın",
      summary:
        "Word dosyasını herkesin açabildiği PDF yapın.",
      link: "https://www.pdfplatform.app/tools/word-to-pdf",
    },
    en: {
      title: "Word → PDF: Turn a Word file into a PDF anyone can open",
      summary:
        "Turn a Word file into a PDF anyone can open.",
      link: "https://www.pdfplatform.app/en/tools/word-to-pdf",
    },
    keywords: {
      tr: ["word → pdf"],
      en: ["word → pdf"],
      tagsTr: ["word → pdf"],
      tagsEn: ["word → pdf"],
    },
  },
  {
    id: "excel-to-pdf",
    tr: {
      title: "Excel → PDF: Tabloyu bozulmadan paylaşılabilir PDF yapın",
      summary:
        "Tabloyu bozulmadan paylaşılabilir PDF yapın.",
      link: "https://www.pdfplatform.app/tools/excel-to-pdf",
    },
    en: {
      title: "Excel → PDF: Share a spreadsheet as a PDF that keeps its layout",
      summary:
        "Share a spreadsheet as a PDF that keeps its layout.",
      link: "https://www.pdfplatform.app/en/tools/excel-to-pdf",
    },
    keywords: {
      tr: ["excel → pdf"],
      en: ["excel → pdf"],
      tagsTr: ["excel → pdf"],
      tagsEn: ["excel → pdf"],
    },
  },
  {
    id: "ppt-to-pdf",
    tr: {
      title: "PowerPoint → PDF: Sunumu her cihazda aynı görünen PDF yapın",
      summary:
        "Sunumu her cihazda aynı görünen PDF yapın.",
      link: "https://www.pdfplatform.app/tools/ppt-to-pdf",
    },
    en: {
      title: "PowerPoint → PDF: Make a deck that looks the same on every device",
      summary:
        "Make a deck that looks the same on every device.",
      link: "https://www.pdfplatform.app/en/tools/ppt-to-pdf",
    },
    keywords: {
      tr: ["powerpoint → pdf"],
      en: ["powerpoint → pdf"],
      tagsTr: ["powerpoint → pdf"],
      tagsEn: ["powerpoint → pdf"],
    },
  },
  {
    id: "pdf-to-text",
    tr: {
      title: "PDF → Metin: Belgedeki tüm yazıyı düz metin olarak alın",
      summary:
        "Belgedeki tüm yazıyı düz metin olarak alın.",
      link: "https://www.pdfplatform.app/tools/pdf-to-text",
    },
    en: {
      title: "PDF → Text: Get all the writing as plain text",
      summary:
        "Get all the writing as plain text.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-text",
    },
    keywords: {
      tr: ["pdf → metin"],
      en: ["pdf → text"],
      tagsTr: ["pdf → metin"],
      tagsEn: ["pdf → text"],
    },
  },
  {
    id: "pdf-to-pdfa",
    tr: {
      title: "PDF → PDF/A (Arşiv): Kurumların istediği ISO arşiv biçimi; yazı tipleri gömülür",
      summary:
        "Kurumların istediği ISO arşiv biçimi; yazı tipleri gömülür.",
      link: "https://www.pdfplatform.app/tools/pdf-to-pdfa",
    },
    en: {
      title: "PDF to PDF/A (Archive): The ISO archival format institutions ask for; fonts embedded",
      summary:
        "The ISO archival format institutions ask for; fonts embedded.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-pdfa",
    },
    keywords: {
      tr: ["pdf → pdf/a (arşiv)"],
      en: ["pdf to pdf/a (archive)"],
      tagsTr: ["pdf → pdf/a (arşiv)"],
      tagsEn: ["pdf to pdf/a (archive)"],
    },
  },
  {
    id: "deskew-pdf",
    tr: {
      title: "PDF Eğri Tarama Düzeltme: Eğri taranmış sayfaları düzeltir; yazı katmanlı sayfalara dokunmaz",
      summary:
        "Eğri taranmış sayfaları düzeltir; yazı katmanlı sayfalara dokunmaz.",
      link: "https://www.pdfplatform.app/tools/deskew-pdf",
    },
    en: {
      title: "Deskew PDF: Straightens crooked scanned pages; leaves text-layer pages alone",
      summary:
        "Straightens crooked scanned pages; leaves text-layer pages alone.",
      link: "https://www.pdfplatform.app/en/tools/deskew-pdf",
    },
    keywords: {
      tr: ["pdf eğri tarama düzeltme"],
      en: ["deskew pdf"],
      tagsTr: ["pdf eğri tarama düzeltme"],
      tagsEn: ["deskew pdf"],
    },
  },
  {
    id: "repair-pdf",
    tr: {
      title: "PDF Onar: Açılmayan veya bozulmuş dosyayı kurtarın",
      summary:
        "Açılmayan veya bozulmuş dosyayı kurtarın.",
      link: "https://www.pdfplatform.app/tools/repair-pdf",
    },
    en: {
      title: "Repair PDF: Rescue a file that won't open or looks broken",
      summary:
        "Rescue a file that won't open or looks broken.",
      link: "https://www.pdfplatform.app/en/tools/repair-pdf",
    },
    keywords: {
      tr: ["pdf onar"],
      en: ["repair pdf"],
      tagsTr: ["pdf onar"],
      tagsEn: ["repair pdf"],
    },
  },
  {
    id: "extract-images",
    tr: {
      title: "Görselleri Çıkar: Belgedeki tüm fotoğrafları ayrı dosya olarak alın",
      summary:
        "Belgedeki tüm fotoğrafları ayrı dosya olarak alın.",
      link: "https://www.pdfplatform.app/tools/extract-images",
    },
    en: {
      title: "Extract Images: Save every picture in the document as its own file",
      summary:
        "Save every picture in the document as its own file.",
      link: "https://www.pdfplatform.app/en/tools/extract-images",
    },
    keywords: {
      tr: ["görselleri çıkar"],
      en: ["extract images"],
      tagsTr: ["görselleri çıkar"],
      tagsEn: ["extract images"],
    },
  },
  {
    id: "resize-pdf",
    tr: {
      title: "PDF Sayfa Boyutu: Sayfaları A4, A5, Letter veya özel ölçüye getirir",
      summary:
        "Sayfaları A4, A5, Letter veya özel ölçüye getirir.",
      link: "https://www.pdfplatform.app/tools/resize-pdf",
    },
    en: {
      title: "Resize PDF Pages: Fits pages to A4, A5, Letter or a custom size",
      summary:
        "Fits pages to A4, A5, Letter or a custom size.",
      link: "https://www.pdfplatform.app/en/tools/resize-pdf",
    },
    keywords: {
      tr: ["pdf sayfa boyutu"],
      en: ["resize pdf pages"],
      tagsTr: ["pdf sayfa boyutu"],
      tagsEn: ["resize pdf pages"],
    },
  },
  {
    id: "flip-pdf",
    tr: {
      title: "PDF Çevir (Ayna): Sayfaları yatay veya dikey ayna gibi çevirir",
      summary:
        "Sayfaları yatay veya dikey ayna gibi çevirir.",
      link: "https://www.pdfplatform.app/tools/flip-pdf",
    },
    en: {
      title: "Flip PDF: Mirrors pages horizontally or vertically",
      summary:
        "Mirrors pages horizontally or vertically.",
      link: "https://www.pdfplatform.app/en/tools/flip-pdf",
    },
    keywords: {
      tr: ["pdf çevir (ayna)"],
      en: ["flip pdf"],
      tagsTr: ["pdf çevir (ayna)"],
      tagsEn: ["flip pdf"],
    },
  },
  {
    id: "encrypt",
    tr: {
      title: "PDF Şifrele: Belgeyi parolayla koruyup izinleri belirleyin",
      summary:
        "Belgeyi parolayla koruyup izinleri belirleyin.",
      link: "https://www.pdfplatform.app/tools/encrypt",
    },
    en: {
      title: "Encrypt PDF: Protect the file with a password and set permissions",
      summary:
        "Protect the file with a password and set permissions.",
      link: "https://www.pdfplatform.app/en/tools/encrypt",
    },
    keywords: {
      tr: ["pdf şifrele"],
      en: ["encrypt pdf"],
      tagsTr: ["pdf şifrele"],
      tagsEn: ["encrypt pdf"],
    },
  },
  {
    id: "unlock-pdf",
    tr: {
      title: "Şifre Kaldır: Parolasını bildiğiniz belgenin kilidini açın",
      summary:
        "Parolasını bildiğiniz belgenin kilidini açın.",
      link: "https://www.pdfplatform.app/tools/unlock-pdf",
    },
    en: {
      title: "Unlock PDF: Remove the password from a file you own",
      summary:
        "Remove the password from a file you own.",
      link: "https://www.pdfplatform.app/en/tools/unlock-pdf",
    },
    keywords: {
      tr: ["şifre kaldır"],
      en: ["unlock pdf"],
      tagsTr: ["şifre kaldır"],
      tagsEn: ["unlock pdf"],
    },
  },
  {
    id: "pdf-to-image",
    tr: {
      title: "PDF → Görsel: Her sayfayı ayrı bir fotoğraf olarak kaydedin",
      summary:
        "Her sayfayı ayrı bir fotoğraf olarak kaydedin.",
      link: "https://www.pdfplatform.app/tools/pdf-to-image",
    },
    en: {
      title: "PDF → Image: Save each page as its own picture",
      summary:
        "Save each page as its own picture.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-image",
    },
    keywords: {
      tr: ["pdf → görsel"],
      en: ["pdf → image"],
      tagsTr: ["pdf → görsel"],
      tagsEn: ["pdf → image"],
    },
  },
  {
    id: "image-to-pdf",
    tr: {
      title: "Görsel → PDF: Fotoğrafları sıralayıp tek bir PDF'te toplayın",
      summary:
        "Fotoğrafları sıralayıp tek bir PDF'te toplayın. İşlem cihazınızda yapılır; çok büyük ya da parolalı dosyada işlem bizim tarafımızda yapılır, iş bitince dosyanız bizden silinir.",
      link: "https://www.pdfplatform.app/tools/image-to-pdf",
    },
    en: {
      title: "Image → PDF: Order your photos and collect them in one PDF",
      summary:
        "Order your photos and collect them in one PDF. It runs on your device; very large or password-protected files are processed on our side and deleted from us when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/image-to-pdf",
    },
    keywords: {
      tr: ["görsel → pdf"],
      en: ["image → pdf"],
      tagsTr: ["görsel → pdf"],
      tagsEn: ["image → pdf"],
    },
  },
  {
    id: "alternate-mix-pdf",
    tr: {
      title: "PDF Dönüşümlü Birleştir: İki PDF'in sayfalarını sırayla serpiştirir (çift taraflı tarama)",
      summary:
        "İki PDF'in sayfalarını sırayla serpiştirir (çift taraflı tarama).",
      link: "https://www.pdfplatform.app/tools/alternate-mix-pdf",
    },
    en: {
      title: "Alternate & Mix PDF: Interleaves the pages of two PDFs (double-sided scans)",
      summary:
        "Interleaves the pages of two PDFs (double-sided scans).",
      link: "https://www.pdfplatform.app/en/tools/alternate-mix-pdf",
    },
    keywords: {
      tr: ["pdf dönüşümlü birleştir"],
      en: ["alternate & mix pdf"],
      tagsTr: ["pdf dönüşümlü birleştir"],
      tagsEn: ["alternate & mix pdf"],
    },
  },
  {
    id: "gorsel-sikistir",
    tr: {
      title: "Fotoğraf Sıkıştır: Fotoğrafları küçültün",
      summary:
        "Fotoğrafları küçültün. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/gorsel-sikistir",
    },
    en: {
      title: "Compress Photo: Make photos smaller",
      summary:
        "Make photos smaller. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/compress-image",
    },
    keywords: {
      tr: ["görsel sıkıştır"],
      en: ["compress image"],
      tagsTr: ["görsel sıkıştır"],
      tagsEn: ["compress image"],
    },
  },
  {
    id: "resim-donusturucu",
    tr: {
      title: "Resim Dönüştürücü: HEIC, PNG, WebP, AVIF ve daha fazlasını JPG ya da başka türe çevir",
      summary:
        "Fotoğrafın türünü değiştir: iPhone'dan gelen HEIC'i JPG yap ya da JPG'yi PNG, WebP, AVIF, GIF, BMP, TIFF, ICO olarak kaydet. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/resim-donusturucu",
    },
    en: {
      title: "Image Converter: turn HEIC, PNG, WebP, AVIF and more into JPG or another type",
      summary:
        "Change a photo's file type: turn an iPhone HEIC into JPG, or save a JPG as PNG, WebP, AVIF, GIF, BMP, TIFF or ICO. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/image-converter",
    },
    keywords: {
      tr: ["heic jpg", "uzantı değiştir"],
      en: ["heic to jpg", "change image format"],
      tagsTr: ["heic jpg", "uzantı değiştir", "heic dönüştür", "resim dönüştürücü", "png jpg çevir"],
      tagsEn: ["heic to jpg", "change image format", "heic converter", "image converter", "png to jpg"],
    },
  },
  {
    id: "fotograflari-birlestirme",
    tr: {
      title: "Fotoğrafları Birleştirme: Birkaç fotoğrafı yan yana ya da alt alta tek görsel yap",
      summary:
        "Birkaç fotoğrafı ya da ekran görüntüsünü yan yana veya alt alta tek görselde birleştir. Sırayı sen belirlersin. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/fotograflari-birlestirme",
    },
    en: {
      title: "Combine Photos: Join photos side by side or top to bottom in one image",
      summary:
        "Join several photos or screenshots into one image, side by side or top to bottom. You choose the order. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/combine-photos",
    },
    keywords: {
      tr: ["fotoğraf birleştirme", "resim birleştirme"],
      en: ["merge photos", "combine images"],
      tagsTr: ["fotoğraf birleştirme", "resim birleştirme", "ekran görüntüsü birleştir", "alt alta birleştir", "yan yana birleştir"],
      tagsEn: ["merge photos", "combine images", "stitch screenshots", "join photos", "combine pictures"],
    },
  },
  {
    id: "resimden-yaziya-cevir",
    tr: {
      title: "Resimden Yazıya Çevirme: Fotoğraftaki ya da ekran görüntüsündeki yazıyı metne dönüştür",
      summary:
        "Fotoğraf, ekran görüntüsü ya da belge fotoğrafındaki yazıyı okuyup kopyalanabilir metne çevir. Türkçe ve İngilizce okunur. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/resimden-yaziya-cevir",
    },
    en: {
      title: "Image to Text: Turn the text in a photo or screenshot into copyable text",
      summary:
        "Read the text in a photo, screenshot or document picture and turn it into text you can copy. Turkish and English are read. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/image-to-text",
    },
    keywords: {
      tr: ["resimden yazı", "fotoğraftan yazıya çevirme"],
      en: ["image to text", "extract text from image"],
      tagsTr: ["resimden yazıya çevir", "fotoğraftan metin", "ocr", "yazıyı kopyala", "iban fotoğraftan"],
      tagsEn: ["image to text", "photo to text", "ocr", "copy text from image", "extract text"],
    },
  },
  {
    id: "exif-silme",
    tr: {
      title: "EXIF ve Konum Bilgisi Silme: Paylaşmadan önce fotoğrafın içindeki gizli bilgileri temizle",
      summary:
        "Fotoğrafın içindeki konum, cihaz adı ve çekim zamanı gibi gizli bilgileri paylaşmadan önce sil. Önce içinde neler olduğunu görürsün. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/exif-silme",
    },
    en: {
      title: "Remove EXIF & Location Data: Clean hidden data from a photo before you share it",
      summary:
        "Remove hidden data such as location, device name and time taken before you share a photo. You see what is inside first. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/remove-exif-data",
    },
    keywords: {
      tr: ["fotoğraf konum silme", "exif temizleme"],
      en: ["remove exif data", "remove photo location"],
      tagsTr: ["exif sil", "konum bilgisi sil", "fotoğraf konumu", "gizlilik", "metadata sil"],
      tagsEn: ["remove exif", "remove location from photo", "photo metadata", "privacy", "strip metadata"],
    },
  },
  {
    id: "gorsel-boyutlandir",
    tr: {
      title: "Fotoğraf Boyutlandır: Fotoğrafı istediğiniz ölçüye getirin",
      summary:
        "Instagram gönderisi, vesikalık ya da vize için fotoğrafı istenen ölçüye getir. Hazır ölçüyü seç ya da genişlik ve yüksekliği kendin yaz. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/gorsel-boyutlandir",
    },
    en: {
      title: "Resize Photo: Set a photo to exactly the size you need",
      summary:
        "Set a photo to the size you need for an Instagram post, an ID photo or a visa. Pick a preset or type the width and height. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/resize-image",
    },
    keywords: {
      tr: ["görsel boyutlandır"],
      en: ["resize image"],
      tagsTr: ["görsel boyutlandır", "fotoğraf boyutlandır", "instagram boyutu", "vize fotoğrafı ölçüsü", "resim ölçüsü"],
      tagsEn: ["resize image", "resize photo", "instagram size", "visa photo size", "image dimensions"],
    },
  },
  {
    id: "basvuru-fotografi-hazirla",
    tr: {
      title: "Başvuru Fotoğrafı Hazırla: sınav, vize, kimlik ve CV için fotoğrafını istenen ölçüye getir",
      summary:
        "Başvuru sayfası fotoğrafını reddetti mi? Listeden ÖSYM, vize, kimlik ya da CV'yi seç; ölçüyü araç ayarlasın, sen yüzünü çerçeveye ortala. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/basvuru-fotografi-hazirla",
    },
    en: {
      title: "Application Photo Maker: get your photo to the size an exam, visa, ID or CV asks for",
      summary:
        "Did an application page reject your photo? Pick the exam, visa, ID or CV from the list, let the tool set the size and centre your face in the frame. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/application-photo-maker",
    },
    keywords: {
      tr: ["başvuru fotoğrafı", "vesikalık ölçüsü", "vize fotoğrafı"],
      en: ["application photo", "visa photo size", "passport photo maker"],
      tagsTr: ["başvuru fotoğrafı", "vesikalık", "vize fotoğrafı", "ösym fotoğraf", "fotoğraf ölçüsü"],
      tagsEn: ["application photo", "visa photo", "passport photo", "id photo size", "photo resizer"],
    },
  },
  {
    id: "qr-kod-olusturma",
    tr: {
      title: "QR Kod Oluşturma: Wi-Fi, web sitesi, telefon ve WhatsApp için QR kod yap",
      summary:
        "Müşteri her gün Wi-Fi şifresini mi soruyor? Ağ adını ve şifreyi yaz, QR kodu oluştur, masaya koy. PNG ya da baskıda keskin SVG olarak indir. Bilgilerin cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/qr-kod-olusturma",
    },
    en: {
      title: "QR Code Generator: make a QR code for Wi-Fi, a website, a phone number or WhatsApp",
      summary:
        "Tired of customers asking for the Wi-Fi password? Type the network name and password, create the QR code and put it on the table. Download PNG or print-sharp SVG. Your details stay on your device.",
      link: "https://www.pdfplatform.app/en/tools/qr-code-generator",
    },
    keywords: {
      tr: ["qr kod oluştur", "wifi qr kod"],
      en: ["qr code generator", "wifi qr code"],
      tagsTr: ["qr kod oluştur", "wifi qr kod", "qr kod oluşturucu", "ücretsiz qr kod", "masa qr kodu"],
      tagsEn: ["qr code generator", "wifi qr code", "free qr code", "qr code maker", "table qr code"],
    },
  },
  {
    id: "resim-buyutme",
    tr: {
      title: "Resim Büyütme: küçük fotoğrafı 2, 3 ya da 4 kat büyüt, kenarlar net kalsın",
      summary:
        "Küçük bir logo ya da fotoğrafı baskı için büyüt. 2×, 3× ya da 4× seç; kenarlar kareli değil net çıkar. Yapay zekâ değildir, olmayan ayrıntıyı yaratmaz. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/resim-buyutme",
    },
    en: {
      title: "Enlarge Image: make a small photo 2, 3 or 4 times bigger with crisp edges",
      summary:
        "Enlarge a small logo or photo for printing. Pick 2×, 3× or 4×; edges come out crisp instead of blocky. It is not AI and cannot create missing detail. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/enlarge-image",
    },
    keywords: {
      tr: ["resim büyütme", "fotoğraf büyütme"],
      en: ["enlarge image", "upscale image"],
      tagsTr: ["resim büyütme", "fotoğraf büyütme", "görsel büyütme", "çözünürlük artırma", "logo büyütme"],
      tagsEn: ["enlarge image", "upscale image", "increase image size", "image enlarger", "logo upscale"],
    },
  },
  {
    id: "fotograf-kirpma",
    tr: {
      title: "Fotoğraf Kırpma: kare, 4:5 ya da 9:16 hazır oranla fotoğrafı kırp",
      summary:
        "Profil alanı kare istiyor ama fotoğrafın yatay mı? Çerçeveyi sürükle, hazır oranı seç, çıkacak parçayı anında gör. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograf-kirpma",
    },
    en: {
      title: "Crop Photo: crop to square, 4:5 or 9:16 with a ready ratio",
      summary:
        "Does a profile slot want a square but your photo is wide? Drag the frame, pick a ratio and see the result instantly. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/crop-image",
    },
    keywords: {
      tr: ["fotoğraf kırpma", "resim kırpma"],
      en: ["crop image", "crop photo"],
      tagsTr: ["fotoğraf kırpma", "resim kırpma", "kare kırp", "profil fotoğrafı kırp", "instagram oran"],
      tagsEn: ["crop image", "crop photo", "square crop", "profile photo crop", "instagram ratio"],
    },
  },
  {
    id: "fotograf-dondurme",
    tr: {
      title: "Fotoğraf Döndürme: yan çıkan fotoğrafı 90 derece çevir, ayna gibi çevir",
      summary:
        "Telefon fotoğrafı yan ya da ters mi görünüyor? Sola ya da sağa 90 derece döndür, ayna gibi çevir; önizleme anında değişir. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograf-dondurme",
    },
    en: {
      title: "Rotate Photo: fix a sideways photo, rotate 90 degrees or mirror it",
      summary:
        "Does a phone photo show up sideways or upside down? Rotate it 90 degrees or mirror it; the preview changes instantly. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/rotate-image",
    },
    keywords: {
      tr: ["fotoğraf döndürme", "resim çevirme"],
      en: ["rotate image", "rotate photo"],
      tagsTr: ["fotoğraf döndürme", "resim döndür", "yan çıkan fotoğraf", "fotoğraf ters", "ayna çevir"],
      tagsEn: ["rotate image", "rotate photo", "sideways photo", "flip image", "mirror image"],
    },
  },
  {
    id: "online-fotograf-duzenleme",
    tr: {
      title: "Online Fotoğraf Düzenleme: soluk fotoğrafı parlaklık ve kontrastla canlandır",
      summary:
        "Soluk ya da karanlık kalmış fotoğrafı parlaklık, kontrast, renk canlılığı ve keskinlik çubuklarıyla canlandır; siyah-beyaz, sepya gibi hazır görünümler var. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/online-fotograf-duzenleme",
    },
    en: {
      title: "Online Photo Editor: bring a dull photo back with brightness and contrast",
      summary:
        "Revive a dull or dark photo with brightness, contrast, vibrance and sharpness sliders; ready looks like black and white and sepia are included. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/photo-editor-online",
    },
    keywords: {
      tr: ["fotoğraf düzenleme", "online fotoğraf düzenle"],
      en: ["photo editor", "edit photo online"],
      tagsTr: ["fotoğraf düzenleme", "parlaklık kontrast", "online fotoğraf düzenle", "soluk fotoğraf", "siyah beyaz yap"],
      tagsEn: ["photo editor", "edit photo online", "brightness contrast", "dull photo", "black and white"],
    },
  },
  {
    id: "resme-yazi-ekleme",
    tr: {
      title: "Resme Yazı Ekleme: fotoğrafa başlık, söz ya da emoji yaz",
      summary:
        "Fotoğrafın üzerine başlık, söz ya da emoji yaz; yazıyı sürükle, boyutunu, rengini ve kenar çizgisini ayarla. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/resme-yazi-ekleme",
    },
    en: {
      title: "Add Text to Photo: put a title, quote or emoji on your picture",
      summary:
        "Write a title, quote or emoji on your photo; drag the text and adjust its size, colour and outline. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/add-text-to-photo",
    },
    keywords: {
      tr: ["resme yazı ekleme", "fotoğrafa yazı yazma"],
      en: ["add text to photo", "text on image"],
      tagsTr: ["resme yazı ekleme", "fotoğrafa yazı yaz", "fotoğrafa başlık", "meme yap", "yazılı resim"],
      tagsEn: ["add text to photo", "text on image", "photo caption", "meme maker", "write on picture"],
    },
  },
  {
    id: "resme-cerceve-ekleme",
    tr: {
      title: "Resme Çerçeve Ekleme: polaroid, çift çizgili ya da gölgeli çerçeve ekle",
      summary:
        "Düz fotoğrafa polaroid, çift çizgili, yuvarlak köşeli ya da gölgeli çerçeve ekle; kalınlığı ve rengi seç. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/resme-cerceve-ekleme",
    },
    en: {
      title: "Add Border to Photo: polaroid, double line or shadow frames",
      summary:
        "Add a polaroid, double-line, rounded or shadow frame to a flat photo; pick thickness and colour. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/add-border-to-photo",
    },
    keywords: {
      tr: ["resme çerçeve ekleme", "fotoğraf çerçevesi"],
      en: ["add border to photo", "photo frame"],
      tagsTr: ["resme çerçeve ekleme", "fotoğraf çerçevesi", "polaroid çerçeve", "kenarlık ekle", "çerçeveli fotoğraf"],
      tagsEn: ["add border to photo", "photo frame", "polaroid frame", "image border", "framed photo"],
    },
  },
  {
    id: "resme-filigran-ekleme",
    tr: {
      title: "Resme Filigran Ekleme: fotoğrafını izinsiz kullanıma karşı yazıyla işaretle",
      summary:
        "Fotoğraflarını izinsiz kullanıma karşı yazı filigranıyla işaretle; köşe, orta ya da tekrar eden desen seç, saydamlığı ayarla. Tek fotoğraf ücretsiz. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/resme-filigran-ekleme",
    },
    en: {
      title: "Add Watermark to Photo: mark your pictures against unauthorised use",
      summary:
        "Mark your photos with a text watermark; pick corner, centre or a repeating pattern and adjust transparency. One photo is free. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/add-watermark-to-photo",
    },
    keywords: {
      tr: ["resme filigran ekleme", "fotoğraf filigranı"],
      en: ["add watermark to photo", "watermark image"],
      tagsTr: ["resme filigran ekleme", "fotoğraf filigranı", "filigran yap", "telif koruma", "fotoğraf çalınması"],
      tagsEn: ["add watermark to photo", "watermark image", "photo watermark", "copyright protection", "protect photos"],
    },
  },
  {
    id: "fotograf-bulaniklastirma",
    tr: {
      title: "Fotoğraf Bulanıklaştırma: yüz, plaka ve kimlik numarasını paylaşmadan önce gizle",
      summary:
        "Paylaşmadan önce yüzü, plakayı ya da kimlik numarasını gizle: dikdörtgen çiz, mozaik, bulanıklık ya da siyah kutu seç. Gizlenen alan geri getirilemez. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograf-bulaniklastirma",
    },
    en: {
      title: "Blur Photo: hide faces, number plates and ID numbers before sharing",
      summary:
        "Hide a face, number plate or ID number before sharing: draw a rectangle and pick mosaic, blur or a black box. The hidden area cannot be restored. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/blur-image",
    },
    keywords: {
      tr: ["fotoğraf bulanıklaştırma", "plaka gizleme"],
      en: ["blur image", "blur face"],
      tagsTr: ["fotoğraf bulanıklaştırma", "yüz bulanıklaştır", "plaka gizle", "mozaik yap", "resim bulanıklaştır"],
      tagsEn: ["blur image", "blur face", "hide number plate", "pixelate photo", "censor photo"],
    },
  },
  {
    id: "fotograf-kolaji-yapma",
    tr: {
      title: "Fotoğraf Kolajı Yapma: birkaç fotoğrafı tek görselde topla",
      summary:
        "Birkaç fotoğrafı seç, yan yana, ızgara ya da bir büyük birkaç küçük yerleşimle tek görselde topla; boşluğu ve zemin rengini ayarla. Fotoğrafların cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograf-kolaji-yapma",
    },
    en: {
      title: "Photo Collage Maker: put several photos in one image",
      summary:
        "Pick several photos and join them in one image: side by side, grid, or one large and a few small. Adjust gap and background. Your photos stay on your device.",
      link: "https://www.pdfplatform.app/en/tools/photo-collage-maker",
    },
    keywords: {
      tr: ["fotoğraf kolajı", "kolaj yapma"],
      en: ["photo collage", "collage maker"],
      tagsTr: ["fotoğraf kolajı", "kolaj yap", "fotoğraf birleştir", "ızgara kolaj", "kolaj programı"],
      tagsEn: ["photo collage", "collage maker", "combine photos", "grid collage", "photo grid"],
    },
  },
  {
    id: "youtube-kucuk-resim-yapma",
    tr: {
      title: "YouTube Küçük Resim Yapma: videon ve gönderilerin için başlıklı kapak hazırla",
      summary:
        "Platformu seç, başlığını yaz, istersen arka plana fotoğraf ekle: YouTube küçük resmi, Instagram, Pinterest, Facebook ve LinkedIn kapağı hazır. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/youtube-kucuk-resim-yapma",
    },
    en: {
      title: "YouTube Thumbnail Maker: make a titled cover for your video and posts",
      summary:
        "Pick a platform, type a title and optionally add a photo: a YouTube thumbnail or an Instagram, Pinterest, Facebook or LinkedIn cover, ready. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/youtube-thumbnail-maker",
    },
    keywords: {
      tr: ["youtube küçük resim", "kapak yapma"],
      en: ["youtube thumbnail", "thumbnail maker"],
      tagsTr: ["youtube küçük resim", "kapak fotoğrafı yap", "thumbnail yap", "instagram kapak", "başlıklı görsel"],
      tagsEn: ["youtube thumbnail", "thumbnail maker", "cover image", "instagram cover", "titled image"],
    },
  },
  {
    id: "exif-goruntuleyici",
    tr: {
      title: "EXIF Görüntüleyici: fotoğrafın kamerasını, tarihini ve konumunu gör",
      summary:
        "Eski bir fotoğraf ne zaman, hangi telefonla çekildi? İçindeki kayıt cihaz, tarih, ayar ve varsa konumu gösterir; rapor .txt olarak iner. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/exif-goruntuleyici",
    },
    en: {
      title: "EXIF Viewer: see a photo's camera, date and location",
      summary:
        "When and with what phone was an old photo taken? The embedded record shows device, date, settings and location if present; the report downloads as .txt. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/exif-viewer",
    },
    keywords: {
      tr: ["exif görüntüleyici", "fotoğraf nerede çekildi"],
      en: ["exif viewer", "photo metadata"],
      tagsTr: ["exif görüntüleyici", "fotoğraf nerede çekildi", "çekim tarihi öğrenme", "exif verisi", "fotoğraf bilgisi"],
      tagsEn: ["exif viewer", "photo metadata", "when was photo taken", "exif data", "photo info"],
    },
  },
  {
    id: "fotografi-yuvarlak-yapma",
    tr: {
      title: "Fotoğrafı Yuvarlak Yapma: profil için şeffaf zeminli daire kırp",
      summary:
        "Profil alanı yuvarlak ama fotoğrafın kare mi? Yakınlaştır, konuyu ortala, istersen renkli halka ekle; şeffaf PNG olarak iner. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotografi-yuvarlak-yapma",
    },
    en: {
      title: "Circle Crop Photo: crop a round profile picture with transparent PNG",
      summary:
        "Is the profile slot round but your photo square? Zoom, centre the face, add an optional coloured ring and get a transparent PNG. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/circle-crop-photo",
    },
    keywords: {
      tr: ["fotoğrafı yuvarlak yapma", "yuvarlak profil fotoğrafı"],
      en: ["circle crop photo", "round profile picture"],
      tagsTr: ["fotoğrafı yuvarlak yapma", "yuvarlak profil fotoğrafı", "daire kırpma", "profil fotoğrafı yuvarlak", "şeffaf png"],
      tagsEn: ["circle crop photo", "round profile picture", "circular crop", "profile photo circle", "transparent png"],
    },
  },
  {
    id: "fotograftan-gif-yapma",
    tr: {
      title: "Fotoğraftan GIF Yapma: fotoğrafları sırala, döngülü animasyon al",
      summary:
        "Birkaç fotoğrafı sırala, her karenin süresini seç; döngülü GIF hazır. Fotoğrafların cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograftan-gif-yapma",
    },
    en: {
      title: "Photos to GIF: put photos in order and get a looping animation",
      summary:
        "Line up a few photos, pick how long each frame stays and get a looping GIF. Your photos stay on your device.",
      link: "https://www.pdfplatform.app/en/tools/photos-to-gif",
    },
    keywords: {
      tr: ["fotoğraftan gif yapma", "gif oluşturma"],
      en: ["photos to gif", "make gif from photos"],
      tagsTr: ["fotoğraftan gif yapma", "gif oluşturma", "resimlerden gif", "gif yapma ücretsiz", "animasyonlu gif"],
      tagsEn: ["photos to gif", "make gif from photos", "gif maker", "create gif", "animated gif"],
    },
  },
  {
    id: "instagram-fotograf-bolme",
    tr: {
      title: "Instagram Fotoğraf Bölme: geniş fotoğrafı kaydırmalı panoramaya çevir",
      summary:
        "Geniş fotoğrafı eşit parçalara böl; Instagram'da kaydırdıkça kesintisiz bir panorama olur. Parçalar numaralı ZIP olarak iner.",
      link: "https://www.pdfplatform.app/tools/instagram-fotograf-bolme",
    },
    en: {
      title: "Split Image for Instagram: turn a wide photo into a swipeable panorama",
      summary:
        "Split a wide photo into equal pieces so it flows seamlessly as you swipe on Instagram. Pieces download as a numbered ZIP.",
      link: "https://www.pdfplatform.app/en/tools/split-image-for-instagram",
    },
    keywords: {
      tr: ["instagram fotoğraf bölme", "instagram panorama"],
      en: ["split image for instagram", "instagram panorama"],
      tagsTr: ["instagram fotoğraf bölme", "instagram panorama", "fotoğrafı parçalara böl", "instagram grid", "kaydırmalı gönderi"],
      tagsEn: ["split image for instagram", "instagram panorama", "split photo into parts", "instagram grid", "carousel split"],
    },
  },
  {
    id: "toplu-resim-boyutlandirma",
    tr: {
      title: "Toplu Resim Boyutlandırma: çok fotoğrafı tek seferde küçült",
      summary:
        "Onlarca fotoğrafı tek seferde küçült, JPG ya da WebP'ye çevir, istersen filigran ekle; sonuç tek ZIP. Tek fotoğraf ücretsiz, çok fotoğrafı tek seferde işlemek Pro. Fotoğrafların cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/toplu-resim-boyutlandirma",
    },
    en: {
      title: "Batch Resize Images: shrink many photos at once",
      summary:
        "Shrink dozens of photos in one go, convert to JPG or WebP, optionally add a watermark and get one ZIP. One photo is free; many at once is Pro. Your photos stay on your device.",
      link: "https://www.pdfplatform.app/en/tools/batch-resize-images",
    },
    keywords: {
      tr: ["toplu resim boyutlandırma", "toplu resim küçültme"],
      en: ["batch resize images", "bulk image resize"],
      tagsTr: ["toplu resim boyutlandırma", "toplu resim küçültme", "toplu fotoğraf düzenleme", "toplu filigran", "toplu resim çevirme"],
      tagsEn: ["batch resize images", "bulk image resize", "resize many photos", "batch watermark", "bulk convert images"],
    },
  },
  {
    id: "raw-jpg-cevirme",
    tr: {
      title: "RAW JPG Çevirme: CR2, NEF, ARW dosyasından hazır JPG'yi çıkar",
      summary:
        "RAW dosyasını açacak program yok mu? Kameranın içine koyduğu JPG önizlemeyi çıkarırız; RAW'ı yeniden işlemez. Tek dosya ücretsiz. Dosyan cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/raw-jpg-cevirme",
    },
    en: {
      title: "RAW to JPG: extract the ready JPG from CR2, NEF or ARW files",
      summary:
        "No program to open a RAW file? We extract the JPG preview the camera embedded; it does not reprocess the RAW. One file is free. Your file stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/raw-to-jpg",
    },
    keywords: {
      tr: ["raw jpg çevirme", "cr2 jpg çevirme"],
      en: ["raw to jpg", "cr2 to jpg"],
      tagsTr: ["raw jpg çevirme", "cr2 jpg çevirme", "nef jpg çevirme", "arw jpg çevirme", "dng jpg çevirme"],
      tagsEn: ["raw to jpg", "cr2 to jpg", "nef to jpg", "arw to jpg", "dng to jpg"],
    },
  },
  {
    id: "fotograf-baski-boyutu",
    tr: {
      title: "Fotoğraf Baskı Boyutu: 10×15, 13×18, A4 için 300 DPI hazırla",
      summary:
        "Fotoğrafı baskıya vermeden önce 10×15, 13×18 ya da A4 kâğıda 300 DPI oturt; kâğıdı doldur ya da tamamı görünsün. Tek fotoğraf ücretsiz. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/fotograf-baski-boyutu",
    },
    en: {
      title: "Photo Print Sizes: prepare for 10x15, 13x18 or A4 at 300 DPI",
      summary:
        "Fit your photo to 10x15, 13x18 or A4 paper at 300 DPI before printing: fill the paper or show it all. One photo is free. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/photo-print-sizes",
    },
    keywords: {
      tr: ["fotoğraf baskı boyutu", "10x15 fotoğraf"],
      en: ["photo print sizes", "10x15 photo print"],
      tagsTr: ["fotoğraf baskı boyutu", "10x15 fotoğraf", "fotoğraf ebatları", "baskıya hazırla", "fotoğrafı 300 dpi yap"],
      tagsEn: ["photo print sizes", "10x15 photo print", "print size photo", "prepare for print", "300 dpi photo"],
    },
  },
  {
    id: "vesikalik-fotograf-baski-sayfasi",
    tr: {
      title: "Vesikalık Fotoğraf Baskı Sayfası: tek fotoğrafı 10×15 ya da A4'e diz",
      summary:
        "Hazır vesikalık fotoğrafını seçtiğin ebatta çoğalt, 10×15 ya da A4 kâğıda kesim çizgileriyle diz; sayfa 300 DPI. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/vesikalik-fotograf-baski-sayfasi",
    },
    en: {
      title: "Passport Photo Print Sheet: tile one photo on 10x15 or A4",
      summary:
        "Multiply your ready ID photo at the size you choose and tile it on 10x15 or A4 with cut lines at 300 DPI. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/passport-photo-print-sheet",
    },
    keywords: {
      tr: ["vesikalık fotoğraf", "vesikalık baskı sayfası"],
      en: ["passport photo sheet", "id photo print"],
      tagsTr: ["vesikalık fotoğraf", "vesikalık baskı sayfası", "biyometrik fotoğraf", "vesikalık dizme", "fotoğraf çoğaltma"],
      tagsEn: ["passport photo sheet", "id photo print", "biometric photo", "tile id photos", "photo sheet"],
    },
  },
  {
    id: "seffaf-imza-yapma",
    tr: {
      title: "Şeffaf İmza Yapma: kâğıttaki imzanı şeffaf PNG'ye çevir",
      summary:
        "Beyaz kâğıda attığın imzanın fotoğrafını çek; kâğıdı siler, imzanı şeffaf PNG yapar, mürekkep rengini seçersin. Fotoğrafın cihazından çıkmaz.",
      link: "https://www.pdfplatform.app/tools/seffaf-imza-yapma",
    },
    en: {
      title: "Transparent Signature Maker: turn a paper signature into a transparent PNG",
      summary:
        "Photograph your signature on white paper; the paper is removed and the signature becomes a transparent PNG in the ink colour you choose. Your photo stays on your device.",
      link: "https://www.pdfplatform.app/en/tools/transparent-signature-maker",
    },
    keywords: {
      tr: ["şeffaf imza yapma", "imza arka plan silme"],
      en: ["transparent signature", "signature png"],
      tagsTr: ["şeffaf imza yapma", "imza arka plan silme", "imza png", "imza şeffaflaştırma", "islak imza dijital"],
      tagsEn: ["transparent signature", "signature png", "remove signature background", "signature maker", "digital signature image"],
    },
  },
  {
    id: "toplu-dosya-adi-degistirme",
    tr: {
      title: "Toplu Dosya Adı Değiştirme: IMG adlarını sırayla yeniden adlandır",
      summary:
        "IMG_4821 gibi adları tatil-001, tatil-002 düzenine çevir. Dosyalar olduğu gibi kalır, yalnız adları değişir.",
      link: "https://www.pdfplatform.app/tools/toplu-dosya-adi-degistirme",
    },
    en: {
      title: "Batch Rename Files: number your files in order",
      summary:
        "Turn names like IMG_4821 into holiday-001, holiday-002. The files stay as they are; only the names change.",
      link: "https://www.pdfplatform.app/en/tools/batch-rename-files",
    },
    keywords: {
      tr: ["toplu dosya adı değiştirme", "dosya adlandırma"],
      en: ["batch rename files", "rename photos"],
      tagsTr: ["toplu dosya adı değiştirme", "dosya adlandırma", "fotoğraf yeniden adlandırma", "sıralı numara verme"],
      tagsEn: ["batch rename files", "rename photos", "bulk file renamer", "sequential numbering"],
    },
  },
  {
    id: "fotografa-telif-hakki-ekleme",
    tr: {
      title: "Fotoğrafa Telif Hakkı Ekleme: adını dosyanın içine yaz",
      summary:
        "Teslim edeceğin fotoğrafın içine adını ve telif notunu göm. Bu not kaynağı gösterir, hukuki koruma sağlamaz.",
      link: "https://www.pdfplatform.app/tools/fotografa-telif-hakki-ekleme",
    },
    en: {
      title: "Add Copyright to Photo: write your name inside the file",
      summary:
        "Embed your name and copyright note in the photos you deliver. The note shows the source; it is not legal protection.",
      link: "https://www.pdfplatform.app/en/tools/add-copyright-to-photo",
    },
    keywords: {
      tr: ["fotoğrafa telif ekleme", "telif hakkı yazma"],
      en: ["add copyright to photo", "copyright metadata"],
      tagsTr: ["fotoğrafa telif ekleme", "telif hakkı yazma", "exif telif", "fotoğrafçı adı ekleme"],
      tagsEn: ["add copyright to photo", "copyright metadata", "photographer name", "exif copyright"],
    },
  },
  {
    id: "resimden-renk-bulma",
    tr: {
      title: "Resimden Renk Bulma: fotoğrafın renk kodlarını çıkar",
      summary:
        "Fotoğraftaki baskın 3 ile 10 rengi HEX kodu ve yüzdesiyle gör; paleti PNG olarak indir.",
      link: "https://www.pdfplatform.app/tools/resimden-renk-bulma",
    },
    en: {
      title: "Color Palette from Image: get the colour codes of a photo",
      summary:
        "See the 3 to 10 dominant colours with HEX codes and percentages, and download the palette as PNG.",
      link: "https://www.pdfplatform.app/en/tools/color-palette-from-image",
    },
    keywords: {
      tr: ["resimden renk bulma", "renk paleti"],
      en: ["color palette from image", "hex color finder"],
      tagsTr: ["resimden renk bulma", "renk paleti", "hex kodu bulma", "fotoğraftan renk"],
      tagsEn: ["color palette from image", "hex color finder", "extract colors", "palette generator"],
    },
  },
  {
    id: "kontak-sayfasi",
    tr: {
      title: "Kontak Sayfası: fotoğrafları dosya adlarıyla tek PDF'e diz",
      summary:
        "Çekimin fotoğraflarını küçük önizlemeler ve dosya adlarıyla A4 PDF sayfalarına diz; müşteri adıyla seçsin.",
      link: "https://www.pdfplatform.app/tools/kontak-sayfasi",
    },
    en: {
      title: "Contact Sheet Maker: line up photos with file names in one PDF",
      summary:
        "Lay out a shoot as thumbnails with file names on A4 PDF pages so a client can pick by name.",
      link: "https://www.pdfplatform.app/en/tools/contact-sheet-maker",
    },
    keywords: {
      tr: ["kontak sayfası", "fotoğraf dizini"],
      en: ["contact sheet maker", "photo index pdf"],
      tagsTr: ["kontak sayfası", "fotoğraf dizini", "fotoğrafları tek sayfaya", "contact sheet"],
      tagsEn: ["contact sheet maker", "photo index pdf", "thumbnail sheet", "proof sheet"],
    },
  },
  {
    id: "resim-dpi-degistirme",
    tr: {
      title: "Resim DPI Değiştirme: dosyaya 300 DPI yaz",
      summary:
        "Matbaa 300 DPI mı istedi? Dosyanın DPI bilgisini gör ve değiştir; piksel sayısı ve kalite aynı kalır.",
      link: "https://www.pdfplatform.app/tools/resim-dpi-degistirme",
    },
    en: {
      title: "Change Image DPI: set 300 DPI on your file",
      summary:
        "Printer asked for 300 DPI? See and change the DPI value; pixel count and quality stay the same.",
      link: "https://www.pdfplatform.app/en/tools/change-image-dpi",
    },
    keywords: {
      tr: ["resim dpi değiştirme", "300 dpi yapma"],
      en: ["change image dpi", "set 300 dpi"],
      tagsTr: ["resim dpi değiştirme", "300 dpi yapma", "dpi ayarlama", "fotoğraf dpi"],
      tagsEn: ["change image dpi", "set 300 dpi", "dpi converter", "photo dpi"],
    },
  },
  {
    id: "resim-baski-kalitesi-kontrol",
    tr: {
      title: "Resim Baskı Kalitesi Kontrolü: hangi boyutta net basılır",
      summary:
        "Baskıya vermeden önce fotoğrafın 10×15'ten 30×40'a net, iyi ya da bulanık basılacağını gör.",
      link: "https://www.pdfplatform.app/tools/resim-baski-kalitesi-kontrol",
    },
    en: {
      title: "Print Quality Check: which size will print sharp",
      summary:
        "Before ordering, see whether your photo prints sharp, fine or blurry from 10×15 to 30×40.",
      link: "https://www.pdfplatform.app/en/tools/print-quality-check",
    },
    keywords: {
      tr: ["baskı kalitesi kontrolü", "fotoğraf basılır mı"],
      en: ["print quality check", "can i print this photo"],
      tagsTr: ["baskı kalitesi kontrolü", "fotoğraf basılır mı", "çözünürlük kontrol", "poster baskı"],
      tagsEn: ["print quality check", "can i print this photo", "resolution checker", "poster print"],
    },
  },
  {
    id: "kupa-baski-hazirlama",
    tr: {
      title: "Kupa ve Magnet Baskı Hazırlama: fotoğrafı ürün ölçüsüne getir",
      summary:
        "Kupa, magnet, rozet, yastık, tişört ya da kanvas için ölçüyü seç; taşma payı ve güvenli alanı gör.",
      link: "https://www.pdfplatform.app/tools/kupa-baski-hazirlama",
    },
    en: {
      title: "Mug Print Size: fit your photo to the product",
      summary:
        "Pick the size for mug, magnet, badge, cushion, T-shirt or canvas and see bleed and safe area.",
      link: "https://www.pdfplatform.app/en/tools/mug-print-size",
    },
    keywords: {
      tr: ["kupa baskı ölçüsü", "fotoğraflı kupa"],
      en: ["mug print size", "photo mug template"],
      tagsTr: ["kupa baskı ölçüsü", "fotoğraflı kupa", "magnet baskı hazırlama", "tişört baskı"],
      tagsEn: ["mug print size", "photo mug template", "magnet print", "sublimation template"],
    },
  },
  {
    id: "magnet-baski-sayfasi",
    tr: {
      title: "Magnet ve Etiket Baskı Sayfası: tek kâğıda çoğalt",
      summary:
        "Magnet, etiket ve rozetleri tek kâğıda sığdığı kadar çoğalt; köşe kesim işaretli PDF al.",
      link: "https://www.pdfplatform.app/tools/magnet-baski-sayfasi",
    },
    en: {
      title: "Magnet and Sticker Print Sheet: fill one page",
      summary:
        "Repeat magnets, stickers and badges to fill a sheet and get a PDF with corner cut marks.",
      link: "https://www.pdfplatform.app/en/tools/magnet-sticker-print-sheet",
    },
    keywords: {
      tr: ["magnet baskı sayfası", "etiket baskı"],
      en: ["magnet print sheet", "sticker sheet maker"],
      tagsTr: ["magnet baskı sayfası", "etiket baskı", "sticker sayfası", "a4 magnet"],
      tagsEn: ["magnet print sheet", "sticker sheet maker", "label print page", "cut marks"],
    },
  },
  {
    id: "tasma-payi-verme",
    tr: {
      title: "Taşma Payı Ekleme: kesimde beyaz kenar kalmasın",
      summary:
        "Matbaa işinde kesim boyutunun dışına taşma payı ekle; fotoğrafla ya da aynalayarak doldur.",
      link: "https://www.pdfplatform.app/tools/tasma-payi-verme",
    },
    en: {
      title: "Add Bleed to Image: no white edges after cutting",
      summary:
        "Add bleed beyond the trim size, filled with the photo or mirrored edges.",
      link: "https://www.pdfplatform.app/en/tools/add-bleed-to-image",
    },
    keywords: {
      tr: ["taşma payı ekleme", "bleed ekleme"],
      en: ["add bleed to image", "bleed margin"],
      tagsTr: ["taşma payı ekleme", "bleed ekleme", "matbaa kesim payı", "davetiye baskı"],
      tagsEn: ["add bleed to image", "bleed margin", "print bleed", "trim size"],
    },
  },
  {
    id: "belge-fotografi-duzeltme",
    tr: {
      title: "Belge Fotoğrafı Düzeltme: eğri çekilen evrakı düzleştir",
      summary:
        "Masada eğri çektiğin belgenin dört köşesini işaretle; perspektif düzelsin, okunur belge çıksın.",
      link: "https://www.pdfplatform.app/tools/belge-fotografi-duzeltme",
    },
    en: {
      title: "Straighten Document Photo: flatten a skewed page",
      summary:
        "Mark the four corners of a tilted page; perspective is corrected into a readable document.",
      link: "https://www.pdfplatform.app/en/tools/straighten-document-photo",
    },
    keywords: {
      tr: ["belge fotoğrafı düzeltme", "eğri belge düzeltme"],
      en: ["straighten document photo", "perspective correction"],
      tagsTr: ["belge fotoğrafı düzeltme", "eğri belge düzeltme", "perspektif düzeltme", "evrak tarama"],
      tagsEn: ["straighten document photo", "perspective correction", "deskew document", "scan from photo"],
    },
  },
  {
    id: "urun-fotografi-hazirlama",
    tr: {
      title: "Ürün Fotoğrafı Hazırlama: beyaz zeminli kare ürün görseli",
      summary:
        "Düz zemini beyaza çevir, ürünü kare tuvale ortala. Tek ürün ücretsiz; çok ürünü birlikte işlemek Pro.",
      link: "https://www.pdfplatform.app/tools/urun-fotografi-hazirlama",
    },
    en: {
      title: "Product Photo Maker: square product shot on white",
      summary:
        "Turn a plain backdrop white and centre the product on a square canvas. One product is free; batches are Pro.",
      link: "https://www.pdfplatform.app/en/tools/product-photo-maker",
    },
    keywords: {
      tr: ["ürün fotoğrafı hazırlama", "beyaz zemin yapma"],
      en: ["product photo maker", "white background product"],
      tagsTr: ["ürün fotoğrafı hazırlama", "beyaz zemin yapma", "e-ticaret fotoğrafı", "ürün görseli"],
      tagsEn: ["product photo maker", "white background product", "ecommerce photo", "square product image"],
    },
  },
  {
    id: "udf-to-pdf",
    tr: {
      title: "UDF → PDF: UYAP'tan inen .udf belgesini program kurmadan PDF'ye çevirin",
      summary:
        "UYAP'tan inen .udf belgesini program kurmadan PDF'ye çevirin. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/udf-to-pdf",
    },
    en: {
      title: "UDF → PDF: Turn a .udf file from UYAP into a PDF — no software needed",
      summary:
        "Turn a .udf file from UYAP into a PDF — no software needed. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/udf-to-pdf",
    },
    keywords: {
      tr: ["udf → pdf"],
      en: ["udf → pdf"],
      tagsTr: ["udf → pdf"],
      tagsEn: ["udf → pdf"],
    },
  },
  {
    id: "html-to-pdf",
    tr: {
      title: "HTML → PDF: Bir web sayfasını olduğu gibi PDF'e alın",
      summary:
        "Bir web sayfasını olduğu gibi PDF'e alın.",
      link: "https://www.pdfplatform.app/tools/html-to-pdf",
    },
    en: {
      title: "HTML → PDF: Capture a web page as a PDF, exactly as it looks",
      summary:
        "Capture a web page as a PDF, exactly as it looks.",
      link: "https://www.pdfplatform.app/en/tools/html-to-pdf",
    },
    keywords: {
      tr: ["html → pdf"],
      en: ["html → pdf"],
      tagsTr: ["html → pdf"],
      tagsEn: ["html → pdf"],
    },
  },
  {
    id: "ustveri-temizle",
    tr: {
      title: "PDF Üstveri Temizle: Yazar, program, tarih, XMP ve fotoğraf GPS izlerini siler",
      summary:
        "Yazar, program, tarih, XMP ve fotoğraf GPS izlerini siler. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/ustveri-temizle",
    },
    en: {
      title: "Remove PDF Metadata: Strips author, software, dates, XMP and photo GPS traces",
      summary:
        "Strips author, software, dates, XMP and photo GPS traces. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/remove-pdf-metadata",
    },
    keywords: {
      tr: ["pdf üstveri temizle"],
      en: ["remove pdf metadata"],
      tagsTr: ["pdf üstveri temizle"],
      tagsEn: ["remove pdf metadata"],
    },
  },
  {
    id: "form-doldur",
    tr: {
      title: "PDF Form Doldur: Doldurulabilir form alanlarını bulur ve cihazınızda doldurur",
      summary:
        "Doldurulabilir form alanlarını bulur ve cihazınızda doldurur. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/form-doldur",
    },
    en: {
      title: "Fill PDF Form: Detects fillable fields and fills them on your device",
      summary:
        "Detects fillable fields and fills them on your device. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/fill-pdf-form",
    },
    keywords: {
      tr: ["pdf form doldur"],
      en: ["fill pdf form"],
      tagsTr: ["pdf form doldur"],
      tagsEn: ["fill pdf form"],
    },
  },
  {
    id: "taranmis-pdf-ocr",
    tr: {
      title: "Taranmış PDF (OCR): Taranmış sayfadaki yazıyı okunabilir metne çevirir",
      summary:
        "Taranmış sayfadaki yazıyı okunabilir metne çevirir. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/taranmis-pdf-ocr",
    },
    en: {
      title: "Scanned PDF (OCR): Turns scanned pages into text you can read and copy",
      summary:
        "Turns scanned pages into text you can read and copy. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/ocr-pdf",
    },
    keywords: {
      tr: ["taranmış pdf (ocr)"],
      en: ["scanned pdf (ocr)"],
      tagsTr: ["taranmış pdf (ocr)"],
      tagsEn: ["scanned pdf (ocr)"],
    },
  },
  {
    id: "aranabilir-pdf",
    tr: {
      title: "Aranabilir PDF: Taranmış belgede Ctrl+F ile arama yapabilir hale gelin",
      summary:
        "Taranmış belgede Ctrl+F ile arama yapabilir hale gelin. Dosyaların cihazında işlenir, sunucuya yüklenmez.",
      link: "https://www.pdfplatform.app/tools/aranabilir-pdf",
    },
    en: {
      title: "Searchable PDF: Make a scanned document findable with Ctrl+F",
      summary:
        "Make a scanned document findable with Ctrl+F. Your files are processed on your device and never uploaded.",
      link: "https://www.pdfplatform.app/en/tools/searchable-pdf",
    },
    keywords: {
      tr: ["aranabilir pdf"],
      en: ["searchable pdf"],
      tagsTr: ["aranabilir pdf"],
      tagsEn: ["searchable pdf"],
    },
  },
  {
    id: "split",
    tr: {
      title: "PDF Böl: İstediğin sayfaları ya da aralıkları ayrı PDF yap",
      summary:
        "İstediğin sayfaları ya da aralıkları ayrı PDF yap.",
      link: "https://www.pdfplatform.app/tools/split-pdf",
    },
    en: {
      title: "Split PDF: Save the pages or ranges you pick as separate PDFs",
      summary:
        "Save the pages or ranges you pick as separate PDFs.",
      link: "https://www.pdfplatform.app/en/tools/split-pdf",
    },
    keywords: {
      tr: ["pdf bölme","pdf sayfa ayırma"],
      en: ["split pdf","extract pdf pages"],
      tagsTr: ["pdf bölme","pdf sayfa ayırma"],
      tagsEn: ["split pdf","extract pdf pages"],
    },
  },
  {
    id: "rotate-pdf",
    tr: {
      title: "PDF Döndür: Yan ya da ters duran sayfaları doğru yöne çevir",
      summary:
        "Yan ya da ters duran sayfaları doğru yöne çevir.",
      link: "https://www.pdfplatform.app/tools/rotate-pdf",
    },
    en: {
      title: "Rotate PDF: Turn sideways or upside-down pages the right way",
      summary:
        "Turn sideways or upside-down pages the right way.",
      link: "https://www.pdfplatform.app/en/tools/rotate-pdf",
    },
    keywords: {
      tr: ["pdf döndürme","pdf sayfa çevirme"],
      en: ["rotate pdf","rotate pdf pages"],
      tagsTr: ["pdf döndürme","pdf sayfa çevirme"],
      tagsEn: ["rotate pdf","rotate pdf pages"],
    },
  },
  {
    id: "delete-pages",
    tr: {
      title: "Sayfa Sil: Gereksiz sayfaları seçip PDF'ten çıkar",
      summary:
        "Gereksiz sayfaları seçip PDF'ten çıkar.",
      link: "https://www.pdfplatform.app/tools/delete-pages",
    },
    en: {
      title: "Delete PDF Pages: Pick the pages you don't need and remove them",
      summary:
        "Pick the pages you don't need and remove them.",
      link: "https://www.pdfplatform.app/en/tools/delete-pages",
    },
    keywords: {
      tr: ["pdf sayfa silme"],
      en: ["delete pdf pages","remove pages from pdf"],
      tagsTr: ["pdf sayfa silme"],
      tagsEn: ["delete pdf pages","remove pages from pdf"],
    },
  },
  {
    id: "organize-pdf",
    tr: {
      title: "Sayfa Sırala: Karışan sayfaları istediğin sıraya diz",
      summary:
        "Karışan sayfaları istediğin sıraya diz.",
      link: "https://www.pdfplatform.app/tools/organize-pdf",
    },
    en: {
      title: "Organize PDF Pages: Put mixed-up pages into the order you want",
      summary:
        "Put mixed-up pages into the order you want.",
      link: "https://www.pdfplatform.app/en/tools/organize-pdf",
    },
    keywords: {
      tr: ["pdf sayfa sıralama"],
      en: ["reorder pdf pages","organize pdf"],
      tagsTr: ["pdf sayfa sıralama"],
      tagsEn: ["reorder pdf pages","organize pdf"],
    },
  },
  {
    id: "belge-tara",
    tr: {
      title: "Belge Tarayıcı: Telefon kamerasıyla belgeyi çek; kenarlar bulunup düzeltilsin, PDF olsun",
      summary:
        "Telefon kamerasıyla belgeyi çek; kenarlar bulunup düzeltilsin, PDF olsun.",
      link: "https://www.pdfplatform.app/tools/belge-tara",
    },
    en: {
      title: "Document Scanner: Photograph a document with your phone; edges are found, straightened and saved as PDF",
      summary:
        "Photograph a document with your phone; edges are found, straightened and saved as PDF.",
      link: "https://www.pdfplatform.app/en/tools/scan-document",
    },
    keywords: {
      tr: ["belge tarama","telefonla tarama"],
      en: ["scan document to pdf","phone document scanner"],
      tagsTr: ["belge tarama","telefonla tarama"],
      tagsEn: ["scan document to pdf","phone document scanner"],
    },
  },
  {
    id: "pdf-imzala",
    tr: {
      title: "PDF İmzala: İmzanı çiz ya da ekle, sayfadaki yerine koy",
      summary:
        "İmzanı çiz ya da ekle, sayfadaki yerine koy. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-imzala",
    },
    en: {
      title: "Sign PDF: Draw or add your signature and place it on the page",
      summary:
        "Draw or add your signature and place it on the page. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/sign-pdf",
    },
    keywords: {
      tr: ["pdf imzalama","pdf'e imza ekleme"],
      en: ["sign pdf","add signature to pdf"],
      tagsTr: ["pdf imzalama","pdf'e imza ekleme"],
      tagsEn: ["sign pdf","add signature to pdf"],
    },
  },
  {
    id: "pdf-yorumla",
    tr: {
      title: "PDF Yorumla: Satırı işaretle, not düş, şekil çiz",
      summary:
        "Satırı işaretle, not düş, şekil çiz. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-yorumla",
    },
    en: {
      title: "Annotate PDF: Highlight lines, add notes and draw shapes",
      summary:
        "Highlight lines, add notes and draw shapes. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/annotate-pdf",
    },
    keywords: {
      tr: ["pdf not ekleme","pdf işaretleme"],
      en: ["annotate pdf","highlight pdf"],
      tagsTr: ["pdf not ekleme","pdf işaretleme"],
      tagsEn: ["annotate pdf","highlight pdf"],
    },
  },
  {
    id: "pdf-kesit-al",
    tr: {
      title: "PDF Kesit Al: Sayfanın istediğin bölümünü seçip görsel olarak al",
      summary:
        "Sayfanın istediğin bölümünü seçip görsel olarak al. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-kesit-al",
    },
    en: {
      title: "Crop PDF to Image: Select part of a page and save it as an image",
      summary:
        "Select part of a page and save it as an image. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/crop-pdf-to-image",
    },
    keywords: {
      tr: ["pdf kesit alma","pdf'ten görsel kırpma"],
      en: ["crop pdf to image","pdf snapshot"],
      tagsTr: ["pdf kesit alma","pdf'ten görsel kırpma"],
      tagsEn: ["crop pdf to image","pdf snapshot"],
    },
  },
  {
    id: "pdf-qr-ekle",
    tr: {
      title: "PDF'ye QR Kod Ekle: Bağlantını QR koda çevirip sayfada istediğin yere yerleştir",
      summary:
        "Bağlantını QR koda çevirip sayfada istediğin yere yerleştir. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-qr-ekle",
    },
    en: {
      title: "Add QR Code to PDF: Turn a link into a QR code and place it on the page",
      summary:
        "Turn a link into a QR code and place it on the page. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/add-qr-code-to-pdf",
    },
    keywords: {
      tr: ["pdf qr kod ekleme"],
      en: ["add qr code to pdf"],
      tagsTr: ["pdf qr kod ekleme"],
      tagsEn: ["add qr code to pdf"],
    },
  },
  {
    id: "pdf-birlestir-icindekiler",
    tr: {
      title: "Birleştir + İçindekiler: Birden çok PDF'i birleştir, başına içindekiler sayfası ekle",
      summary:
        "Birden çok PDF'i birleştir, başına içindekiler sayfası ekle. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-birlestir-icindekiler",
    },
    en: {
      title: "Merge PDF with Table of Contents: Merge several PDFs and add a table of contents page",
      summary:
        "Merge several PDFs and add a table of contents page. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/merge-pdf-table-of-contents",
    },
    keywords: {
      tr: ["pdf birleştirme içindekiler"],
      en: ["merge pdf with table of contents"],
      tagsTr: ["pdf birleştirme içindekiler"],
      tagsEn: ["merge pdf with table of contents"],
    },
  },
  {
    id: "sayfa-duzeni",
    tr: {
      title: "Sayfa Düzeni: Birden çok sayfayı tek kâğıda diz",
      summary:
        "Birden çok sayfayı tek kâğıda diz. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/sayfa-duzeni",
    },
    en: {
      title: "PDF Page Layout: Arrange several pages on one sheet",
      summary:
        "Arrange several pages on one sheet. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-page-layout",
    },
    keywords: {
      tr: ["pdf sayfa düzeni","tek kağıda birden fazla sayfa"],
      en: ["pdf pages per sheet","n-up pdf"],
      tagsTr: ["pdf sayfa düzeni","tek kağıda birden fazla sayfa"],
      tagsEn: ["pdf pages per sheet","n-up pdf"],
    },
  },
  {
    id: "pdf-to-udf",
    tr: {
      title: "PDF'ten UDF'ye: PDF'teki metinden UDF dosyası oluştur",
      summary:
        "PDF'teki metinden UDF dosyası oluştur. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-to-udf",
    },
    en: {
      title: "PDF to UDF: Create a UDF file from the text of a PDF",
      summary:
        "Create a UDF file from the text of a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-udf",
    },
    keywords: {
      tr: ["pdf udf çevirme"],
      en: ["pdf to udf"],
      tagsTr: ["pdf udf çevirme"],
      tagsEn: ["pdf to udf"],
    },
  },
  {
    id: "word-to-udf",
    tr: {
      title: "Word'den UDF'ye: Word belgesinden UDF dosyası oluştur",
      summary:
        "Word belgesinden UDF dosyası oluştur. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/word-to-udf",
    },
    en: {
      title: "Word to UDF: Create a UDF file from a Word document",
      summary:
        "Create a UDF file from a Word document. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/word-to-udf",
    },
    keywords: {
      tr: ["word udf çevirme"],
      en: ["word to udf","docx to udf"],
      tagsTr: ["word udf çevirme"],
      tagsEn: ["word to udf","docx to udf"],
    },
  },
  {
    id: "udf-to-word",
    tr: {
      title: "UDF'den Word'e: UDF belgesinin metnini Word dosyası olarak al",
      summary:
        "UDF belgesinin metnini Word dosyası olarak al. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/udf-to-word",
    },
    en: {
      title: "UDF to Word: Get the text of a UDF document as a Word file",
      summary:
        "Get the text of a UDF document as a Word file. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/udf-to-word",
    },
    keywords: {
      tr: ["udf word çevirme"],
      en: ["udf to word"],
      tagsTr: ["udf word çevirme"],
      tagsEn: ["udf to word"],
    },
  },
  {
    id: "udf-viewer",
    tr: {
      title: "UDF Görüntüleyici: UDF dosyasını program kurmadan aç ve oku",
      summary:
        "UDF dosyasını program kurmadan aç ve oku. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/udf-viewer",
    },
    en: {
      title: "UDF Viewer: Open and read a UDF file without installing software",
      summary:
        "Open and read a UDF file without installing software. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/udf-viewer",
    },
    keywords: {
      tr: ["udf açma","udf görüntüleyici"],
      en: ["udf viewer","open udf file"],
      tagsTr: ["udf açma","udf görüntüleyici"],
      tagsEn: ["udf viewer","open udf file"],
    },
  },
  {
    id: "image-to-udf",
    tr: {
      title: "Görsel ve TIFF'ten UDF'ye: JPG, PNG ve TIFF görsellerinden UDF oluştur",
      summary:
        "JPG, PNG ve TIFF görsellerinden UDF oluştur. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/image-to-udf",
    },
    en: {
      title: "Image and TIFF to UDF: Create a UDF from JPG, PNG and TIFF images",
      summary:
        "Create a UDF from JPG, PNG and TIFF images. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/image-to-udf",
    },
    keywords: {
      tr: ["jpg udf çevirme","tiff udf çevirme"],
      en: ["image to udf","tiff to udf"],
      tagsTr: ["jpg udf çevirme","tiff udf çevirme"],
      tagsEn: ["image to udf","tiff to udf"],
    },
  },
  {
    id: "txt-to-pdf",
    tr: {
      title: "TXT'den PDF'e: Düz metin dosyasını PDF yap",
      summary:
        "Düz metin dosyasını PDF yap. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/txt-to-pdf",
    },
    en: {
      title: "TXT to PDF: Turn a plain text file into a PDF",
      summary:
        "Turn a plain text file into a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/txt-to-pdf",
    },
    keywords: {
      tr: ["txt pdf çevirme"],
      en: ["txt to pdf"],
      tagsTr: ["txt pdf çevirme"],
      tagsEn: ["txt to pdf"],
    },
  },
  {
    id: "markdown-to-pdf",
    tr: {
      title: "Markdown'dan PDF'e: Markdown dosyasını başlık ve listeleriyle PDF yap",
      summary:
        "Markdown dosyasını başlık ve listeleriyle PDF yap. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/markdown-to-pdf",
    },
    en: {
      title: "Markdown to PDF: Turn a Markdown file into a PDF with headings and lists",
      summary:
        "Turn a Markdown file into a PDF with headings and lists. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/markdown-to-pdf",
    },
    keywords: {
      tr: ["markdown pdf çevirme"],
      en: ["markdown to pdf","md to pdf"],
      tagsTr: ["markdown pdf çevirme"],
      tagsEn: ["markdown to pdf","md to pdf"],
    },
  },
  {
    id: "rtf-to-pdf",
    tr: {
      title: "RTF'den PDF'e: RTF belgesinin metnini PDF yap",
      summary:
        "RTF belgesinin metnini PDF yap. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/rtf-to-pdf",
    },
    en: {
      title: "RTF to PDF: Turn the text of an RTF document into a PDF",
      summary:
        "Turn the text of an RTF document into a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/rtf-to-pdf",
    },
    keywords: {
      tr: ["rtf pdf çevirme"],
      en: ["rtf to pdf"],
      tagsTr: ["rtf pdf çevirme"],
      tagsEn: ["rtf to pdf"],
    },
  },
  {
    id: "odt-to-pdf",
    tr: {
      title: "ODT'den PDF'e: ODT belgesinin metnini PDF yap",
      summary:
        "ODT belgesinin metnini PDF yap. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/odt-to-pdf",
    },
    en: {
      title: "ODT to PDF: Turn the text of an ODT document into a PDF",
      summary:
        "Turn the text of an ODT document into a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/odt-to-pdf",
    },
    keywords: {
      tr: ["odt pdf çevirme"],
      en: ["odt to pdf"],
      tagsTr: ["odt pdf çevirme"],
      tagsEn: ["odt to pdf"],
    },
  },
  {
    id: "epub-to-pdf",
    tr: {
      title: "EPUB'tan PDF'e: EPUB e-kitabı PDF'e çevir",
      summary:
        "EPUB e-kitabı PDF'e çevir. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/epub-to-pdf",
    },
    en: {
      title: "EPUB to PDF: Convert an EPUB e-book to PDF",
      summary:
        "Convert an EPUB e-book to PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/epub-to-pdf",
    },
    keywords: {
      tr: ["epub pdf çevirme"],
      en: ["epub to pdf"],
      tagsTr: ["epub pdf çevirme"],
      tagsEn: ["epub to pdf"],
    },
  },
  {
    id: "pdf-to-epub",
    tr: {
      title: "PDF'ten EPUB'a: PDF'teki metni EPUB e-kitap olarak al",
      summary:
        "PDF'teki metni EPUB e-kitap olarak al. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-to-epub",
    },
    en: {
      title: "PDF to EPUB: Get the text of a PDF as an EPUB e-book",
      summary:
        "Get the text of a PDF as an EPUB e-book. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-epub",
    },
    keywords: {
      tr: ["pdf epub çevirme"],
      en: ["pdf to epub"],
      tagsTr: ["pdf epub çevirme"],
      tagsEn: ["pdf to epub"],
    },
  },
  {
    id: "pdf-to-markdown",
    tr: {
      title: "PDF'ten Markdown'a: PDF'teki metni Markdown dosyası olarak al",
      summary:
        "PDF'teki metni Markdown dosyası olarak al. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-to-markdown",
    },
    en: {
      title: "PDF to Markdown: Get the text of a PDF as a Markdown file",
      summary:
        "Get the text of a PDF as a Markdown file. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-to-markdown",
    },
    keywords: {
      tr: ["pdf markdown çevirme"],
      en: ["pdf to markdown"],
      tagsTr: ["pdf markdown çevirme"],
      tagsEn: ["pdf to markdown"],
    },
  },
  {
    id: "e-basvuru-uyumluluk",
    tr: {
      title: "E-başvuru Uyumluluk Kontrolü: Yüklemeden önce dosyanın boyutunu ve temel özelliklerini kontrol et",
      summary:
        "Yüklemeden önce dosyanın boyutunu ve temel özelliklerini kontrol et. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/e-basvuru-uyumluluk",
    },
    en: {
      title: "E-application File Check: Check your file's size and basic properties before uploading",
      summary:
        "Check your file's size and basic properties before uploading. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/e-basvuru-uyumluluk",
    },
    keywords: {
      tr: ["e-başvuru dosya kontrolü"],
      en: ["check pdf before upload"],
      tagsTr: ["e-başvuru dosya kontrolü"],
      tagsEn: ["check pdf before upload"],
    },
  },
  {
    id: "dilekce-sablonlari",
    tr: {
      title: "Dilekçe Şablonları: Şablonu seç, bilgilerini yaz, dilekçeni indir",
      summary:
        "Şablonu seç, bilgilerini yaz, dilekçeni indir. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/dilekce-sablonlari",
    },
    en: {
      title: "Petition Templates: Pick a template, fill in your details and download",
      summary:
        "Pick a template, fill in your details and download. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/dilekce-sablonlari",
    },
    keywords: {
      tr: ["dilekçe şablonu","dilekçe örneği"],
      en: ["petition templates turkey"],
      tagsTr: ["dilekçe şablonu","dilekçe örneği"],
      tagsEn: ["petition templates turkey"],
    },
  },
  {
    id: "kimlik-karti-tek-sayfa",
    tr: {
      title: "Kimlik Ön–Arka Tek Sayfa: Kimliğin iki yüzünü bir A4 sayfada topla",
      summary:
        "Kimliğin iki yüzünü bir A4 sayfada topla. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/kimlik-karti-tek-sayfa",
    },
    en: {
      title: "ID Card Front and Back on One Page: Put both sides of an ID card on one A4 page",
      summary:
        "Put both sides of an ID card on one A4 page. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/kimlik-karti-tek-sayfa",
    },
    keywords: {
      tr: ["kimlik ön arka tek sayfa","kimlik fotokopisi pdf"],
      en: ["id card front and back one page"],
      tagsTr: ["kimlik ön arka tek sayfa","kimlik fotokopisi pdf"],
      tagsEn: ["id card front and back one page"],
    },
  },
  {
    id: "tiff-to-pdf",
    tr: {
      title: "TIFF'ten PDF'e: TIFF taramalarını PDF yap",
      summary:
        "TIFF taramalarını PDF yap. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/tiff-to-pdf",
    },
    en: {
      title: "TIFF to PDF: Turn TIFF scans into a PDF",
      summary:
        "Turn TIFF scans into a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/tiff-to-pdf",
    },
    keywords: {
      tr: ["tiff pdf çevirme"],
      en: ["tiff to pdf"],
      tagsTr: ["tiff pdf çevirme"],
      tagsEn: ["tiff to pdf"],
    },
  },
  {
    id: "pdf-ust-alt-bilgi",
    tr: {
      title: "Üst / Alt Bilgi Ekle: Sayfalara üst ve alt bilgi, tarih ve numara ekle",
      summary:
        "Sayfalara üst ve alt bilgi, tarih ve numara ekle. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-ust-alt-bilgi",
    },
    en: {
      title: "Add PDF Header and Footer: Add headers, footers, dates and numbers to pages",
      summary:
        "Add headers, footers, dates and numbers to pages. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-ust-alt-bilgi",
    },
    keywords: {
      tr: ["pdf üst bilgi alt bilgi ekleme"],
      en: ["add header and footer to pdf"],
      tagsTr: ["pdf üst bilgi alt bilgi ekleme"],
      tagsEn: ["add header and footer to pdf"],
    },
  },
  {
    id: "pdf-sesli-oku",
    tr: {
      title: "Sesli Okuma: PDF'teki yazıyı sesli dinle",
      summary:
        "PDF'teki yazıyı sesli dinle. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/pdf-sesli-oku",
    },
    en: {
      title: "PDF Read Aloud: Listen to the text of a PDF",
      summary:
        "Listen to the text of a PDF. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/pdf-sesli-oku",
    },
    keywords: {
      tr: ["pdf sesli okuma","pdf dinleme"],
      en: ["pdf read aloud","pdf to speech"],
      tagsTr: ["pdf sesli okuma","pdf dinleme"],
      tagsEn: ["pdf read aloud","pdf to speech"],
    },
  },
  {
    id: "ai-fotograf-studyosu",
    tr: {
      title: "Fotoğraf Stüdyosu: Fotoğrafını tarayıcıda düzenle",
      summary:
        "Fotoğrafını tarayıcıda düzenle. Dosyaların cihazında işlenir.",
      link: "https://www.pdfplatform.app/tools/ai-fotograf-studyosu",
    },
    en: {
      title: "AI Photo Studio: Edit your photo in the browser",
      summary:
        "Edit your photo in the browser. Your files are processed on your device.",
      link: "https://www.pdfplatform.app/en/tools/ai-photo-studio",
    },
    keywords: {
      tr: ["fotoğraf arka plan silme","yapay zeka fotoğraf düzenleme"],
      en: ["ai photo editor in browser"],
      tagsTr: ["fotoğraf arka plan silme","yapay zeka fotoğraf düzenleme"],
      tagsEn: ["ai photo editor in browser"],
    },
  },
  {
    id: "watermark",
    tr: {
      title: "Filigran Ekle: Sayfalara metin ya da görsel filigran ekle",
      summary:
        "Sayfalara metin ya da görsel filigran ekle. Dosyan bize gelir, iş bitince bizden silinir.",
      link: "https://www.pdfplatform.app/tools/watermark",
    },
    en: {
      title: "Watermark PDF: Add a text or image watermark to pages",
      summary:
        "Add a text or image watermark to pages. Your file comes to us and is deleted from our side when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/watermark",
    },
    keywords: {
      tr: ["pdf filigran ekleme"],
      en: ["watermark pdf"],
      tagsTr: ["pdf filigran ekleme"],
      tagsEn: ["watermark pdf"],
    },
  },
  {
    id: "page-numbers",
    tr: {
      title: "Sayfa Numarası: Biçimini ve yerini seçip sayfalara numara ekle",
      summary:
        "Biçimini ve yerini seçip sayfalara numara ekle. Dosyan bize gelir, iş bitince bizden silinir.",
      link: "https://www.pdfplatform.app/tools/page-numbers",
    },
    en: {
      title: "Add Page Numbers to PDF: Choose a format and position and number your pages",
      summary:
        "Choose a format and position and number your pages. Your file comes to us and is deleted from our side when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/page-numbers",
    },
    keywords: {
      tr: ["pdf sayfa numarası ekleme"],
      en: ["add page numbers to pdf"],
      tagsTr: ["pdf sayfa numarası ekleme"],
      tagsEn: ["add page numbers to pdf"],
    },
  },
  {
    id: "pdf-yatay-yap",
    tr: {
      title: "PDF Yatay Yap: Dikey sayfaları yatay kâğıda yerleştir ya da bölerek çevir",
      summary:
        "Dikey sayfaları yatay kâğıda yerleştir ya da bölerek çevir. Dosyan bize gelir, iş bitince bizden silinir.",
      link: "https://www.pdfplatform.app/tools/pdf-yatay-yap",
    },
    en: {
      title: "Portrait to Landscape PDF: Fit portrait pages onto landscape sheets or split them",
      summary:
        "Fit portrait pages onto landscape sheets or split them. Your file comes to us and is deleted from our side when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/portrait-to-landscape-pdf",
    },
    keywords: {
      tr: ["dikey pdf yatay yapma"],
      en: ["portrait to landscape pdf"],
      tagsTr: ["dikey pdf yatay yapma"],
      tagsEn: ["portrait to landscape pdf"],
    },
  },
  {
    id: "pdf-tablo-buyut",
    tr: {
      title: "PDF Tablo Büyüt: Küçük yazılı tabloyu sayfayı dolduracak şekilde büyüt",
      summary:
        "Küçük yazılı tabloyu sayfayı dolduracak şekilde büyüt; dikey ya da yatay seç. Dosyan bize gelir, iş bitince bizden silinir. Ücretli planda açılır.",
      link: "https://www.pdfplatform.app/tools/pdf-tablo-buyut",
    },
    en: {
      title: "Enlarge PDF Table: Make a small-print table fill the page",
      summary:
        "Make a small-print table fill the page, portrait or landscape. Your file comes to us and is deleted from our side when the job is done. Paid plan required.",
      link: "https://www.pdfplatform.app/en/tools/enlarge-pdf-table",
    },
    keywords: {
      tr: ["pdf tablo yazısı büyütme"],
      en: ["enlarge text in pdf table"],
      tagsTr: ["pdf tablo büyütme"],
      tagsEn: ["enlarge pdf table"],
    },
  },
  {
    id: "hassas-veri-gizle",
    tr: {
      title: "Hassas Veri Gizle: Hassas bilgileri bulup belgeden kaldır",
      summary:
        "Hassas bilgileri bulup belgeden kaldır. Dosyan bize gelir, iş bitince bizden silinir. İsim/adres tespiti seçilirse metin yapay zekâya da gider. Ücretli planda açılır.",
      link: "https://www.pdfplatform.app/tools/hassas-veri-gizle",
    },
    en: {
      title: "Redact PDF: Find sensitive details and remove them from the document",
      summary:
        "Find sensitive details and remove them from the document. Your file comes to us and is deleted from our side when the job is done. With name and address detection, the text also goes to the AI. Paid plan required.",
      link: "https://www.pdfplatform.app/en/tools/redact-pdf",
    },
    keywords: {
      tr: ["pdf veri gizleme","pdf karartma"],
      en: ["redact pdf"],
      tagsTr: ["pdf veri gizleme","pdf karartma"],
      tagsEn: ["redact pdf"],
    },
  },
  {
    id: "pdf-duzenle",
    tr: {
      title: "PDF Düzenle: PDF'teki yazıyı düzelt; görsel, şekil ve imza ekle",
      summary:
        "PDF'teki yazıyı düzelt; görsel, şekil ve imza ekle. Dosyan bize gelir, iş bitince bizden silinir.",
      link: "https://www.pdfplatform.app/tools/pdf-duzenle",
    },
    en: {
      title: "Edit PDF: Fix text in a PDF and add images, shapes and signatures",
      summary:
        "Fix text in a PDF and add images, shapes and signatures. Your file comes to us and is deleted from our side when the job is done.",
      link: "https://www.pdfplatform.app/en/tools/edit-pdf",
    },
    keywords: {
      tr: ["pdf düzenleme","pdf yazı değiştirme"],
      en: ["edit pdf","edit pdf text"],
      tagsTr: ["pdf düzenleme","pdf yazı değiştirme"],
      tagsEn: ["edit pdf","edit pdf text"],
    },
  },
  {
    id: "imza-iste",
    tr: {
      title: "İmza İste: Belgeni e-postayla imzaya gönder, durumunu takip et",
      summary:
        "Belgeni e-postayla imzaya gönder, durumunu takip et. Belge ve imzalı kopya sen silene kadar saklanır.",
      link: "https://www.pdfplatform.app/tools/imza-iste",
    },
    en: {
      title: "Request a Signature: Email a document for signature and track its status",
      summary:
        "Email a document for signature and track its status. The document and signed copy are kept until you delete them.",
      link: "https://www.pdfplatform.app/en/tools/request-signature",
    },
    keywords: {
      tr: ["imza isteme","uzaktan imza"],
      en: ["request signature online","send document for signature"],
      tagsTr: ["imza isteme","uzaktan imza"],
      tagsEn: ["request signature online","send document for signature"],
    },
  },
  {
    id: "pdf-ozetle",
    tr: {
      title: "PDF Özetle: Uzun PDF'in başlık, ana konular, önemli noktalar ve sonucunu çıkar",
      summary:
        "Uzun PDF'in başlık, ana konular, önemli noktalar ve sonucunu çıkar. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-ozetle",
    },
    en: {
      title: "Summarize PDF: Get the title, topics, key points and conclusion of a long PDF",
      summary:
        "Get the title, topics, key points and conclusion of a long PDF. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/summarize-pdf",
    },
    keywords: {
      tr: ["pdf özetleme"],
      en: ["summarize pdf","ai pdf summary"],
      tagsTr: ["pdf özetleme"],
      tagsEn: ["summarize pdf","ai pdf summary"],
    },
  },
  {
    id: "pdf-sohbet",
    tr: {
      title: "PDF ile Sohbet: Belgene soru sor, belgeye dayalı yanıt al",
      summary:
        "Belgene soru sor, belgeye dayalı yanıt al. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-sohbet",
    },
    en: {
      title: "Chat with PDF: Ask your document questions and get answers based on it",
      summary:
        "Ask your document questions and get answers based on it. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/chat-with-pdf",
    },
    keywords: {
      tr: ["pdf ile sohbet","pdf'e soru sorma"],
      en: ["chat with pdf"],
      tagsTr: ["pdf ile sohbet","pdf'e soru sorma"],
      tagsEn: ["chat with pdf"],
    },
  },
  {
    id: "pdf-ceviri",
    tr: {
      title: "PDF Çeviri: PDF'i seçtiğin dile çevir; sayfa düzeni korunmaya çalışılır",
      summary:
        "PDF'i seçtiğin dile çevir; sayfa düzeni korunmaya çalışılır. Dosyan bize gelir, iş bitince bizden silinir. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-ceviri",
    },
    en: {
      title: "Translate PDF: Translate a PDF while trying to keep its layout",
      summary:
        "Translate a PDF while trying to keep its layout. Your file comes to us and is deleted from our side when the job is done. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/translate-pdf",
    },
    keywords: {
      tr: ["pdf çeviri"],
      en: ["translate pdf"],
      tagsTr: ["pdf çeviri"],
      tagsEn: ["translate pdf"],
    },
  },
  {
    id: "pdf-sinav-olustur",
    tr: {
      title: "Soru / Test Oluştur: Ders notundan soru üret, çöz ya da PDF olarak indir",
      summary:
        "Ders notundan soru üret, çöz ya da PDF olarak indir. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-sinav-olustur",
    },
    en: {
      title: "PDF Quiz Generator: Generate questions from notes, solve them or download as PDF",
      summary:
        "Generate questions from notes, solve them or download as PDF. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/pdf-quiz-generator",
    },
    keywords: {
      tr: ["pdf'ten soru oluşturma","yapay zeka test hazırlama"],
      en: ["pdf quiz generator"],
      tagsTr: ["pdf'ten soru oluşturma","yapay zeka test hazırlama"],
      tagsEn: ["pdf quiz generator"],
    },
  },
  {
    id: "pdf-karsilastir",
    tr: {
      title: "PDF Karşılaştır: İki sürüm arasında eklenen, çıkarılan ve değişen yerleri gör",
      summary:
        "İki sürüm arasında eklenen, çıkarılan ve değişen yerleri gör. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-karsilastir",
    },
    en: {
      title: "Compare PDFs: See what was added, removed or changed between two versions",
      summary:
        "See what was added, removed or changed between two versions. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/compare-pdf",
    },
    keywords: {
      tr: ["pdf karşılaştırma"],
      en: ["compare pdf"],
      tagsTr: ["pdf karşılaştırma"],
      tagsEn: ["compare pdf"],
    },
  },
  {
    id: "pdf-veri-cikar",
    tr: {
      title: "Veri Çıkar: Fatura ya da tablodaki alanları ayıkla, CSV veya JSON olarak al",
      summary:
        "Fatura ya da tablodaki alanları ayıkla, CSV veya JSON olarak al. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/pdf-veri-cikar",
    },
    en: {
      title: "Extract Data from PDF: Extract fields from invoices or tables as CSV or JSON",
      summary:
        "Extract fields from invoices or tables as CSV or JSON. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/extract-data-from-pdf",
    },
    keywords: {
      tr: ["pdf'ten veri çıkarma","fatura veri okuma"],
      en: ["extract data from pdf"],
      tagsTr: ["pdf'ten veri çıkarma","fatura veri okuma"],
      tagsEn: ["extract data from pdf"],
    },
  },
  {
    id: "ai-toplu-islem",
    tr: {
      title: "Toplu Yapay Zekâ: Birden çok PDF'i sırayla özetle, verisini çıkar ya da çevir",
      summary:
        "Birden çok PDF'i sırayla özetle, verisini çıkar ya da çevir. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/ai-toplu-islem",
    },
    en: {
      title: "Batch AI for PDFs: Summarize, extract or translate several PDFs in turn",
      summary:
        "Summarize, extract or translate several PDFs in turn. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/batch-process-pdf",
    },
    keywords: {
      tr: ["toplu pdf özetleme"],
      en: ["batch process pdf ai"],
      tagsTr: ["toplu pdf özetleme"],
      tagsEn: ["batch process pdf ai"],
    },
  },
  {
    id: "sozlesme-denetci",
    tr: {
      title: "Sözleşme Denetçisi: Tarafını seç; riskli maddeler belgede işaretlensin",
      summary:
        "Tarafını seç; riskli maddeler belgede işaretlensin. Yapay zekâ hakkı ya da kredi gerekir.",
      link: "https://www.pdfplatform.app/tools/sozlesme-denetci",
    },
    en: {
      title: "Contract Auditor: Choose your side and see risky clauses marked on the document",
      summary:
        "Choose your side and see risky clauses marked on the document. Requires AI quota or credits.",
      link: "https://www.pdfplatform.app/en/tools/contract-review-ai",
    },
    keywords: {
      tr: ["sözleşme analizi","sözleşme risk kontrolü"],
      en: ["ai contract review"],
      tagsTr: ["sözleşme analizi","sözleşme risk kontrolü"],
      tagsEn: ["ai contract review"],
    },
  },
];
