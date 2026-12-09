/**
 * Araç videolarının açıklamalarındaki "bu araç NE İŞE YARAR" metni.
 *
 * Başlık + özet aracın adını söylüyor ama çoğu kişi "OCR ne?", "düzleştirmek ne demek?" diye soruyor.
 * Burada her araç için günlük hayattan, kısa ve doğrulanmış bir açıklama var: ne zaman gerekir, ne elde edilir.
 * Gizlilik iddiası YOK (o, kataloğun özetinde ve `onDeviceTools.ts` ile uyumlu); burada yalnız aracın işlevi anlatılır.
 * Her katalog satırının bir karşılığı olmalı (test bunu denetler). Uydurma iddia ekleme.
 */

export type ToolReelAbout = { tr: string; en: string };

export const TOOL_REEL_ABOUT: Record<string, ToolReelAbout> = {
  compress: {
    tr: "E-postaya, e-Devlet'e ya da bir başvuru formuna yüklerken “dosya çok büyük” hatası mı alıyorsun? PDF Sıkıştır, belgeyi gönderilebilir boyuta indirir. Hedef bir boyut belirleyebilir ya da kaliteyi kendin seçebilirsin.",
    en: "Getting a “file too large” error when you email a PDF or upload it to a form? Compress PDF brings the document down to a size you can send. Set a target size or choose the quality yourself.",
  },
  merge: {
    tr: "Fatura, sayfa, ek belge… elindeki birkaç PDF'i tek dosyada toplamak istediğinde işine yarar. Dosyaları sürükleyip istediğin sıraya dizersin; sonuç tek bir PDF olur. Başvuru ve ek belge göndermek için idealdir.",
    en: "Handy when you have several PDFs — invoices, pages, attachments — and want one file. Drag the files into the order you want and get a single PDF. Ideal for applications and sending supporting documents.",
  },
  "cv-olustur": {
    tr: "Sıfırdan CV tasarlamakla uğraşma: şablonu seç, bilgilerini gir, CV'n yanında canlı şekillensin. Yerleşik bir kontrol, başvuru sistemlerinin CV'ni okuyup okuyamayacağını gösterir. Sonuç PDF olarak iner, iş başvurusuna hazırdır.",
    en: "Skip designing a CV from scratch: pick a template, enter your details and watch it take shape live. A built-in check shows whether recruiting systems can read your CV. It downloads as a PDF, ready for job applications.",
  },
  "grayscale-pdf": {
    tr: "Renkli bir belgeyi siyah-beyaza çevirir. Yazıcıda renkli mürekkep harcamamak, belgeyi sadeleştirmek ya da fotokopi gibi görünmesini istemek için kullanılır. Metin seçilebilir kalır.",
    en: "Turns a colour document black-and-white. Use it to save colour ink when printing, to simplify a document, or to get a photocopy look. The text stays selectable.",
  },
  "flatten-pdf": {
    tr: "Doldurulmuş formdaki alanlar ve notlar hâlâ değiştirilebilir durumdadır. Düzleştirme bunları sayfanın üzerine sabitler: gönderdiğin belge karşı tarafta kaymaz, bozulmaz, içindeki cevaplar tek tıkla silinemez.",
    en: "Fields and annotations in a filled-in form can still be changed. Flattening fixes them onto the page, so the document you send looks the same for the recipient and its answers can't be edited with a click.",
  },
  "pdf-to-word": {
    tr: "Elindeki PDF'te bir şeyi değiştirmen gerekiyorsa en kolay yol onu Word'e çevirmektir. Sonuç Word'de açılıp düzenlenebilen bir belge olur: metni düzeltir, ekleme yapar, sonra yeniden PDF alabilirsin.",
    en: "If you need to change something in a PDF, the easiest way is to turn it into Word. The result opens in Word as an editable document: fix the text, add to it, and save it as a PDF again.",
  },
  "pdf-to-excel": {
    tr: "PDF içindeki tabloyu elle Excel'e yazmak yerine aktar. Rakamlar hücrelere gelir; toplayabilir, sıralayabilir, formül yazabilirsin. Rapor, ekstre ve fiyat listesi gibi tablolu belgelerde işe yarar.",
    en: "Instead of retyping a table from a PDF into Excel, move it over. The numbers land in cells, so you can add, sort and use formulas. Useful for reports, statements and price lists.",
  },
  "pdf-to-ppt": {
    tr: "Elinde yalnızca PDF olan bir sunumu yeniden düzenlemek istiyorsan, sayfaları PowerPoint slaytlarına çevir. Her sayfa slayta görüntü olarak yerleşir; üstüne ekleme yapabilirsin ama sayfadaki yazılar tek tek değiştirilemez.",
    en: "If you only have a presentation as a PDF and want to rework it, turn the pages into PowerPoint slides. Each page is placed on its slide as an image: you can add things on top, but the text on the page can't be edited.",
  },
  "word-to-pdf": {
    tr: "Word dosyası açan kişinin bilgisayarına, yazı tiplerine ve sürümüne göre kayabilir. PDF her yerde aynı görünür. Özgeçmiş, dilekçe ya da sözleşme göndermeden önce Word belgeni PDF'e çevir.",
    en: "A Word file can shift depending on the recipient's computer, fonts and version. A PDF looks the same everywhere. Convert your Word document before sending a CV, a letter or a contract.",
  },
  "excel-to-pdf": {
    tr: "Excel tablosunu başkasına gönderirken sütunların kayması ya da hücrelerin değiştirilmesi sorun olabilir. PDF'e çevirince tablo olduğu gibi görünür ve kolayca paylaşılır; teklif, rapor ve listeler için uygundur.",
    en: "When you send an Excel sheet, columns can shift and cells can be changed. As a PDF the table looks as it should and is easy to share — good for quotes, reports and lists.",
  },
  "ppt-to-pdf": {
    tr: "Sunum dosyası başka bilgisayarda yazı tipi ya da düzen değiştirebilir. PDF yapınca slaytlar her cihazda aynı görünür; sunum öncesi göndermek ya da çıktı almak için kullanışlıdır.",
    en: "A presentation file can change fonts or layout on another computer. As a PDF the slides look the same on every device — handy for sending ahead of a talk or printing.",
  },
  "pdf-to-text": {
    tr: "Bir belgenin yalnızca yazısına ihtiyacın varsa onu düz metin olarak alırsın: kopyalayıp başka yere yapıştırabilir, notlarına ekleyebilir ya da bir düzenleyicide kullanabilirsin. Tablo, görsel ve düzen gelmez; sadece yazı gelir.",
    en: "If you only need the words of a document, get them as plain text: copy and paste them elsewhere, add them to your notes or use them in an editor. Tables, images and layout don't come along — just the text.",
  },
  "pdf-to-pdfa": {
    tr: "Bazı kurumlar belgeyi uzun süre saklanabilecek arşiv biçiminde (PDF/A) ister. Bu araç belgeni o biçime çevirir; yazı tipleri dosyanın içine gömülür, böylece belge yıllar sonra da aynı görünür.",
    en: "Some institutions ask for documents in a long-term archival format (PDF/A). This tool converts yours; the fonts are embedded in the file, so it still looks the same years later.",
  },
  "deskew-pdf": {
    tr: "Telefonla ya da tarayıcıyla çekilen sayfalar çoğu zaman hafif eğri çıkar. Bu araç eğri sayfaları düzeltip düz hâle getirir; belge daha okunaklı ve profesyonel görünür. Zaten yazı katmanı olan sayfalara dokunmaz.",
    en: "Pages shot with a phone or scanner often come out slightly crooked. This tool straightens them so the document is easier to read and looks more professional. Pages that already have a text layer are left alone.",
  },
  "repair-pdf": {
    tr: "“Dosya bozuk” ya da “açılamıyor” hatası veren PDF'i kurtarmayı dener. İndirme yarıda kesildiğinde ya da dosya zarar gördüğünde işe yarar; kurtarılabilen sayfalar yeni bir dosyada toplanır.",
    en: "Tries to rescue a PDF that says “file is damaged” or won't open. Useful when a download was cut off or a file got corrupted; whatever can be recovered is collected in a new file.",
  },
  "extract-images": {
    tr: "Bir PDF'in içindeki fotoğrafları tek tek ekran görüntüsü alarak kaydetmene gerek yok. Belgedeki tüm görseller ayrı dosyalar olarak çıkarılır ve ZIP içinde iner; sunum, tasarım ya da arşiv için kullanabilirsin.",
    en: "No need to screenshot pictures out of a PDF one by one. Every image in the document is extracted as its own file and downloaded in a ZIP — use them in presentations, designs or archives.",
  },
  "resize-pdf": {
    tr: "Sayfa boyutu uymayan bir belgeyi A4, A5 ya da Letter gibi standart bir ölçüye getirir. Yazıcıya göndermeden ya da bir kurumun istediği ölçüye uydurmadan önce kullanışlıdır; özel ölçü de girebilirsin.",
    en: "Brings a document with the wrong page size to a standard one like A4, A5 or Letter. Useful before printing or when an institution asks for a specific size; you can also enter a custom size.",
  },
  "flip-pdf": {
    tr: "Sayfaları yatay ya da dikey olarak ayna gibi çevirir. Ters taranmış ya da ters çıkmış bir belgeyi düzeltmek veya ayna görüntüsü gereken bir baskı için kullanılır.",
    en: "Mirrors pages horizontally or vertically. Use it to fix a document that was scanned or exported the wrong way round, or for a print that needs a mirror image.",
  },
  encrypt: {
    tr: "Kimlik, sözleşme ya da maaş bordrosu gibi gizli bir belgeyi göndermeden önce parolayla korursun; parolayı bilmeyen açamaz. İstersen yazdırma ve kopyalama gibi izinleri de sınırlayabilirsin.",
    en: "Before sending something private — an ID, a contract, a payslip — protect it with a password; only someone who knows it can open the file. You can also limit permissions such as printing and copying.",
  },
  "unlock-pdf": {
    tr: "Parolasını bildiğin ama her açışta şifre girmek zorunda kaldığın bir belgenin şifresini kaldırır. Yalnızca kendi belgelerin için kullan; sonuç şifresiz, rahat açılan bir PDF olur.",
    en: "Removes the password from a document you know the password for but are tired of typing every time. Use it only for your own files; the result is a PDF that opens without a password.",
  },
  "pdf-to-image": {
    tr: "PDF'in her sayfasını ayrı bir fotoğraf (görsel) olarak kaydeder. Bir sayfayı sosyal medyada paylaşmak, sunuma koymak ya da PDF açamayan bir yere görsel olarak yüklemek için kullanılır.",
    en: "Saves each page of a PDF as its own picture. Use it to share a page on social media, drop it into a presentation, or upload it somewhere that doesn't accept PDFs.",
  },
  "image-to-pdf": {
    tr: "Telefonla çektiğin fotoğrafları ya da görselleri tek bir PDF'e çevirir. Sıralarını belirlersin; başvuru için belge fotoğraflarını, makbuzları ya da notları tek dosyada göndermek için idealdir.",
    en: "Turns photos or images from your phone into a single PDF. You set the order — ideal for sending document photos, receipts or notes for an application in one file.",
  },
  "alternate-mix-pdf": {
    tr: "Çift taraflı tararken ön yüzler bir dosya, arka yüzler başka bir dosya olarak çıkar. Bu araç iki PDF'in sayfalarını sırayla birleştirir: 1. dosyadan bir, 2. dosyadan bir sayfa… Böylece belge doğru sayfa sırasına girer.",
    en: "When scanning double-sided, the fronts come out as one file and the backs as another. This tool interleaves the pages of the two PDFs — one from the first, one from the second — so the document ends up in the right order.",
  },
  "gorsel-sikistir": {
    tr: "Fotoğraf başvuru formuna ya da e-postaya yüklenemeyecek kadar büyükse boyutunu küçültür. Kaliteyi kendin ayarlarsın; ölçüyü küçültüp dosyayı hafifletebilirsin.",
    en: "If a photo is too big to upload to a form or attach to an email, this makes it smaller. You set the quality, and you can reduce the dimensions to make the file lighter.",
  },
  "resim-donusturucu": {
    tr: "Telefonundan gelen fotoğraf bilgisayarda açılmıyor ya da bir form yalnızca JPG istiyor. Fotoğrafın türünü seçtiğin türe çevirirsin; birden çok dosyayı birlikte çevirebilirsin. Dosyanın adını elle değiştirmek türünü değiştirmez.",
    en: "A photo from your phone will not open on your computer, or a form asks for JPG only. Convert the photo to the type you pick; you can convert several files together. Renaming a file by hand does not change its type.",
  },
  "fotograflari-birlestirme": {
    tr: "Bir forma tek görsel yüklemen gerekiyor ama elinde birkaç fotoğraf ya da ekran görüntüsü var. Hepsini alt alta ya da yan yana tek görselde birleştirirsin; sırayı kendin belirlersin.",
    en: "A form wants one image but you have several photos or screenshots. Join them into one image, top to bottom or side by side, and set the order yourself.",
  },
  "resimden-yaziya-cevir": {
    tr: "Bir notun ya da belgenin fotoğrafındaki yazıyı elle yeniden yazmak yerine araç okur, sen kopyalarsın. Net ve yazısı büyük fotoğraflarda sonuç daha iyi olur; okunan metni göndermeden önce gözden geçir.",
    en: "Instead of retyping the text in a photo of a note or document, the tool reads it and you copy it. Results are better with sharp photos and larger text; review the text before you send it.",
  },
  "exif-silme": {
    tr: "Telefonla çekilen fotoğraf, çekildiği yerin konumunu, cihaz adını ve zamanı içinde taşıyabilir. Paylaşmadan önce içinde neler olduğunu görür ve bu bilgileri silersin.",
    en: "A photo taken with a phone can carry the location where it was taken, the device name and the time. Before sharing, see what it holds and remove that data.",
  },
  "basvuru-fotografi-hazirla": {
    tr: "Sınav, vize, kimlik ya da iş başvurusu fotoğrafı reddedildiğinde ölçüyü elle tutturmak zor. Listeden kurumu seçersin, ölçüyü araç ayarlar; yüzünü çerçeveye sen ortalarsın.",
    en: "When an exam, visa, ID or job application rejects your photo, matching the size by hand is hard. Pick the organisation from the list and the tool sets the size; you centre your face in the frame.",
  },
  "qr-kod-olusturma": {
    tr: "Müşteri ya da misafir Wi-Fi şifresini her seferinde soruyor. Ağ adını ve şifreyi yazarsın, QR kod oluşur; masaya koyarsın, telefonunu okutan bağlanır. Web sitesi, telefon ve WhatsApp için de yapılır.",
    en: "Customers and guests keep asking for the Wi-Fi password. Type the network name and password to get a QR code; put it on the table and anyone who scans it can connect. Works for websites, phone numbers and WhatsApp too.",
  },
  "resim-buyutme": {
    tr: "Küçük bir logo ya da fotoğraf büyütülünce kareli görünür. 2, 3 ya da 4 kat büyütürsün; kenarlar net kalır. Büyütme olmayan ayrıntıyı yaratmaz, çok küçük görselden mucize beklenmez.",
    en: "A small logo or photo looks blocky when enlarged. Enlarge it 2, 3 or 4 times and the edges stay crisp. Enlarging cannot create missing detail, so do not expect miracles from a very small image.",
  },
  "fotograf-kirpma": {
    tr: "Profil alanı kare ister ama fotoğraf yatay ve içinde herkes var. Çerçeveyi fotoğraf üstünde sürüklersin, kare ya da 4:5 gibi hazır oran seçersin; çıkacak parça anında görünür.",
    en: "A profile slot wants a square but your photo is wide and full of people. Drag the frame over the photo and pick a ratio such as square or 4:5; the result shows instantly.",
  },
  "fotograf-dondurme": {
    tr: "Telefonla çekilen fotoğraf yan ya da ters görünüyor. 90 derece sola ya da sağa döndürür, ayna gibi çevirir ya da baş aşağı yaparsın; önizleme anında değişir, memnun kalınca kaydedersin.",
    en: "A phone photo shows up sideways or upside down. Rotate it 90 degrees either way, mirror it or flip it; the preview changes instantly and you save when happy.",
  },
  "online-fotograf-duzenleme": {
    tr: "Soluk ya da karanlık kalmış fotoğrafı parlaklık, kontrast, renk canlılığı, sıcaklık ve keskinlik çubuklarıyla canlandırırsın. Siyah-beyaz, sepya gibi hazır görünümler de vardır.",
    en: "Bring a dull or dark photo back to life with brightness, contrast, vibrance, warmth and sharpness sliders. Ready-made looks such as black and white or sepia are included.",
  },
  "resme-yazi-ekleme": {
    tr: "Fotoğrafın üzerine başlık, söz ya da emoji yazarsın. Yazıyı sürükleyerek istediğin yere koyar; boyutunu, rengini, kenar çizgisini ve arka kutusunu ayarlarsın.",
    en: "Write a title, a quote or an emoji on your photo. Drag the text where you want it and adjust its size, colour, outline and background box.",
  },
  "resme-cerceve-ekleme": {
    tr: "Düz fotoğrafa düz kenarlık, polaroid, çift çizgili, yuvarlak köşeli ya da gölgeli çerçeve eklersin. Kalınlığı ve rengi seçer, önizlemede görürsün.",
    en: "Add a plain border, polaroid, double line, rounded or shadow frame to a flat photo. Pick thickness and colour and see it in the preview.",
  },
  "resme-filigran-ekleme": {
    tr: "Fotoğrafını izinsiz kullanıma karşı yazı filigranıyla işaretlersin. Köşe, orta ya da tüm görsele tekrar eden desen seçer; eğimi, saydamlığı ve boyutu ayarlarsın. Tek fotoğraf ücretsizdir, çok fotoğrafı tek seferde işlemek Pro'dur.",
    en: "Mark your photo with a text watermark against unauthorised use. Choose corner, centre or a repeating pattern, and adjust tilt, transparency and size. One photo is free; processing many at once is Pro.",
  },
  "fotograf-bulaniklastirma": {
    tr: "Paylaşmadan önce yüzü, araç plakasını ya da kimlik numarasını gizlersin. Fotoğraf üzerinde dikdörtgen çizer, mozaik, bulanıklık ya da siyah kutu seçersin. Gizlenen alan geri getirilemez.",
    en: "Hide faces, number plates or ID numbers before sharing. Draw a rectangle on the photo and choose mosaic, blur or a black box. The hidden area cannot be brought back.",
  },
  "fotograf-kolaji-yapma": {
    tr: "Birkaç fotoğrafı seçer, yan yana, ızgara ya da bir büyük birkaç küçük gibi hazır yerleşimle tek görselde toplarsın. Boşluğu, köşe yuvarlaklığını ve zemin rengini ayarlarsın.",
    en: "Pick several photos and join them in one image with a ready layout: side by side, grid, or one large and a few small. Adjust gap, corner radius and background colour.",
  },
  "youtube-kucuk-resim-yapma": {
    tr: "Platformu seçer, başlığını yazar, istersen arka plana fotoğraf eklersin; YouTube küçük resmi, Instagram gönderisi ve hikâyesi, Pinterest, Facebook ve LinkedIn kapağı için başlıklı görsel hazır olur. Ölçüler yaygın değerlerdir, platformlar değiştirebilir.",
    en: "Pick a platform, type your title and optionally add a background photo to get a titled image for a YouTube thumbnail, Instagram post or story, Pinterest, Facebook or LinkedIn cover. Sizes are common values; platforms may change them.",
  },
  "exif-goruntuleyici": {
    tr: "Fotoğrafın içine gömülü kayıt cihazı, çekim zamanını, pozlama ayarlarını ve varsa konumu gösterir. Ekran görüntülerinde ve paylaşılmış fotoğraflarda bu bilgi çoğu zaman bulunmaz; rapor .txt olarak iner.",
    en: "The record embedded in a photo shows device, capture time, exposure settings and location if present. Screenshots and shared photos often lack it; the report downloads as .txt.",
  },
  "fotografi-yuvarlak-yapma": {
    tr: "Fotoğrafı daire biçiminde kırpar; yakınlaştırıp kaydırarak yüzü ortalarsın, istersen renkli halka eklersin. Çıktı köşeleri şeffaf PNG olur.",
    en: "Crops a photo into a circle; zoom and drag to centre the face and optionally add a coloured ring. The output is a PNG with transparent corners.",
  },
  "fotograftan-gif-yapma": {
    tr: "Birkaç fotoğrafı sırayla ekler, her karenin süresini ve boyutu seçersin; döngülü GIF hazır olur. GIF en çok 256 renkle sınırlıdır, fotoğraflarda hafif bantlaşma olabilir.",
    en: "Add a few photos in order, pick frame time and size, and get a looping GIF. GIF is limited to 256 colours, so photos may show slight banding.",
  },
  "instagram-fotograf-bolme": {
    tr: "Geniş fotoğrafı 2 ile 10 eşit parçaya böler; oranı (1:1, 4:5, 3:4) seçer, kesim çizgilerini önizlemede görürsün. Parçaları numara sırasıyla yüklersin.",
    en: "Splits a wide photo into 2 to 10 equal pieces; pick the ratio (1:1, 4:5, 3:4) and see the cut lines in the preview. Upload the pieces in number order.",
  },
  "toplu-resim-boyutlandirma": {
    tr: "Çok sayıda fotoğrafı tek seferde ayarlarsın: en uzun kenarı sınırlar, JPG, PNG ya da WebP'ye çevirir, isterse filigran eklersin; sonuç tek ZIP. Tek fotoğraf ücretsiz, çok fotoğrafı tek seferde işlemek Pro'dur.",
    en: "Set many photos at once: limit the longest edge, convert to JPG, PNG or WebP and optionally add a watermark; the result is one ZIP. One photo is free; processing many at once is Pro.",
  },
  "raw-jpg-cevirme": {
    tr: "Canon, Nikon, Sony gibi kameraların RAW dosyasının içine koyduğu hazır JPG önizlemeyi çıkarır. RAW'ı yeniden işlemez; pozlama ve renk düzeltmesi için Lightroom gibi bir program gerekir.",
    en: "Extracts the ready JPG preview that cameras such as Canon, Nikon and Sony embed in the RAW file. It does not reprocess the RAW; exposure and colour work needs a program like Lightroom.",
  },
  "fotograf-baski-boyutu": {
    tr: "Fotoğrafı 9×13'ten A3'e kâğıt boyutuna ve 300 DPI'a oturtur. Kâğıdı doldurur ya da tamamını gösterir; fotoğraf bu boyutta küçükse seni uyarır.",
    en: "Fits a photo to paper from 9x13 to A3 at 300 DPI. It either fills the paper or shows the whole photo, and warns you if the photo is too small for that size.",
  },
  "vesikalik-fotograf-baski-sayfasi": {
    tr: "Hazır fotoğrafı seçtiğin ebatta çoğaltıp tek sayfaya dizer; 4,5×6, 5×6, 3,5×4,5 cm gibi ebatlar, 10×15, 13×18 ya da A4 kâğıt. Yalnızca dizer, kurala uygunluğu denetlemez.",
    en: "Multiplies your ready photo at the chosen size and tiles it on one sheet; sizes such as 4.5x6, 5x6 and 3.5x4.5 cm on 10x15, 13x18 or A4 paper. It only tiles; it does not check rule compliance.",
  },
  "seffaf-imza-yapma": {
    tr: "Beyaz kâğıda attığın imzanın fotoğrafını çeker; araç kâğıdı siler, imzayı şeffaf PNG yapar ve boş kenarları kırpar. Mürekkep rengini siyah ya da mavi seçersin.",
    en: "Take a photo of your signature on white paper; the tool removes the paper, makes the signature a transparent PNG and trims empty edges. Pick black or blue ink.",
  },
  "toplu-dosya-adi-degistirme": {
    tr: "Yeni ad, başlangıç numarası ve rakam sayısını seçersin; dosyalar sırayla yeniden adlandırılıp ZIP olarak iner. İstersen ada tarih eklenir; dosyaların içeriği değişmez.",
    en: "Pick a new name, start number and digit count; files are renamed in order and downloaded as a ZIP. A date can be added; file contents do not change.",
  },
  "fotografa-telif-hakki-ekleme": {
    tr: "Fotoğrafçı adı ve telif notu dosyanın içine yazılır; JPG'de görüntüye dokunulmaz, eski kamera ve konum bilgileri silinir. Not hukuki koruma sağlamaz ve silinebilir.",
    en: "Photographer name and copyright note are written inside the file; JPG pixels are untouched and old camera and location data are removed. The note is not legal protection and can be deleted.",
  },
  "resimden-renk-bulma": {
    tr: "Fotoğrafın en baskın renklerini HEX kodu ve yüzdesiyle listeler; renge tıklayınca kod kopyalanır, palet PNG olarak iner.",
    en: "Lists the dominant colours with HEX codes and percentages; click a colour to copy it and download the palette as PNG.",
  },
  "kontak-sayfasi": {
    tr: "Fotoğrafları küçük önizlemeler halinde A4 PDF sayfalarına dizer; satırdaki fotoğraf sayısını seçer, dosya adlarını altına yazdırabilirsin.",
    en: "Arranges photos as thumbnails on A4 PDF pages; choose photos per row and print file names below.",
  },
  "resim-dpi-degistirme": {
    tr: "DPI bilgisini 72, 96, 150, 300 ya da 600 olarak yazar ve kaç santimetre basılacağını gösterir. DPI yalnız baskı boyutunu belirler; görüntü kalitesi değişmez.",
    en: "Writes the DPI as 72, 96, 150, 300 or 600 and shows the print size in centimetres. DPI only sets print size; image quality does not change.",
  },
  "resim-baski-kalitesi-kontrol": {
    tr: "Piksel sayısına göre hangi boyutta net, iyi ya da bulanık basılacağını, DPI, renk kipi ve renk profilini gösterir; CMYK dosyalarda uyarır.",
    en: "Shows which print sizes will be sharp, fine or blurry based on pixels, plus DPI, colour mode and profile; warns on CMYK files.",
  },
  "kupa-baski-hazirlama": {
    tr: "Fotoğrafı basılacağı ürünün ölçüsüne getirir; isim ya da tarih yazabilir, transfer baskı için ayna çıktı alabilirsin. Ölçüler yaygın kullanıma dayanır; baskı firmanın şablonu esastır.",
    en: "Fits a photo to the product size; add a name or date and mirror the output for transfer printing. Sizes follow common use; your printer's template prevails.",
  },
  "magnet-baski-sayfasi": {
    tr: "Bir fotoğraf eklersen hepsi aynı olur, birkaç fotoğraf eklersen sırayla dağıtılır; köşe kesim işaretli PDF çıkar. Ölçüler yaygın kullanıma dayanır.",
    en: "One photo repeats across the sheet; several photos are distributed in turn; exports a PDF with corner cut marks. Sizes follow common use.",
  },
  "tasma-payi-verme": {
    tr: "Bitmiş boyutu ve payı seçersin; pay fotoğrafın kendisiyle ya da kenarların aynalanmasıyla doldurulur. Matbaan farklı bir pay isteyebilir.",
    en: "Choose trim size and bleed; it is filled with the photo or mirrored edges. Your printer may ask for a different bleed.",
  },
  "belge-fotografi-duzeltme": {
    tr: "Dört köşeyi sürükleyip işaretlersin; araç perspektifi düzeltip dikdörtgen belge çıkarır. Renkli, gri ya da siyah-beyaz görünüm seçilebilir.",
    en: "Drag the four corners; the tool corrects perspective into a rectangle. Colour, grey or black-and-white looks are available.",
  },
  "urun-fotografi-hazirlama": {
    tr: "Düz (stüdyo, kâğıt ya da tek renk) zemini beyaza çevirir, ürünü kare ya da orijinal oranlı tuvale ortalar. Tek ürün ücretsiz, çok ürünü birlikte işlemek Pro'dur; desenli zemine uygun değildir.",
    en: "Turns a plain backdrop white and centres the product on a square or original-ratio canvas. One product is free, batches are Pro; not for patterned backgrounds.",
  },
  "gorsel-boyutlandir": {
    tr: "Bir fotoğrafı Instagram gönderisi, vesikalık ya da vize gibi istenen ölçüye getirir. Hazır ölçülerden seçebilir ya da genişlik ve yüksekliği kendin yazabilirsin.",
    en: "Resizes a photo to the size you need — an Instagram post, an ID photo, a visa photo. Pick a preset or type the width and height yourself.",
  },
  "udf-to-pdf": {
    tr: "UYAP'tan indirdiğin .udf uzantılı belge (dilekçe, karar, tebligat gibi) yalnızca özel bir programla açılır. Bu araç onu program kurmadan herkesin açabildiği PDF'e çevirir; kaydedebilir, yazdırabilir ve paylaşabilirsin.",
    en: "A .udf document from UYAP (a petition, a decision, a notice) normally needs special software to open. This tool turns it into a PDF anyone can open — without installing anything — so you can save, print and share it.",
  },
  "html-to-pdf": {
    tr: "Bir web sayfasını (makale, fatura, rezervasyon onayı) olduğu gibi PDF'e çevirir. Adresi yazarsın, sayfa PDF olur; çevrimdışı okumak, arşivlemek ya da kanıt olarak saklamak için kullanışlıdır.",
    en: "Turns a web page — an article, an invoice, a booking confirmation — into a PDF as it looks. Type the address and the page becomes a PDF; useful for reading offline, archiving or keeping as a record.",
  },
  "ustveri-temizle": {
    tr: "PDF'ler görünmeyen bilgiler taşır: yazarın adı, belgeyi hazırlayan program, tarihler, fotoğrafların çekildiği konum… Belgeyi paylaşmadan önce bu izleri silersin; ne taşıdığını da önceden görebilirsin.",
    en: "PDFs carry hidden details: the author's name, the program that made it, dates, the location photos were taken. Remove these traces before you share a document, and see in advance what it contains.",
  },
  "form-doldur": {
    tr: "Çıktı alıp elle doldurmak yerine, doldurulabilir PDF formunu bilgisayarında doldurursun. Araç form alanlarını kendisi bulur; adını, e-postanı, telefonunu yazar, onay kutularını işaretlersin. Sonra doldurulmuş PDF'i indirirsin.",
    en: "Instead of printing a form and filling it by hand, fill the PDF on your computer. The tool finds the form fields itself; type your name, email and phone and tick the boxes, then download the filled-in PDF.",
  },
  "taranmis-pdf-ocr": {
    tr: "Taranmış bir belge ya da telefonla çekilmiş sayfa aslında bir fotoğraftır: içindeki yazı seçilemez, kopyalanamaz, aranamaz. OCR (optik karakter tanıma) sayfadaki yazıyı okuyup görünmez bir metin katmanı ekler. Sonuçta Ctrl+F ile kelime arayabildiğin, metni kopyalayabildiğin bir PDF elde edersin.",
    en: "A scanned document or a photographed page is really just a picture: its text can't be selected, copied or searched. OCR (optical character recognition) reads the writing on the page and adds an invisible text layer. You end up with a PDF where you can search words with Ctrl+F and copy the text.",
  },
  "aranabilir-pdf": {
    tr: "Taranmış belgede bir kelimeyi bulmak için sayfaları tek tek gezmen gerekir. Bu araç, belgeyi aranabilir hâle getirir: Ctrl+F ile istediğin kelimeyi bulursun, metni kopyalayabilirsin. Uzun sözleşme, tutanak ve eski arşivler için çok işe yarar.",
    en: "In a scanned document you have to flip through pages to find a word. This tool makes the document searchable: find any word with Ctrl+F and copy the text. A big help with long contracts, minutes and old archives.",
  },
  "split": {
    tr: "Uzun bir belgenin yalnızca birkaç sayfası mı gerekiyor? Sayfaları ya da aralıkları seçersin, ayrı dosya olarak alırsın. Asıl dosyan olduğu gibi kalır.",
    en: "Only need a few pages of a long document? Pick the pages or ranges and get them as separate files. Your original stays as it is.",
  },
  "rotate-pdf": {
    tr: "Tarama ya da fotoğraftan gelen bazı sayfalar yan mı duruyor? Sayfaları tek tek ya da birlikte döndürüp belgeyi okunur hâle getirebilirsin.",
    en: "Are some pages from a scan or a photo lying sideways? Rotate them one by one or together so the document reads properly.",
  },
  "delete-pages": {
    tr: "Boş sayfa, yanlış taranmış kâğıt ya da paylaşmak istemediğin bir ek mi var? Sayfaları görerek seçer, belgeden çıkarırsın.",
    en: "A blank page, a bad scan or an attachment you don't want to share? Pick the pages by sight and remove them from the document.",
  },
  "organize-pdf": {
    tr: "Sayfalar yanlış sırayla mı taranmış? Sayfa küçük resimlerine bakarak sırayı değiştirir, belgeyi yeniden indirirsin.",
    en: "Were the pages scanned in the wrong order? Rearrange them using the page thumbnails and download the document again.",
  },
  "belge-tara": {
    tr: "Tarayıcın yoksa telefonun yeter. Belgeyi kamerayla çekersin; kenarları bulunur, eğri duruş düzeltilir ve sonuç PDF olur.",
    en: "No scanner? Your phone is enough. Photograph the page; its edges are found, the angle is corrected and the result becomes a PDF.",
  },
  "pdf-imzala": {
    tr: "İmzalamak için yazdırıp yeniden taramana gerek yok. İmzanı oluşturur, belgede istediğin yere koyup indirirsin. Bu, nitelikli elektronik imza yerine geçmez.",
    en: "No need to print and rescan just to sign. Create your signature, place it where you want and download. It does not replace a qualified electronic signature.",
  },
  "pdf-yorumla": {
    tr: "Bir belgeye görüşünü yazman mı istendi? Satırları işaretler, not ve şekil ekler, yorumlu kopyayı geri gönderirsin.",
    en: "Asked to give feedback on a document? Highlight lines, add notes and shapes, and send the annotated copy back.",
  },
  "pdf-kesit-al": {
    tr: "Belgedeki tek bir tablo ya da grafik mi lazım? Alanı çerçeveyle seçer, yalnızca o bölümü görsel dosyası olarak indirirsin.",
    en: "Need just one table or chart from a document? Frame the area and download only that part as an image file.",
  },
  "pdf-qr-ekle": {
    tr: "Afiş, menü ya da davetiyedeki uzun adresi kimse elle yazmaz. Bağlantıyı QR koda çevirip sayfaya koyarsın; paylaşmadan önce kodu telefonla dene.",
    en: "Nobody types a long address from a flyer, menu or invitation. Turn the link into a QR code on the page, and test it with a phone before sharing.",
  },
  "pdf-birlestir-icindekiler": {
    tr: "Birkaç belgeyi tek dosya yaptığında okuyan kişi aradığını bulabilsin. Dosyaları sıralar, birleştirir ve başlıkları gösteren bir içindekiler sayfası eklersin.",
    en: "When you combine several documents, help the reader find things. Order the files, merge them and add a contents page listing the titles.",
  },
  "sayfa-duzeni": {
    tr: "Slaytları ya da ders notlarını bastırırken her sayfaya ayrı kâğıt harcama. Birkaç sayfayı tek yaprağa yerleştirir, sonucu indirirsin.",
    en: "Printing slides or notes? Don't use a whole sheet for each page. Place several pages on one sheet and download the result.",
  },
  "pdf-to-udf": {
    tr: "Elindeki belge PDF ama UDF mi isteniyor? PDF'teki metinden UDF dosyası oluşturursun. Resmî UYAP hizmeti değildir; göndermeden önce çıktıyı kontrol et.",
    en: "Your document is a PDF but a UDF is requested? Create a UDF from its text. This is not an official UYAP service, so check the output before sending.",
  },
  "word-to-udf": {
    tr: "Dilekçeni Word'de yazdın ama UDF mi gerekiyor? Belgeyi UDF'ye çevirirsin. Resmî UYAP hizmeti değildir; biçimi göndermeden önce kontrol et.",
    en: "Wrote your petition in Word but need a UDF? Convert the document to UDF. This is not an official UYAP service, so check the formatting before sending.",
  },
  "udf-to-word": {
    tr: "UDF uzantılı bir belgede değişiklik yapman mı gerekiyor? Metnini Word dosyasına aktarır, düzenlersin. Resmî UYAP hizmeti değildir; biçim farklılık gösterebilir.",
    en: "Need to edit a .udf document? Move its text into a Word file and edit it there. This is not an official UYAP service and formatting may differ.",
  },
  "udf-viewer": {
    tr: "Telefonuna ya da bilgisayarına UDF dosyası geldi ve açılmıyor mu? Tarayıcıda seçip okuyabilirsin. Resmî UYAP hizmeti değildir; hukuki süreler için avukatına danış.",
    en: "Received a UDF file that won't open? Pick it in your browser and read it. This is not an official UYAP service; ask a lawyer about legal deadlines.",
  },
  "image-to-udf": {
    tr: "Fotoğrafını çektiğin ya da taradığın evrak UDF olarak mı isteniyor? Görselleri sırayla ekler, tek UDF dosyası alırsın. Resmî UYAP hizmeti değildir.",
    en: "Is a photographed or scanned document required as UDF? Add the images in order and get a single UDF file. This is not an official UYAP service.",
  },
  "txt-to-pdf": {
    tr: "Not uygulamasından ya da bir programdan aldığın .txt dosyasını herkesin aynı şekilde göreceği bir PDF'e çevirirsin; yazdırması ve paylaşması kolaylaşır.",
    en: "Turn a .txt file from a notes app or a program into a PDF that looks the same for everyone, so it is easier to print and share.",
  },
  "markdown-to-pdf": {
    tr: "Markdown işaretleri başkasının ekranında karışık görünür. Dosyayı PDF yaptığında başlıklar ve listeler okunur biçimde gelir.",
    en: "Markdown symbols look messy on someone else's screen. As a PDF, the headings and lists come through in readable form.",
  },
  "rtf-to-pdf": {
    tr: "Eski bir programdan kalma .rtf dosyası mı var? Metnini PDF'e çevirirsin. Görseller ve karmaşık sayfa düzeni aktarılmaz; sonucu kontrol et.",
    en: "Have an .rtf file from an older program? Convert its text to PDF. Images and complex layout are not carried over, so check the result.",
  },
  "odt-to-pdf": {
    tr: "LibreOffice'te yazdığın .odt dosyası karşı tarafta açılmıyor mu? Metnini, başlıklarını ve listelerini PDF'e çevirirsin; karmaşık düzen aktarılmayabilir.",
    en: "Can't the other side open your .odt file from LibreOffice? Convert its text, headings and lists to PDF; complex layout may not carry over.",
  },
  "epub-to-pdf": {
    tr: "EPUB açan bir uygulaman yoksa ya da yazdırmak istiyorsan e-kitabı PDF yaparsın. Görseller aktarılmaz; yalnızca kullanma hakkın olan, korumasız dosyalarda kullan.",
    en: "No EPUB reader, or want to print? Turn the e-book into a PDF. Images are not carried over; use it only on unprotected files you have the right to use.",
  },
  "pdf-to-epub": {
    tr: "Telefonda PDF okurken sürekli yakınlaştırıyorsan metni EPUB'a aktarabilirsin; yazı ekrana göre akar. Karmaşık sayfa düzeni korunmayabilir.",
    en: "Tired of zooming while reading a PDF on your phone? Move the text to EPUB so it reflows to the screen. Complex layout may not be kept.",
  },
  "pdf-to-markdown": {
    tr: "Bir PDF'in içeriğini not uygulamana ya da dokümantasyonuna taşımak istediğinde metni Markdown olarak alırsın. Tablo ve görseller aktarılmaz.",
    en: "When you want to move a PDF's content into your notes or documentation, get the text as Markdown. Tables and images are not included.",
  },
  "e-basvuru-uyumluluk": {
    tr: "Başvuru sistemi dosyanı son anda reddetmesin. Yüklemeden önce boyutu ve temel özellikleri gözden geçirirsin. Kurumun güncel kurallarını ayrıca kontrol et.",
    en: "Don't let an application system reject your file at the last minute. Review its size and basic properties first, and check the institution's current rules too.",
  },
  "dilekce-sablonlari": {
    tr: "Dilekçeye nereden başlayacağını bilmiyor musun? Hazır şablonu seçip bilgilerini yazarsın. Şablonlar genel örnektir, hukuki danışmanlık yerine geçmez.",
    en: "Not sure how to start a petition? Pick a ready template and fill in your details. Templates are general examples and are not legal advice.",
  },
  "kimlik-karti-tek-sayfa": {
    tr: "Başvuruda kimliğin iki yüzü tek dosyada mı isteniyor? İki fotoğrafı ekler, A4 sayfaya yerleştirirsin; istersen kullanım amacını filigran olarak yazarsın.",
    en: "Does an application ask for both sides of your ID in one file? Add two photos onto an A4 page, optionally with a watermark stating the purpose.",
  },
  "tiff-to-pdf": {
    tr: "Tarayıcının ya da faks sisteminin verdiği .tif dosyası telefonda açılmayabilir. PDF'e çevirdiğinde çoğu cihazda görüntülenir.",
    en: "A .tif file from a scanner or fax system may not open on a phone. As a PDF it can be viewed on most devices.",
  },
  "pdf-ust-alt-bilgi": {
    tr: "Basılan rapor dağıldığında hangi sayfanın nereye ait olduğu anlaşılsın. Üst ve alt bilgiye metin, tarih ve numara eklersin; kapağı boş bırakabilirsin.",
    en: "So pages of a printed report can be put back together, add text, dates and numbers to headers and footers. You can leave the cover blank.",
  },
  "pdf-sesli-oku": {
    tr: "Gözlerin yorulduğunda ya da başka bir işle uğraşırken belgeni dinleyebilirsin. Seçtiğin PDF'in metni tarayıcıda seslendirilir; telaffuz yanlışları olabilir.",
    en: "Listen to your document when your eyes are tired or your hands are busy. The text is voiced in your browser; pronunciation may contain mistakes.",
  },
  "ai-fotograf-studyosu": {
    tr: "Fotoğrafını başka bir yere yüklemeden düzenlemek istiyorsan yapay zekâ modelleri tarayıcında çalışır. Sonucu indirmeden önce ayrıntıları kontrol et.",
    en: "If you want to edit a photo without uploading it elsewhere, the AI models run in your browser. Check the details before downloading.",
  },
  "watermark": {
    tr: "Taslağın ya da teklifinin kime ait olduğu belli olsun. Metin ya da görsel filigran ekler, konumunu, açısını ve saydamlığını ayarlarsın. Kopyalanmayı engellemez, caydırır.",
    en: "Make it clear whose draft or quote it is. Add a text or image watermark and set position, angle and opacity. It deters copying but does not prevent it.",
  },
  "page-numbers": {
    tr: "Toplantıda herkes aynı sayfayı bulabilsin. Numaranın biçimini ve köşesini seçer, istersen başlangıç numarasını ve sayfa aralığını belirlersin.",
    en: "Help everyone find the same page in a meeting. Pick the number format and corner, and optionally the starting number and page range.",
  },
  "pdf-yatay-yap": {
    tr: "Dikey sayfa sunum ekranında küçücük mü kalıyor? Sayfayı yatay kâğıda sığdırır ya da ikiye bölersin. Yazılar yeniden dizilmez; bölme yerini kontrol et.",
    en: "Does a portrait page look tiny on a presentation screen? Fit it onto a landscape sheet or split it. Text is not reflowed, so check the split.",
  },
  "pdf-tablo-buyut": {
    tr: "Tablo sayfaya sığsın diye yazılar karınca gibi mi kalmış? Kenar boşluklarını atıp tabloyu sayfaya doldurur, dikey ya da yatay seçersin. İlk satır her sayfada tekrarlanır; yazı yeniden yazılmaz.",
    en: "Did a wide table shrink its text to ant size? It drops the empty margins and fills the page, portrait or landscape. The header row repeats on every page and the text is not retyped.",
  },
  "hassas-veri-gizle": {
    tr: "Siyah kutu çizmek yazıyı silmez; altındaki metin kopyalanabilir. Bu araç işaretlediğin bilgileri belgeden kaldırır. Paylaşmadan önce sonucu mutlaka kontrol et.",
    en: "Drawing a black box does not delete text; what is underneath can still be copied. This tool removes the marked details. Always check the result before sharing.",
  },
  "pdf-duzenle": {
    tr: "Tek bir tarih yanlış diye belgeyi baştan hazırlama. Yazıya dokunup değiştirir; görsel, şekil ya da imza eklersin. Yalnızca yetkili olduğun belgelerde kullan.",
    en: "Don't rebuild a document over one wrong date. Tap the text and change it, and add images, shapes or a signature. Use it only on documents you are allowed to edit.",
  },
  "imza-iste": {
    tr: "İmzalayacak kişi başka şehirde mi? E-postasını yazar, imza yerini seçer ve bağlantı gönderirsin. Hesap gerekir; nitelikli elektronik imza yerine geçmez.",
    en: "Is the signer in another city? Enter their email, choose where to sign and send the link. An account is required; it does not replace a qualified e-signature.",
  },
  "pdf-ozetle": {
    tr: "Uzun bir raporu okumadan önce neyle karşılaşacağını gör. Yapay zekâ belgeyi bölümlü bir özete çevirir; önemli ayrıntıları belgenin kendisinden kontrol et.",
    en: "See what a long report contains before reading it. AI turns it into a structured summary; verify important details in the document itself.",
  },
  "pdf-sohbet": {
    tr: "Kılavuzda, sözleşmede ya da raporda aradığını sayfa çevirmeden sorarak bulursun. Yanıtlar belgeye dayanır; kritik bilgileri belgeden doğrula.",
    en: "Find what you need in a manual, contract or report by asking instead of paging through. Answers are based on the document; verify anything critical.",
  },
  "pdf-ceviri": {
    tr: "Yabancı dilde gelen katalog ya da yazışmayı kendi dilinde okursun. Uzunluk sınırı vardır; çeviriyi ve sayfa yerleşimini kullanmadan önce kontrol et.",
    en: "Read a foreign catalogue or letter in your own language. There is a length limit; check the translation and the layout before relying on it.",
  },
  "pdf-sinav-olustur": {
    tr: "Notunu tekrar okumak yerine kendini sına. Çoktan seçmeli, doğru-yanlış, boşluk doldurma ve açık uçlu sorular üretilir; cevapları kullanmadan önce kontrol et.",
    en: "Test yourself instead of rereading notes. Get multiple-choice, true/false, fill-in and open questions, and check the answers before relying on them.",
  },
  "pdf-karsilastir": {
    tr: "Karşı taraf “ufak değişiklik” dediğinde neyin değiştiğini kendin gör. İki PDF'i verirsin, farklar listelenir; önemli maddeleri iki belgeden de doğrula.",
    en: "When the other side says “small changes”, see for yourself. Provide two PDFs and get a list of differences; verify important clauses in both.",
  },
  "pdf-veri-cikar": {
    tr: "Faturadaki bilgileri elle yazmak yerine alanları ve kalemleri tabloya dökersin. Kaydetmeden önce tutarları belgenin kendisiyle karşılaştır.",
    en: "Instead of typing invoice details by hand, get the fields and line items as a table. Compare the amounts with the document before saving.",
  },
  "ai-toplu-islem": {
    tr: "Biriken belgeleri tek tek açma. Dosyaları birlikte verirsin, sırayla işlenir ve sonuçlar tek listede toplanır. Her dosya hak harcar; dosya sayısı sınırlıdır.",
    en: "Don't open a pile of documents one by one. Add them together; they are processed in turn. Each file uses quota and the number of files is limited.",
  },
  "sozlesme-denetci": {
    tr: "İmzadan önce hangi maddelerin seni zorlayabileceğini gör. Bu bir yapay zekâ ön değerlendirmesidir; hukuki danışmanlık değildir, kritik maddeler için avukata danış.",
    en: "See which clauses could hurt you before signing. This is an AI preliminary review, not legal advice; ask a lawyer about critical clauses.",
  },
};
