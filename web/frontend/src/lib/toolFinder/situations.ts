/**
 * DURUMLAR — ziyaretçi araç adı değil DERDİNİ yazdığında verilecek açıklamalı cevaplar
 * ("yazılar küçük, büyütmek istiyorum"). Tek tıkla çözüm yoksa bunu söyler ve yolları sıralar.
 *
 * Yazım biçimi lexicon.ts ile aynıdır. İfadeler en az iki kelimeli ve belirgin olmalıdır;
 * durumlar araç puanlamasından ÖNCE bakılır.
 *
 * Buradaki her iddia aracın gerçek davranışıdır; araç değişirse metni de güncelleyin.
 */
export type Situation = { id: string; phrases: string[]; tr: string; en: string; tools: string[] };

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
];
