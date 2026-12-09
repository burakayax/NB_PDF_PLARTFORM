/**
 * DURUMLAR — ziyaretçi araç adı değil DERDİNİ yazdığında verilecek açıklamalı cevaplar
 * ("yazılar küçük, büyütmek istiyorum"). Tek tıkla çözüm yoksa bunu söyler ve yolları sıralar.
 *
 * Yazım biçimi lexicon.ts ile aynıdır. İfadeler en az iki kelimeli ve belirgin olmalıdır;
 * durumlar araç puanlamasından ÖNCE bakılır.
 *
 * Buradaki her iddia aracın gerçek davranışıdır; araç değişirse metni de güncelleyin.
 */
export type Situation = { id: string; phrases: string[]; tr: string; en: string; tools: string[]; /** Bu kök cümlede varsa durum geçerli sayılmaz. */ unless?: string[] };

const TEXT = "yazi|yazilar|yazilari|yazisi|harf|harfler|punto|font|metin";

export const SITUATIONS: Situation[] = [
  {
    id: "text-too-small",
    phrases: [
      `${TEXT} kucuk|ufak|minik`, `${TEXT} buyut|buyutme|buyutmek|buyusun`, `${TEXT} buyuk yap|olsun|hale`, "punto buyut|artir|yukselt",
      "okuyamiyorum kucuk|ufak", "gozum|gozlerim secmiyor|gormuyor", "text|font|letters small|tiny", "bigger|larger|enlarge|increase text|font",
    ],
    tr: "Tüm belgedeki yazıyı tek tıkla büyüten bir aracımız yok, ama şu yollar işe yarar:\n• Birkaç satırsa: PDF Düzenle ile yazıyı seçip “+” ile büyütün.\n• Kâğıda basacaksanız: sayfayı A3 gibi daha büyük boyuta getirin, her şey birlikte büyür.\n• Metnin tamamı için: Word'e çevirip puntoyu büyütün.\n• Telefonda okuyacaksanız: EPUB'a çevirin, yazı boyutunu okuyucudan ayarlarsınız.",
    en: "We don't have a one-click tool that enlarges all text, but these work:\n• A few lines: select the text in Edit PDF and press “+”.\n• For printing: resize the page to a bigger size such as A3, everything grows together.\n• The whole text: convert to Word and increase the font size.\n• Reading on a phone: convert to EPUB and set the size in your reader.",
    tools: ["pdf-duzenle", "resize-pdf", "pdf-to-word", "pdf-to-epub"],
  },
  {
    id: "text-too-big",
    phrases: [`${TEXT} cok buyuk`, `${TEXT} kucult|kucultme|kucultmek`, "punto kucult|dusur|azalt", "smaller text|font", "text|font too big|large"],
    tr: "Birkaç satırsa PDF Düzenle ile yazıyı seçip “−” ile küçültebilirsiniz. Metnin tamamı için Word'e çevirip puntoyu düşürmek daha kolaydır.",
    en: "For a few lines, select the text in Edit PDF and press “−”. For the whole text, converting to Word is easier.",
    tools: ["pdf-duzenle", "pdf-to-word"],
  },
  {
    id: "phone-reading",
    phrases: [
      "telefonda|telefondan|mobilde|tablette okunmuyor|okuyamiyorum|zor|okumak", "surekli yaklastir|buyutup|kaydir", "ekrana sigmiyor", "hard to read on phone", "read on phone|mobile|kindle",
    ],
    tr: "Telefonda rahat okumak için PDF'i EPUB'a çevirin: yazı ekrana göre akar, boyutunu siz seçersiniz. İsterseniz dinleyebilirsiniz de.",
    en: "For comfortable phone reading, convert to EPUB: the text reflows and you pick the size. You can also listen to it.",
    tools: ["pdf-to-epub", "pdf-sesli-oku"],
  },
  {
    id: "too-long",
    phrases: [
      "cok uzun okumak|okuyamam|vaktim|zamanim", "okumaya vaktim|zamanim yok", "sayfalarca okumak", "ne anlatiyor|diyor|yaziyor", "icinde ne var|yaziyor", "too long to read", "what does say",
    ],
    tr: "Uzun belgeyi okumadan kavramak için özet çıkarabilir ya da belgeye doğrudan soru sorabilirsiniz.",
    en: "To grasp a long document without reading it all, summarise it or ask it questions.",
    tools: ["pdf-ozetle", "pdf-sohbet"],
  },
  {
    id: "foreign-language",
    phrases: ["ingilizce|almanca|fransizca|arapca|rusca|yabanci anlamiyorum|anlamadim|bilmiyorum", "baska|yabanci dilde", "in another|foreign language", "dont understand language"],
    tr: "Belge yabancı dildeyse çeviri aracıyla Türkçesini alabilirsiniz.",
    en: "If the document is in another language, the translation tool will help.",
    tools: ["pdf-ceviri"],
  },
  {
    id: "print-cheaper",
    phrases: [
      "kagit|sayfa tasarruf|az", "cok kagit|sayfa harciyor|tutuyor|basiyor", "murekkep|toner bitiyor|tasarruf|harciyor|az", "yazdirirken cok sayfa|kagit", "save paper|ink",
    ],
    tr: "Yazdırırken tasarruf için 2 ya da 4 sayfayı tek kâğıda sığdırabilir, mürekkep için de belgeyi siyah-beyaza çevirebilirsiniz.",
    en: "To save when printing, fit 2 or 4 pages on one sheet, and convert to black and white to save ink.",
    tools: ["sayfa-duzeni", "grayscale-pdf"],
  },
  {
    id: "print-cut-off",
    phrases: ["yazdirinca|yazdirirken|ciktida|baskida kesiliyor|sigmiyor|tasiyor|kayiyor|kucuk", "kagida sigmiyor|tasiyor", "print cut off|doesnt fit"],
    tr: "Çıktıda kesiliyor ya da küçük çıkıyorsa sayfaları kâğıdınızın boyutuna (ör. A4) getirin.",
    en: "If the printout is cut off or tiny, resize the pages to your paper size (e.g. A4).",
    tools: ["resize-pdf"],
  },
  {
    id: "cannot-copy",
    phrases: ["yazi|metin|yaziyi|metni secemiyorum|secilmiyor|kopyalanmiyor|kopyalayamiyorum", "kopyala yapistir olmuyor|yapamiyorum", "cant copy|select text"],
    tr: "Yazı seçilemiyorsa sayfa büyük ihtimalle taranmış bir görüntüdür; OCR ile metne çevirebilirsiniz. Seçilebiliyorsa PDF'ten Metne yeterlidir.",
    en: "If you can't select text, the page is probably a scanned image; OCR turns it into text. Otherwise PDF to Text is enough.",
    tools: ["taranmis-pdf-ocr", "pdf-to-text"],
  },
  {
    id: "mistake",
    phrases: [
      "yanlis|hatali yazmisim|yazilmis|yazdim|yazildi", "hata var|buldum|yapmisim", "ismim|adim|soyadim|tarih|adres yanlis|hatali", "typo|mistake in",
    ],
    tr: "Belgedeki bir hatayı düzeltmek için PDF Düzenle ile yanlış yazıyı silip doğrusunu yazabilirsiniz.",
    en: "To fix a mistake, use Edit PDF to remove the wrong text and type the right one.",
    tools: ["pdf-duzenle"],
  },
  {
    id: "protect-from-change",
    phrases: ["kimse|baskasi degistiremesin|degistirmesin|oynamasin|duzenleyemesin", "kopyalanmasin|calinmasin", "prevent editing|changes"],
    tr: "Değiştirilmesini zorlaştırmak için belgeyi düzleştirebilir, parola ve izinlerle koruyabilir ya da filigran ekleyebilirsiniz.",
    en: "To make changes harder, flatten the document, protect it with a password and permissions, or add a watermark.",
    tools: ["flatten-pdf", "encrypt", "watermark"],
  },
  {
    id: "share-safely",
    phrases: ["paylasmadan|gondermeden once gizle|sil|temizle|kapat", "kimlik|bilgilerim|numaram gorunmesin", "before sharing remove|hide"],
    tr: "Paylaşmadan önce kişisel bilgileri kalıcı olarak karartın ve dosyanın gizli üstverisini temizleyin.",
    en: "Before sharing, permanently redact personal data and clean the file's hidden metadata.",
    tools: ["hassas-veri-gizle", "ustveri-temizle"],
  },
  {
    id: "upload-rejected",
    phrases: ["site|sistem|portal|basvuru kabul etmiyor|reddediyor|almiyor|yuklenmiyor", "yuklerken hata", "upload rejected|failed"],
    tr: "Sistem dosyayı almıyorsa önce boyut, sayfa ve A4 sınırlarını denetleyin; sorun boyutsa sıkıştırın.",
    en: "If a system rejects the file, check size, page and A4 limits first; if it's the size, compress it.",
    tools: ["e-basvuru-uyumluluk", "compress"],
  },
  {
    id: "job-application",
    phrases: ["is basvurusu|basvurusunda|basvuracagim", "ise basvur|basvuracagim|basvuruyorum", "job application", "apply for job"],
    tr: "İş başvurusu için CV hazırlayabilir, fotoğrafınızı düzenleyebilir ve belgelerinizi tek PDF'te birleştirebilirsiniz.",
    en: "For a job application, build a CV, prepare your photo and merge your documents into one PDF.",
    tools: ["cv-olustur", "ai-fotograf-studyosu", "merge"],
  },
  {
    id: "numbers-to-calc",
    phrases: ["tablo|rakam|sayilar hesap|toplam|toplamak|hesaplamak", "tabloyu duzenlemek|kullanmak", "calculate table"],
    tr: "Tablodaki rakamlarla hesap yapmak için PDF'i Excel'e aktarın; fatura ve formlar için Veri Çıkar da işe yarar.",
    en: "To calculate with table figures, export to Excel; for invoices and forms, Extract Data also helps.",
    tools: ["pdf-to-excel", "pdf-veri-cikar"],
  },
  {
    id: "add-page",
    unless: ["numara", "numaral", "number", "bilgi", "baslik", "header", "footer", "filigran", "damga", "logo"],
    phrases: ["belgeye|dosyaya|pdfe|pdfime|araya sayfa ekle|ekleme|eklemek|eklemem", "araya sayfa|belge koymak|ekle|sokmak", "yeni sayfa ekle|ekleme|eklemek", "add a page", "insert page"],
    tr: "Belgeye sayfa eklemek için eklenecek dosyayı PDF Birleştir ile birleştirin; sonra Sayfa Sırala ile istediğiniz yere taşıyın.",
    en: "To add pages, merge the extra file with Merge PDF, then move them where you want with Reorder Pages.",
    tools: ["merge", "organize-pdf"],
  },
  {
    id: "sign-without-printer",
    phrases: ["yazicim|yazici|printer yok|olmadan", "imza yazdirmadan|ciktisiz", "ciktisini almadan imza|imzalamak|doldur", "sign without printing|printer"],
    tr: "Yazıcıya gerek yok: imzanızı ekranda çizip belgeye koyabilir, boş alanlara yazı ekleyebilirsiniz.",
    en: "No printer needed: draw your signature on screen, place it on the document and type into blank spaces.",
    tools: ["pdf-imzala", "pdf-yorumla", "form-doldur"],
  },
  {
    id: "paper-to-digital",
    phrases: [
      "elimde|bende kagit|evrak|fotokopi var|duruyor", "kagit|evrak bilgisayara|telefona|dijital aktarmak|gecirmek|atmak", "tarayicim|scanner yok", "paper to digital|pdf",
    ],
    tr: "Kâğıt belgeyi telefon kamerasıyla çekip düzgün bir PDF yapabilirsiniz. Fotoğraflar hazırsa Görselden PDF'e yeterlidir.",
    en: "Photograph the paper with your phone to make a clean PDF. If you already have photos, Image to PDF is enough.",
    tools: ["belge-tara", "image-to-pdf"],
  },
  {
    id: "many-files",
    phrases: ["cok fazla|sayida dosya|belge|pdf gondermek|gonderecegim|var", "hepsini birden gondermek|yollamak", "too many files"],
    tr: "Çok sayıda dosyayı tek PDF'te toplayabilir, büyük kalırsa sıkıştırabilirsiniz.",
    en: "Combine many files into one PDF, then compress it if it's still large.",
    tools: ["merge", "compress"],
  },
  {
    id: "study",
    phrases: ["sinava|sinavim calis|calisiyorum|hazirlaniyorum|var", "ders notu|notlari calismak|ogrenmek|calis", "study for exam"],
    tr: "Ders notundan özet çıkarabilir, kendinizi denemek için soru ürettirebilirsiniz.",
    en: "Summarise your notes and generate questions to test yourself.",
    tools: ["pdf-sinav-olustur", "pdf-ozetle"],
  },
  {
    id: "faint-scan",
    phrases: ["tarama|taranmis|yazi|sayfa soluk|silik|karanlik|bulanik|net", "okunmuyor soluk|silik|bulanik", "blurry|faded scan|text"],
    tr: "Soluk ya da bulanık bir sayfayı netleştiren bir aracımız yok. Mümkünse belgeyi iyi ışıkta Belge Tara ile yeniden çekin; yazıyı metin olarak almak için OCR'ı deneyebilirsiniz.",
    en: "We don't have a tool that sharpens faded pages. If possible rescan in good light; OCR may still extract the text.",
    tools: ["belge-tara", "taranmis-pdf-ocr"],
  },
  {
    id: "cannot-print",
    phrases: ["yazdiramiyorum|yazdirilmiyor|yazdirmiyor", "yazici yazdirmiyor|takiliyor|hata", "cannot|cant|wont|doesnt print", "print error|fails|stuck"],
    tr: "Karmaşık ya da bozuk PDF'ler yazıcıda takılabilir. Şunları sırayla deneyin:\n• PDF Düzleştir: katmanları ve form alanlarını sabitler.\n• Olmazsa sayfaları görsele çevirip görselden yeniden PDF yapın; yazıcı bunu sorunsuz basar.\n• Dosya çok ağırsa önce sıkıştırın.",
    en: "Complex or damaged PDFs can jam printers. Try these in order:\n• Flatten PDF: fixes layers and form fields.\n• If that fails, convert pages to images and rebuild a PDF from them; printers handle that well.\n• If the file is very heavy, compress it first.",
    tools: ["flatten-pdf", "pdf-to-image", "image-to-pdf", "compress"],
  },
  {
    id: "email-too-big",
    phrases: ["maile|mail|eposta|whatsapp sigmiyor|sigmadi|eklenmiyor|gitmiyor|gonderemiyorum", "mail|eposta|e-posta boyut|limit|sinir", "mail|email|whatsapp big|large|limit|size", "email cant|wont attach|send"],
    tr: "Önce dosyayı küçültmeyi deneyin: PDF Sıkıştır kaliteyi koruyarak boyutu düşürür. Hâlâ büyükse belgeyi iki parçaya bölüp ayrı ayrı gönderebilirsiniz.",
    en: "First try shrinking it: Compress PDF lowers the size while keeping quality. If it's still too big, split the document and send the parts separately.",
    tools: ["compress", "split"],
  },
  {
    id: "slow-to-open",
    phrases: ["pdf|dosya|belge donuyor|kasiyor|takiliyor|yavas", "yavas aciliyor|acilir", "pdf|dosya cok agir", "pdf|file slow|freezes|lags|heavy"],
    tr: "Çok ağır ya da çok sayfalı dosyalar yavaş açılır:\n• PDF Sıkıştır ile boyutu düşürün.\n• Çok sayfalıysa PDF Böl ile parçalara ayırın.\n• Hiç açılmıyorsa PDF Onar ile kurtarmayı deneyin.",
    en: "Very heavy or long files open slowly:\n• Shrink it with Compress PDF.\n• If it has many pages, split it into parts.\n• If it won't open at all, try Repair PDF.",
    tools: ["compress", "split", "repair-pdf"],
  },
  {
    id: "scan-too-big",
    phrases: ["tarama|taranmis|taradigim|taratigim buyuk|agir|kapliyor|yer", "scan|scanned big|large|heavy|size"],
    tr: "Taranmış sayfalar görüntü olduğu için büyük olur. PDF Sıkıştır boyutu belirgin biçimde düşürür; renk gerekmiyorsa önce Siyah-Beyaz Yap ile gri tonlamaya çevirmek de yardımcı olur.",
    en: "Scanned pages are images, so they're big. Compress PDF cuts the size a lot; if you don't need color, Black & White first can help too.",
    tools: ["compress", "grayscale-pdf"],
  },
  {
    id: "bad-scan",
    phrases: ["tarama|taranmis|taradigim kotu|bulanik|karanlik|golgeli|egri|carpik", "cektim duzgun|net cikmadi", "scan|photo blurry|dark|crooked|skewed|poor"],
    tr: "İki yol var:\n• Baştan çekecekseniz Belge Tara telefon kamerasıyla kenarları bulup düzgün bir PDF yapar.\n• Elinizdeki tarama eğriyse Eğri Taramayı Düzelt ile hizalayabilirsiniz.",
    en: "Two options:\n• To redo it, Scan Document finds the edges with your phone camera and builds a clean PDF.\n• If your scan is crooked, Deskew PDF straightens it.",
    tools: ["belge-tara", "deskew-pdf"],
  },
  {
    id: "search-in-scan",
    phrases: ["kelime|yazi arayamiyorum|aratamiyorum|bulamiyorum", "ctrl calismiyor", "ctrlf calismiyor", "arama yapamiyorum|yapilmiyor", "cant|cannot search|find text|word"],
    tr: "Belge taranmış bir görüntüyse içindeki yazı aranamaz. Taranmış PDF (OCR) görüntüdeki yazıyı okur; Aranabilir PDF ise belgenizi aranıp seçilebilir hâle getirir.",
    en: "If the document is a scanned image, its text can't be searched. Scanned PDF (OCR) reads the text from the image; Searchable PDF makes your document searchable and selectable.",
    tools: ["aranabilir-pdf", "taranmis-pdf-ocr"],
  },
  {
    id: "contract-risk",
    phrases: ["sozlesme|sozlesmeyi anlamiyorum|anlayamiyorum|riskli", "imzalamadan once kontrol|okumak|bakmak", "sozlesmede tuzak|risk|madde", "contract risky|risks|clauses|understand", "before signing contract"],
    tr: "Sözleşme Denetçisi riskli maddeleri bulup belgede boyar, mevzuatı da kontrol eder. Belgeye soru sormak isterseniz PDF ile Sohbet; kısa özet için PDF Özetle işinize yarar. (Hukuki tavsiye yerine geçmez.)",
    en: "Contract Auditor finds risky clauses and highlights them in the document. To ask questions, use Chat with PDF; for a short summary, Summarize PDF. (It isn't legal advice.)",
    tools: ["sozlesme-denetci", "pdf-sohbet", "pdf-ozetle"],
  },
  {
    id: "fill-form",
    phrases: ["form doldurmam lazim|gerekiyor|istiyorum", "formu doldurmak|doldurmam|doldurmaliyim"],
    tr: "Formun doldurulabilir alanları varsa PDF Form Doldur bunları bulup cihazınızda doldurur. Alanı yoksa PDF Düzenle ile üstüne yazı ekleyebilirsiniz. Hazır dilekçe ve form şablonları da var.",
    en: "If the form has fillable fields, Fill PDF Form finds and fills them on your device. If it has none, add text with Edit PDF. We also have ready petition and form templates.",
    tools: ["form-doldur", "pdf-duzenle", "dilekce-sablonlari"],
  },
  {
    id: "petition",
    phrases: ["dilekce yazmam lazim|gerekiyor|istiyorum", "mahkemeye|sikayet|itiraz dilekce", "dilekce|dilekceyi nasil yazarim", "petition write|template|draft|how"],
    tr: "Hazır dilekçe şablonlarını doldurup PDF ya da UDF olarak indirebilirsiniz. UYAP'a yükleyecekseniz UDF biçimi gerekir.",
    en: "You can fill ready-made petition templates and download them as PDF or UDF. UDF is the format UYAP expects.",
    tools: ["dilekce-sablonlari", "pdf-to-udf", "word-to-udf"],
  },
  {
    id: "uyap-upload",
    phrases: ["uyap yukleyemiyorum|yuklenmiyor|kabul|hata|sorun", "udf yapmam lazim|gerekiyor", "uyap upload|fails|error"],
    tr: "UYAP UDF biçimini ister. PDF'ten UDF'ye ve Word'den UDF'ye araçlarıyla çevirebilirsiniz. Boyut sınırına takılırsanız önce sıkıştırın.",
    en: "UYAP requires the UDF format. Convert with PDF to UDF or Word to UDF. If you hit the size limit, compress first.",
    tools: ["pdf-to-udf", "word-to-udf", "compress"],
  },
  {
    id: "official-upload",
    phrases: ["e-devlet|edevlet|kurum|basvuru|portal yukleyemiyorum|reddediyor|kabul|sinir|buyuk", "portal|e-devlet pdf kabul|reddediyor"],
    tr: "Başvuru sistemleri boyut, sayfa sayısı ve A4 sınırı arar. E-başvuru Uyumluluk Kontrolü dosyanızı bu sınırlara göre denetler ve düzeltir; fazla büyükse PDF Sıkıştır'ı kullanın.",
    en: "Application portals check size, page count and A4 limits. The e-application check tests your file against them and fixes it; if it's too big, use Compress PDF.",
    tools: ["e-basvuru-uyumluluk", "compress", "split"],
  },
  {
    id: "duplex-scan",
    phrases: ["cift tarafli tarama|taradim", "on|ust arka ayri taradim", "sayfalari sirayla|serpistir|karistir", "duplex|double scan|sided", "odd|even pages merge|interleave"],
    tr: "Tek taraflı tarayıcıda önce ön yüzleri, sonra arka yüzleri taramış olabilirsiniz. PDF Sırayla Birleştir iki dosyanın sayfalarını 1-1, 2-2 gibi sırayla serpiştirir.",
    en: "If you scanned all fronts and then all backs, PDF Interleave merges the two files page by page (1-1, 2-2 …).",
    tools: ["alternate-mix-pdf", "organize-pdf"],
  },
  {
    id: "blank-pages",
    phrases: ["bos sayfa|sayfalar var|sil|temizle|kaldir", "blank pages remove|delete|empty"],
    tr: "Boş sayfaları kendiliğinden bulup silen bir aracımız yok. Sayfa Sil'de küçük resimlere bakıp boş olanları seçerek hızlıca çıkarabilirsiniz.",
    en: "We don't have a tool that finds blank pages automatically. In Delete Pages you can look at the thumbnails, select the blank ones and remove them quickly.",
    tools: ["delete-pages"],
  },
  {
    id: "stamp-approved",
    phrases: ["kase basmak|koymak|yapmak|ekle", "onaylandi|onayli|gizli yazisi|damgasi|ekle", "stamp|approved|confidential add|text"],
    tr: "Filigran Ekle ile belgeye “ONAYLANDI”, “GİZLİ” gibi bir yazı damgası ekleyebilirsiniz; yazının rengini ve yazı tipini seçebilirsiniz.",
    en: "With Add Watermark you can stamp text such as “APPROVED” or “CONFIDENTIAL” on the document, choosing its color and font.",
    tools: ["watermark", "pdf-duzenle"],
  },
  {
    id: "eyes-tired",
    phrases: ["gozum|gozlerim yoruluyor|aciyor", "dinlemek|dinleyerek istiyorum|okumak|oku", "listen instead|read|pdf", "eyes tired|hurt"],
    tr: "Okumak yerine dinleyebilirsiniz: Sesli Okuma PDF'inizi doğal bir Türkçe sesle okur, ses dosyası olarak da indirebilirsiniz.",
    en: "You can listen instead: Read Aloud reads your PDF in a natural voice, and you can download it as an audio file.",
    tools: ["pdf-sesli-oku"],
  },
  {
    id: "mobile-app",
    phrases: ["uygulama var mi", "mobil|telefon uygulama|uygulamasi", "android|iphone|ios kullanilir|kullanabilir|calisir", "mobile|phone|android|iphone app", "is there app"],
    tr: "Siteyi telefonunuzun tarayıcısından hemen kullanabilirsiniz; kurulum gerekmez. İsterseniz “Uygulamayı yükle” ile ana ekranınıza uygulama gibi de ekleyebilirsiniz.",
    en: "You can use the site right away in your phone's browser, no install needed. If you like, “Install the app” adds it to your home screen like an app.",
    tools: [],
  },
  {
    id: "create-from-scratch",
    phrases: [
      "sifirdan pdf|belge|dokuman", "bos pdf|sayfa|belge", "yazi =yazip pdf", "=yazip pdf", "direkt|dogrudan pdf yazmak|olusturmak|hazirlamak|yazabilir",
      "pdf|belge|yazi sifirdan|bastan", "create|write|make pdf scratch", "blank pdf", "type text pdf",
    ],
    tr: "Sitede boş bir sayfaya yazıp doğrudan PDF üreten bir araç yok. Şu yollar var:\n• Metni Not Defteri'nde ya da Word'de yazın, sonra Word'den PDF'e ile PDF yapın. Düz metin (.txt) kaydederseniz TXT'den PDF'e de olur.\n• Özgeçmiş için CV Oluştur, dilekçe için Dilekçe Şablonları doğrudan PDF verir.\n• Zaten bir PDF'iniz varsa PDF Düzenle ile üstüne yazabilirsiniz.",
    en: "There's no tool here where you type on a blank page and get a PDF directly. Your options:\n• Write the text in Notepad or Word, then use Word to PDF (or TXT to PDF if you save plain text).\n• Create CV and Petition Templates produce a PDF directly.\n• If you already have a PDF, Edit PDF lets you write on it.",
    tools: ["word-to-pdf", "txt-to-pdf", "cv-olustur", "dilekce-sablonlari", "pdf-duzenle"],
  },
];
