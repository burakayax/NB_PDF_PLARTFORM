// Foto araç rehberleri — bölüm 3 (renk bulma, kontak sayfası, baskı boyutu, DPI, vesikalık sayfası, taşma payı, ürün fotoğrafı, şeffaf imza, belge düzeltme, başvuru fotoğrafı).
export const FOTO_ARAC_3 = [
  // ── Renk bulma ───────────────────────────────────────────────────────
  {
    slug: "fotograftan-renk-kodu-bulma-hex-renk-paleti-cikarma",
    enSlug: "pull-a-color-palette-from-a-photo",
    tool: "resimden-renk-bulma",
    accent: "fuchsia",
    min: 3,
    tags: [["Renk Paleti", "HEX Kodu", "Tasarım"], ["Color Palette", "HEX", "Design"]],
    tr: {
      title: "Fotoğraftan Renk Kodu Bulma: HEX Kodlu Renk Paleti Çıkarma",
      description: "Bir fotoğraftaki baskın 3–10 rengi bulun, HEX kodlarını kopyalayın, paleti PNG olarak indirin. Marka, afiş ve dekorasyon için.",
      excerpt: "Beğendiğiniz bir fotoğrafın renklerini tasarımınıza taşımak istiyorsunuz. Baskın renkleri ve kodlarını bulmak bir tıklama.",
      lead: "Bir gün batımı, bir ürün ya da bir iç mekân fotoğrafındaki renkleri başka bir tasarımda kullanmak istiyorsunuz. Göz kararı seçmek yerine fotoğrafın en baskın renklerini ve HEX kodlarını görürsünüz; tek tıkla kopyalarsınız.",
      pre: [
        ["Ne elde edersiniz?", [
          "3 ile 10 arası baskın renk; varsayılan 6'dır.",
          "Her rengin HEX kodu ve fotoğraftaki yüzdesi.",
          "Renk kutusuna tıklayınca kodu panoya kopyalama.",
          "Paleti PNG olarak indirme.",
        ]],
        ["HEX kodu nedir?", "# işaretiyle başlayan altı karakterlik renk adıdır (örneğin #1E90FF). Web tasarımı, sunum ve çoğu tasarım programı rengi bu kodla kabul eder."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Renklerini çıkaracağınız fotoğrafı bırakın."],
        ["Renk sayısını seçin", "3 ile 10 arası bir sayı seçin; renkler hemen görünür."],
        ["Kopyalayın ya da indirin", "HEX'e tıklayıp kopyalayın ya da «Paleti indir (PNG)» ile kaydedin."],
      ],
      cta: ["Resimden Renk Bulma", "Fotoğraftaki baskın renkleri ve HEX kodlarını bulur. İşlem cihazınızda yapılır."],
      post: [
        ["Palet seçerken", [
          "Altı renk çoğu iş için fazladır; önce üç dört renge inin.",
          "Birbirine çok yakın tonları tek rengi seçerek birleştirin.",
          "Yazı rengi seçecekseniz zeminle kontrastını ayrıca kontrol edin.",
        ]],
        ["Baskın renk ne demek?", "Fotoğrafın en çok yer kaplayan renk gruplarıdır. Küçük ama dikkat çeken bir detay (kırmızı bir çiçek gibi) baskın listede çıkmayabilir."],
      ],
      tip: "Küçük ama önemli bir rengi arıyorsanız fotoğrafı önce o bölgeye göre kırpıp sonra palet çıkarın.",
      faq: [
        ["HEX kodunu nasıl kopyalarım?", "Rengin kutusuna tıklayın; kod panoya kopyalanır."],
        ["Kaç renk çıkarılır?", "3 ile 10 arası seçebilirsiniz; varsayılan 6'dır."],
        ["Paleti indirebilir miyim?", "Evet, PNG olarak indirilir."],
      ],
    },
    en: {
      title: "Pull a Colour Palette and HEX Codes From a Photo",
      description: "Find the 3 to 10 dominant colours in a picture, copy each HEX code with a click, and download the palette as PNG for branding, posters or decor.",
      excerpt: "Skip the guesswork when matching colours to a photo you love. The tool lists them with codes and shares.",
      lead: "A sunset, a product shot or a room photo may contain exactly the shades you want elsewhere. Instead of picking by eye, read off the dominant colours with their HEX codes and copy them with one click.",
      pre: [
        ["What you get", [
          "Between 3 and 10 dominant colours; the default is 6.",
          "Each colour's HEX code and its share of the picture.",
          "Click a swatch to copy its code.",
          "Download the palette as a PNG.",
        ]],
        ["What a HEX code is", "A six-character colour name starting with # (for example #1E90FF). Web design, presentations and most design programs accept colours this way."],
      ],
      stepsTitle: "Getting the colours",
      steps: [
        ["Add the photo", "Drop the photo you want colours from."],
        ["Choose how many colours", "Pick a number from 3 to 10; the colours appear at once."],
        ["Copy or download", "Click a HEX to copy, or save the palette with «Download palette (PNG)»."],
      ],
      cta: ["Color Palette from Image", "Finds the dominant colours and HEX codes of a photo, on your own device."],
      post: [
        ["Choosing a working palette", [
          "Six colours is often too many; cut to three or four.",
          "Merge near-identical shades by keeping just one.",
          "If you pick a text colour, check its contrast against the background separately.",
        ]],
        ["What dominant means", "The colour groups covering the most area. A small but eye-catching detail, such as a red flower, may not make the list."],
      ],
      tip: "If a small detail matters, crop the photo to that area first and extract the palette from the crop.",
      faq: [
        ["How do I copy a HEX code?", "Click the colour's swatch; the code is copied."],
        ["How many colours are extracted?", "You can choose 3 to 10; the default is 6."],
        ["Can I download the palette?", "Yes, as a PNG."],
      ],
    },
    car: {
      hook: "Fotoğraftaki renkleri koda çevirin",
      slides: [
        ["Baskın renkleri bulur", "3 ile 10 arası renk çıkarır. Her renk için HEX kodu ve yüzdesi gösterilir."],
        ["Tek tıkla kopyalayın", "Renk kutusuna tıklayınca kod panoya gider. Tasarım programına yapıştırın."],
        ["Paleti indirin", "Renkleri PNG olarak kaydedip ekibinizle paylaşabilirsiniz."],
        ["Üç dört renk yeter", "Altı renk çoğu iş için fazladır. Birbirine yakın tonları birleştirin."],
        ["Küçük ayrıntı gözden kaçar", "Kırmızı küçük bir çiçek listede çıkmayabilir. Önce o bölgeyi kırpın."],
      ],
    },
  },
  // ── Kontak sayfası ───────────────────────────────────────────────────
  {
    slug: "kontak-sayfasi-nedir-musteriye-fotograf-sectirme-pdf",
    enSlug: "contact-sheets-let-clients-pick-photos",
    tool: "kontak-sayfasi",
    accent: "violet",
    min: 4,
    tags: [["Kontak Sayfası", "Fotoğrafçı", "PDF"], ["Contact Sheet", "Photographer", "PDF"]],
    tr: {
      title: "Kontak Sayfası Nedir? Müşteriye Fotoğraf Seçtirme",
      description: "Çekimdeki yüzlerce fotoğrafı dosya adlarıyla küçük önizlemeler halinde A4 PDF'e dizin; müşteri seçtiği karelerin adını size iletsin.",
      excerpt: "Yüz fotoğrafı tek tek göndermek yerine birkaç sayfalık bir önizleme PDF'i hazırlayın. Müşteri dosya adıyla seçer.",
      lead: "Kontak sayfası, bir çekimdeki bütün karelerin küçük önizlemelerini tek sayfada gösteren listedir. Fotoğrafçılıkta eskiden film şeritleriyle yapılırdı. Bugün aynı işi, dosya adlarını altına yazarak, A4 PDF sayfalarına dizerek yaparsınız.",
      pre: [
        ["Neden işe yarar?", [
          "Müşteri yüzlerce dosyayı açmadan bir bakışta seçim yapar.",
          "Her karenin altında dosya adı yazdığından «şunu ve şunu istiyorum» demek kolaydır.",
          "Tek bir PDF dosyası e-postayla ya da mesajla gider.",
          "Arşiv için de bir çekimin özeti olur.",
        ]],
        ["Ayarlar", "Satırdaki fotoğraf sayısını seçersiniz; sayı arttıkça kareler küçülür ama sayfada daha çok kare olur. Adların yazılıp yazılmayacağını da belirlersiniz. Dosya adlarındaki Türkçe karakterler PDF yazı tipi sınırı nedeniyle sadeleştirilir (ç yerine c gibi)."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafları ekleyin", "Çekimin tüm fotoğraflarını bırakın."],
        ["Düzeni seçin", "Satırda kaç fotoğraf olacağını seçin; adlar yazılsın mı belirleyin."],
        ["PDF oluşturun", "«Kontak sayfası oluştur (PDF)» düğmesine basın ve A4 PDF'i indirin."],
      ],
      cta: ["Kontak Sayfası", "Çok sayıda fotoğrafı dosya adlarıyla A4 PDF sayfalarına dizer. İşlem cihazınızda yapılır."],
      post: [
        ["Kaç fotoğraf eklenebilir?", "Sınır cihazınızın belleğidir; yüzlerce fotoğraf eklenebilir. Çok büyük setlerde parçalara bölerek ilerlemek daha güvenlidir."],
        ["Müşteriden ne isteyin?", "Seçtiği karelerin dosya adlarını size yazmasını isteyin. Böylece teslimde yanlış kareyi göndermezsiniz."],
      ],
      tip: "Kontak sayfasının küçük önizlemelerini yüksek kalite olmadan paylaşmak, müşterinin fotoğrafları kaydedip kullanmasını da zorlaştırır.",
      faq: [
        ["Dosya adları PDF'te görünür mü?", "Evet, altına yazılır. Türkçe karakterler PDF yazı tipi sınırı nedeniyle sadeleştirilir (ç→c gibi)."],
        ["Kaç fotoğraf eklenebilir?", "Sınır cihazınızın belleğidir; yüzlerce fotoğraf eklenebilir."],
        ["Çıktı hangi boyutta?", "A4 PDF sayfaları."],
      ],
    },
    en: {
      title: "Contact Sheets: Let Clients Pick Photos Quickly",
      description: "Lay out the whole shoot as small labelled thumbnails on A4 PDF pages so a client can pick frames by file name instead of opening hundreds of files.",
      excerpt: "Send a few pages instead of a few hundred files. The file name under each frame makes choosing and reporting effortless.",
      lead: "A contact sheet shows every frame of a shoot as a small preview on one page. In film days it was a strip of negatives printed on paper; today you build the same thing as A4 PDF pages with the file names printed underneath.",
      pre: [
        ["Why photographers use them", [
          "The client sees everything in one glance.",
          "The name under each frame makes it easy to say which ones they want.",
          "One PDF travels easily by email or message.",
          "It doubles as an archive summary of the shoot.",
        ]],
        ["The settings", "Choose how many photos per row; more per row means smaller frames but more per page. Decide whether names are printed. Turkish letters in file names are simplified because of PDF font limits (ç becomes c, for example)."],
      ],
      stepsTitle: "Building the sheet",
      steps: [
        ["Add the photos", "Drop all the photos from the shoot."],
        ["Choose the layout", "Pick how many per row and whether names are written."],
        ["Create the PDF", "Press «Create contact sheet (PDF)» and download the A4 PDF."],
      ],
      cta: ["Contact Sheet Maker", "Lays many photos out with their file names on A4 PDF pages, on your own device."],
      post: [
        ["How many photos fit", "The limit is your device's memory, and hundreds can be added. For very large sets, working in parts is safer."],
        ["What to ask the client", "Ask them to write back the file names of the frames they chose, so you deliver exactly the right ones."],
      ],
      tip: "Small thumbnails are enough for choosing and do not give a client a usable copy of every picture.",
      faq: [
        ["Do file names appear in the PDF?", "Yes, under each picture. Turkish characters are simplified because of the PDF font limit."],
        ["How many photos can I add?", "The limit is your device's memory; hundreds can be added."],
        ["What size is the output?", "A4 PDF pages."],
      ],
    },
    car: {
      hook: "Yüz fotoğraf yerine tek PDF gönderin",
      slides: [
        ["Kontak sayfası nedir?", "Çekimdeki bütün karelerin küçük önizlemelerini tek sayfada gösteren listedir."],
        ["Adı altında yazar", "Her karenin altına dosya adı yazılır. Müşteri istediklerinin adını iletir."],
        ["Tek dosya, kolay gönderim", "Birkaç sayfalık A4 PDF e-postayla ya da mesajla gider."],
        ["Satırdaki sayıyı seçin", "Çok kare sığsın isterseniz satırdaki sayıyı artırın. Kareler küçülür."],
        ["Türkçe karakter sadeleşir", "PDF yazı tipi sınırı nedeniyle ç harfi c olur. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Baskı boyutu ─────────────────────────────────────────────────────
  {
    slug: "fotograf-baski-boyutlari-10x15-13x18-a4-hazirlama-300-dpi",
    enSlug: "get-a-photo-ready-for-4x6-and-a4-prints",
    tool: "fotograf-baski-boyutu",
    accent: "amber",
    min: 4,
    tags: [["Baskı Boyutu", "10x15", "300 DPI"], ["Print Size", "4x6", "300 DPI"]],
    tr: {
      title: "Fotoğraf Baskı Boyutları: 10x15, 13x18, A4 Hazırlama",
      description: "Fotoğrafı banyoya vermeden önce kâğıt boyutuna oturtun: 'kâğıdı doldur' ile 'tamamı görünsün' farkı, 300 DPI ve küçük fotoğraf uyarısı.",
      excerpt: "Fotoğraf kâğıda oranı tutmuyorsa ya kenarlar kesilir ya da beyaz boşluk kalır. Hangisini seçeceğinizi baştan bilin.",
      lead: "Telefon fotoğrafının oranı genellikle fotoğraf kâğıdınınkiyle aynı değildir. Banyo bunu kendi yöntemiyle halleder; sizin istediğiniz olmayabilir. Kâğıt boyutunu kendiniz seçip fotoğrafı ona önceden oturtursanız ne basılacağını siz belirlersiniz.",
      pre: [
        ["İki yerleşim", [
          "Kâğıdı doldur: kâğıt boşluksuz dolar, oran uymuyorsa taşan kenarlar kesilir.",
          "Tamamı görünsün: fotoğrafın tamamı görünür, kenarlarda boşluk kalabilir.",
        ]],
        ["Hangi boyutlar?", "9×13'ten A3'e kadar hazır ölçüler vardır (10×15, 13×18, 20×30, A4 gibi). Çıktı 300 DPI'lık JPG olur; DPI bilgisi dosyaya yazılır."],
        ["Küçük fotoğraf uyarısı", "Fotoğraf seçtiğiniz boyutta basılamayacak kadar küçükse araç sizi uyarır. Bu uyarıyı gözden kaçırmayın; küçük fotoğraf büyük kâğıtta bulanık çıkar."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Basılacak fotoğrafı ya da fotoğrafları bırakın."],
        ["Kâğıdı seçin", "Boyut, yön ve yerleşimi seçin; önizlemeye bakın."],
        ["Baskıya hazırlayın", "«Baskıya hazırla» düğmesine basın ve 300 DPI'lık JPG'yi indirin."],
      ],
      cta: ["Fotoğraf Baskı Boyutu", "Fotoğrafı seçtiğiniz kâğıt boyutuna ve 300 DPI'a getirir. İşlem cihazınızda yapılır."],
      post: [
        ["Hangi yerleşim?", "Yüz fotoğrafı ya da portre basıyorsanız «Tamamı görünsün» daha güvenlidir; kenarda kimsenin başı kesilmez. Manzara için «Kâğıdı doldur» genellikle daha şık durur."],
        ["Ücretsiz mi?", "Tek fotoğraf ücretsizdir; çok fotoğrafı tek seferde hazırlamak Pro'ya aittir."],
      ],
      tip: "Baskı firması kendi ölçüsünü yazıyorsa onu esas alın; boyutlar firmadan firmaya birkaç milimetre değişebilir.",
      faq: [
        ["Fotoğraf banyo boyutuna nasıl hazırlanır?", "Kâğıt boyutunu (ör. 10×15) seçin, yerleşimi ayarlayın ve «Baskıya hazırla»ya basın. Çıktı 300 DPI'lık JPG olur."],
        ["«Kâğıdı doldur» ile «Tamamı görünsün» farkı nedir?", "İlki kâğıdı boşluksuz doldurur, taşan kenarlar kesilebilir; ikincisi fotoğrafın tamamını gösterir ve kenarlarda boşluk bırakabilir."],
        ["Fotoğraf küçükse ne olur?", "Araç sizi uyarır; küçük fotoğraf büyük boyutta bulanık basılabilir."],
      ],
    },
    en: {
      title: "Fitting a Photo to 4x6 and A4 Paper Before Printing",
      description: "Fill the paper or show the whole picture? How the two layouts differ, why 300 DPI matters and what the small-photo warning is telling you.",
      excerpt: "A phone photo rarely matches paper proportions. Decide what happens to the edges before the lab decides for you.",
      lead: "Photos from a phone usually have a different shape than photo paper. A lab will deal with the mismatch its own way, which may not be what you wanted. Choose the paper yourself and fit the picture to it first.",
      pre: [
        ["Two ways to fit", [
          "Fill the paper: no blank margins; if the shapes differ, the overflowing edges are cut off.",
          "Show everything: the whole picture is visible and there may be blank bars at the sides.",
        ]],
        ["Sizes and resolution", "Ready sizes run from 9×13 cm up to A3, including 10×15, 13×18, 20×30 and A4. The output is a 300 DPI JPG with the DPI value written in the file."],
        ["The small-photo warning", "If the picture is too small to print well at your chosen size, the tool warns you. Do not ignore it: a small photo on large paper looks soft."],
      ],
      stepsTitle: "Preparing the file",
      steps: [
        ["Add the photo", "Drop the photo or photos to print."],
        ["Choose the paper", "Pick the size, orientation and layout; check the preview."],
        ["Prepare for print", "Press «Prepare for print» and download the 300 DPI JPG."],
      ],
      cta: ["Photo Print Size", "Fits a photo to a paper size at 300 DPI, on your own device."],
      post: [
        ["Which layout to pick", "For group shots and portraits, «show everything» is safer because no one's head gets cut at the edge. For scenery, «fill the paper» usually looks better."],
        ["Free or Pro", "One photo is free; preparing many at once is a Pro feature."],
      ],
      tip: "If your print shop publishes its own sizes, trust those. Dimensions can vary by a few millimetres between labs.",
      faq: [
        ["How do I prepare a photo for a print lab?", "Choose the paper size (for example 4x6 or 10×15 cm), set the layout and press «Prepare for print». The output is a 300 DPI JPG."],
        ["What is the difference between fill and show everything?", "Fill covers the paper with no margin and may crop edges; show everything keeps the whole picture and may leave blank bars."],
        ["What if my photo is small?", "The tool warns you; a small photo can print soft at a large size."],
      ],
    },
    car: {
      hook: "Fotoğraf kâğıda oturmuyorsa ne olur?",
      slides: [
        ["Oran uyuşmaz", "Telefon fotoğrafı ile fotoğraf kâğıdının oranı genelde farklıdır. Banyo kendi yöntemini uygular."],
        ["Kâğıdı doldur", "Kâğıt boşluksuz dolar. Taşan kenarlar kesilebilir. Manzara için uygundur."],
        ["Tamamı görünsün", "Fotoğrafın tamamı görünür, kenarda boşluk kalabilir. Portre için daha güvenli."],
        ["300 DPI JPG", "Çıktı 300 DPI'lık JPG olur. Fotoğraf küçükse araç sizi uyarır."],
        ["Firma ölçüsünü esas alın", "Boyutlar firmadan firmaya birkaç milimetre değişebilir. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── DPI ──────────────────────────────────────────────────────────────
  {
    slug: "resim-dpi-nasil-degistirilir-300-dpi-yapma-kalite-kaybi",
    enSlug: "change-image-dpi-without-losing-quality",
    tool: "resim-dpi-degistirme",
    accent: "cyan",
    min: 4,
    tags: [["DPI", "300 DPI", "Baskı"], ["DPI", "300 DPI", "Print"]],
    tr: {
      title: "Resim DPI Nasıl Değiştirilir? 300 DPI ve Gerçekler",
      description: "Resmin DPI değerini görün ve 72, 96, 150, 300 ya da 600 yapın. DPI kaliteyi artırır mı? Seçilen DPI'da kaç santimetre basılır?",
      excerpt: "Bir form 300 DPI istiyor diye resmi büyütmeye gerek yok. DPI'ın ne olduğunu ve neyi değiştirmediğini anlatıyoruz.",
      lead: "Bir başvuru ya da baskı firması «300 DPI olsun» diyor. DPI, dosyanın içinde yazılı bir bilgidir: görüntü basılırken her santimetreye kaç nokta düşeceğini söyler. Bu değeri değiştirmek piksel sayısını ya da kaliteyi değiştirmez; yalnızca baskı boyutu hesabını değiştirir.",
      pre: [
        ["Ne değişir, ne değişmez?", [
          "Değişir: DPI bilgisi ve buna bağlı hesaplanan baskı boyutu (santimetre).",
          "Değişmez: piksel sayısı ve görüntü kalitesi. Bu yüzden kayıp yoktur.",
        ]],
        ["Örnek", "Aynı fotoğraf 72 DPI'da büyük bir kâğıda yayılır, 300 DPI'da küçük bir kâğıda sığar; pikseller aynıdır. Araç seçtiğiniz DPI'da fotoğrafın kaç santimetre basılacağını gösterir."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "JPG ya da PNG dosyasını bırakın."],
        ["Şu anki DPI'yı görün", "Dosyanın DPI'ı ve baskı boyutu gösterilir."],
        ["DPI'ı yazın", "Yeni değeri seçin, «DPI'yı yaz» düğmesine basın ve dosyayı indirin."],
      ],
      cta: ["Resim DPI Değiştirme", "DPI değerini gösterir ve değiştirir; pikseller aynı kalır. İşlem cihazınızda yapılır."],
      post: [
        ["Neden 300 DPI isteniyor?", "Baskı servisleri genellikle 300 DPI'ı net baskı için ister. Yine de belirleyici olan toplam piksel sayısıdır: 300 DPI yazılı ama pikseli az bir resim yine bulanık basılır."],
        ["Gerçek çözünürlük için", "Daha net bir baskı istiyorsanız DPI'ı değil, orijinal ve daha büyük bir dosyayı kullanmanız gerekir. Büyütme eksik ayrıntıyı geri getirmez."],
      ],
      tip: "Form «300 DPI ve en az şu kadar piksel» diyorsa iki şartı ayrı ayrı kontrol edin; yalnızca DPI'ı yazmak ikincisini sağlamaz.",
      faq: [
        ["DPI değiştirmek kaliteyi artırır mı?", "Hayır. DPI yalnızca bilgidir; piksel sayısı aynı kalır. Gerçek çözünürlük için pikseller yeterli olmalıdır."],
        ["Neden 300 DPI isteniyor?", "Baskı servisleri genellikle 300 DPI'ı net baskı için ister; yine de önemli olan toplam piksel sayısıdır."],
        ["Hangi dosyalarda çalışır?", "JPG ve PNG."],
      ],
    },
    en: {
      title: "DPI Is a Label, Not a Quality Setting",
      description: "Read and rewrite an image's DPI (72, 96, 150, 300, 600). Why it changes print size but never pixels, and what to check when a form demands 300 DPI.",
      excerpt: "If a form says 300 DPI, you probably do not need a bigger picture. You need to understand what the number is.",
      lead: "A print shop or application says «must be 300 DPI». DPI is a value stored inside the file that says how many dots go into each centimetre when printed. Changing it does not alter the pixels or the quality; it only changes the printed size that follows from them.",
      pre: [
        ["What changes and what does not", [
          "Changes: the DPI value and the print size in centimetres calculated from it.",
          "Stays the same: pixel count and image quality, so nothing is lost.",
        ]],
        ["An example", "The same photo at 72 DPI spreads across a large sheet and at 300 DPI fits a small one, yet the pixels are identical. The tool shows how many centimetres the photo prints at the DPI you choose."],
      ],
      stepsTitle: "Changing it",
      steps: [
        ["Add the photo", "Drop the JPG or PNG file."],
        ["See the current DPI", "The file's DPI and print size are shown."],
        ["Write the DPI", "Choose the new value, press «Write DPI» and download the file."],
      ],
      cta: ["Change Image DPI", "Shows and changes the DPI value; pixels stay the same, on your own device."],
      post: [
        ["Why 300 is requested", "Print services usually ask for 300 DPI for sharp output. What really decides sharpness is the total pixel count: a picture labelled 300 DPI with few pixels still prints soft."],
        ["For real resolution", "If you need a sharper print, use a bigger original rather than a different DPI label. Enlarging cannot restore missing detail."],
      ],
      tip: "When a form asks for 300 DPI and a minimum number of pixels, check both separately; setting the DPI alone does not satisfy the second.",
      faq: [
        ["Does changing DPI improve quality?", "No. DPI is only information; the pixel count stays the same."],
        ["Why do people ask for 300 DPI?", "Print services usually want it for sharp output, but the total number of pixels is what matters."],
        ["Which files work?", "JPG and PNG."],
      ],
    },
    car: {
      hook: "300 DPI yazmak resmi netleştirir mi?",
      slides: [
        ["DPI bir bilgidir", "Dosyaya yazılı bir not: santimetre başına kaç nokta düşeceğini söyler."],
        ["Kalite değişmez", "Piksel sayısı aynı kalır. Yalnızca baskı boyutu hesabı değişir."],
        ["Santimetreyi görün", "Seçtiğiniz DPI'da fotoğrafın kaç santimetre basılacağı gösterilir."],
        ["Belirleyici olan piksel", "300 DPI yazılı ama pikseli az bir resim yine bulanık basılır."],
        ["İki şartı ayrı kontrol edin", "Form hem DPI hem piksel istiyorsa ikisine ayrı bakın. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Vesikalık sayfası ────────────────────────────────────────────────
  {
    slug: "vesikalik-fotografi-10x15-kagida-dizme-evde-baski",
    enSlug: "print-passport-photos-at-home-on-4x6-paper",
    tool: "vesikalik-fotograf-baski-sayfasi",
    accent: "sky",
    min: 4,
    tags: [["Vesikalık", "Baskı Sayfası", "10x15"], ["Passport Photo", "Print Sheet", "4x6"]],
    tr: {
      title: "Vesikalık Fotoğrafı 10x15 Kâğıda Dizme: Evde Baskı",
      description: "Hazır vesikalık fotoğrafı 4,5×6, 5×6, 3,5×4,5 cm gibi ebatlarda çoğaltıp 10×15, 13×18 ya da A4'e dizin. Kesim çizgisi, 300 DPI; kural denetimi yapmaz.",
      excerpt: "Tek fotoğrafı fotoğrafçıya vermek yerine bir sayfada birkaç adet basılabilir. Sayfayı doğru dizmek yeterli.",
      lead: "Elinizde kurallara uygun hazırlanmış tek bir vesikalık fotoğraf var; banyo çoğaltmanızı istiyor ve her adet için ayrı ücret alıyor. Bu araç aynı fotoğrafı seçtiğiniz ebatta çoğaltıp tek sayfaya dizer; sayfayı kendiniz ya da bir baskı noktasında bastırırsınız.",
      pre: [
        ["Ne yapar, ne yapmaz?", [
          "Yapar: fotoğrafı seçtiğiniz ebatta çoğaltır, 10×15, 13×18 ya da A4 kâğıda dizer, kesim çizgisi koyar, 300 DPI sayfa verir.",
          "Yüzü çerçevede yukarı aşağı kaydırabilirsiniz.",
          "Yapmaz: fotoğrafın kurala uyup uymadığını denetlemez. Yalnızca dizer.",
        ]],
        ["Ebat seçimi", "4,5×6, 5×6, 3,5×4,5 cm ve diğer yaygın ölçüler vardır. Kurumun istediği ebat ve kuralı kendiniz kontrol edin; her başvuru farklı ölçü isteyebilir."],
        ["Kaç adet sığar?", "Seçtiğiniz ebat ve kâğıda göre araç otomatik hesaplar ve sayıyı gösterir."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Hazır vesikalık fotoğrafı bırakın."],
        ["Ebat ve kâğıdı seçin", "Fotoğraf ebadını ve basılacak kâğıdı seçin; önizlemeye bakın."],
        ["Sayfayı oluşturun", "«Sayfayı oluştur» düğmesine basın, 300 DPI'lık sayfayı indirin ve bastırın."],
      ],
      cta: ["Vesikalık Fotoğraf Baskı Sayfası", "Hazır fotoğrafı seçtiğiniz ebatta çoğaltıp kâğıda dizer. İşlem cihazınızda yapılır."],
      post: [
        ["Yazıcıda dikkat", "Yazdırırken «gerçek boyut» ya da «yüzde 100» seçeneğini kullanın. «Sayfaya sığdır» seçerseniz fotoğraflar küçülür ve ebat tutmaz."],
        ["Resmî başvuru için", "Fotoğrafın kurala uygun hazırlanması ayrı bir iştir. Sınav, vize ya da pasaport başvuruları için önce başvuru fotoğrafı hazırlama aracını kullanın, sonra sayfayı burada dizin."],
      ],
      tip: "Kâğıdı yazıcıya koymadan önce bir deneme çıktısıyla cetvelle ölçün; ebat tutmuyorsa yazıcı ayarını düzeltin.",
      faq: [
        ["Kaç adet sığar?", "Seçtiğiniz ebat ve kâğıda göre araç otomatik hesaplar ve sayıyı gösterir."],
        ["Bu araç fotoğrafın kurala uyduğunu denetler mi?", "Hayır; yalnızca dizer. Resmî başvuru için fotoğrafı kurala göre hazırlamak üzere Başvuru Fotoğrafı aracını kullanın."],
        ["Hangi kâğıt boyutları var?", "10×15, 13×18 ve A4."],
      ],
    },
    en: {
      title: "A Home-Printable Sheet of Passport Photos on 4x6 Paper",
      description: "Repeat one finished passport-style photo at 4.5×6, 5×6 or 3.5×4.5 cm and tile it on 10×15, 13×18 or A4, with cut lines. It does not check any photo rule.",
      excerpt: "A lab charges per copy. One sheet with several copies is cheaper and quicker if the layout is right.",
      lead: "You already have one correctly prepared photo, and a photo shop charges for every extra copy. This tool repeats the same photo at the size you choose and arranges it on a single sheet that you print yourself or take to a print point.",
      pre: [
        ["What it does and does not do", [
          "Does: repeats the photo at your chosen size, tiles it on 10×15, 13×18 or A4 paper, adds cut lines and gives a 300 DPI sheet.",
          "You can move the face up or down inside each frame.",
          "Does not: check whether the photo meets any official rule. It only lays things out.",
        ]],
        ["Choosing the size", "Common sizes such as 4.5×6, 5×6 and 3.5×4.5 cm are offered. Check the size and rules the institution asks for; each application can differ."],
        ["How many fit", "The tool calculates it for your chosen size and paper and shows the number."],
      ],
      stepsTitle: "Laying out the sheet",
      steps: [
        ["Add the photo", "Drop the finished passport-style photo."],
        ["Choose size and paper", "Pick the photo size and the paper to print on; check the preview."],
        ["Create the sheet", "Press «Create sheet», download the 300 DPI sheet and print it."],
      ],
      cta: ["Passport Photo Print Sheet", "Repeats a finished photo at your chosen size and tiles it on a sheet, on your own device."],
      post: [
        ["At the printer", "Choose «actual size» or «100 percent». If you pick «fit to page», the photos shrink and the sizes no longer match."],
        ["For official applications", "Preparing a photo to a rule is a separate job. For exam, visa or passport applications, first use the application photo tool, then tile the result here."],
      ],
      tip: "Print a test copy and measure with a ruler before using good paper. If the size is off, fix the printer scaling setting.",
      faq: [
        ["How many fit on a sheet?", "The tool calculates it for your chosen size and paper and shows the number."],
        ["Does this tool check that the photo meets the rule?", "No, it only lays out. For official applications prepare the photo to the rule with the application photo tool."],
        ["Which paper sizes are available?", "10×15, 13×18 and A4."],
      ],
    },
    car: {
      hook: "Tek vesikalıktan tek sayfada birkaç adet",
      slides: [
        ["Hazır fotoğrafı çoğaltır", "Seçtiğiniz ebatta çoğaltıp 10×15, 13×18 ya da A4 kâğıda dizer."],
        ["Kesim çizgisi", "Sayfa 300 DPI olarak iner. Kesim çizgilerinden kesersiniz."],
        ["Kural denetimi yapmaz", "Yalnızca dizer. Fotoğrafın başvuru kuralına uyduğunu siz kontrol etmelisiniz."],
        ["Yazıcıda gerçek boyut", "«Sayfaya sığdır» seçerseniz fotoğraflar küçülür. Yüzde 100 seçin."],
        ["Önce deneme çıktısı", "Cetvelle ölçün. Ebat tutmuyorsa yazıcı ayarını düzeltin."],
      ],
    },
  },
  // ── Taşma payı ───────────────────────────────────────────────────────
  {
    slug: "tasma-payi-nedir-nasil-verilir-matbaa-icin-gorsel",
    enSlug: "what-is-bleed-and-how-to-add-it",
    tool: "tasma-payi-verme",
    accent: "amber",
    min: 4,
    tags: [["Taşma Payı", "Matbaa", "Baskı"], ["Bleed", "Print Shop", "Print"]],
    tr: {
      title: "Taşma Payı Nedir, Nasıl Verilir? Matbaa İçin",
      description: "Matbaa işlerinde kesimde beyaz kenar kalmasın diye görsele eklenen taşma payı: 2, 3 ya da 5 mm, fotoğrafla ya da kenar aynalamasıyla doldurma.",
      excerpt: "Kartvizit, el ilanı, kupa altlığı: kesim makinesi her zaman milimetrenin onda biri kadar şaşar. Taşma payı bu hatayı görünmez yapar.",
      lead: "Matbaa, kâğıdı bastıktan sonra keser. Kesim milimetrik kayabilir; görsel tam kenara kadar basılmışsa beyaz bir çizgi görünür. Çözüm, görseli bitmiş boyutun dışına biraz taşırmaktır. Fazla kısım kesimde atılır; kayma olursa bile kenar dolu kalır.",
      pre: [
        ["Pay nasıl doldurulur?", [
          "Fotoğrafla: görselin kendisi kenarlara doğru genişletilir.",
          "Kenar aynalamasıyla: kenardaki piksellerin ayna görüntüsü payı doldurur; düz renkli ve sade kenarlarda iyi sonuç verir.",
        ]],
        ["Kaç mm?", "Araç 2, 3 ya da 5 mm seçenekleri sunar. 3 mm yaygındır ama matbaanız farklı isteyebilir; siparişten önce sorun."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Görseli ekleyin", "Matbaaya gidecek görseli bırakın."],
        ["Boyutu ve payı seçin", "Bitmiş boyutu ve taşma payını seçin."],
        ["Payı ekleyin", "«Taşma payı ekle» düğmesine basın ve 300 DPI'lık JPG'yi indirin."],
      ],
      cta: ["Taşma Payı Ekleme", "Matbaa işleri için 2, 3 ya da 5 mm taşma payı ekler. İşlem cihazınızda yapılır."],
      post: [
        ["Önemli yazıyı içeride tutun", "Taşma payı kesimde atıldığı için yazı ve logo bu bölgeye girmemeli. Kenardan en az birkaç milimetre içeride kalmalarına dikkat edin."],
        ["Matbaanın şablonu geçerlidir", "Aracın ölçüleri yaygın kullanıma dayanır. Matbaa farklı pay ya da kesim işareti isterse onların şablonuna uyun."],
      ],
      tip: "Beyaz kenarlı tasarımda taşma payına gerek yoktur; yalnızca kenara kadar uzanan renk ve fotoğraflar için gerekir.",
      faq: [
        ["Taşma payı nedir?", "Kesim sırasında kayma olursa beyaz kenar çıkmaması için görselin bitmiş boyutun dışına taşan kısmıdır; sonra kesilip atılır."],
        ["Kaç mm pay vermeliyim?", "3 mm yaygındır, ama matbaanız farklı isteyebilir. Siparişten önce onlara sorun."],
        ["Pay nasıl doldurulur?", "Fotoğrafın kendisiyle ya da kenarların aynalanmasıyla."],
      ],
    },
    en: {
      title: "Bleed in Printing: Why Art Must Run Past the Cut",
      description: "Why print shops ask for 2, 3 or 5 mm of bleed, how it is filled, and which parts of a design must stay clear of the trimmed edge.",
      excerpt: "Cutting machines drift by a fraction of a millimetre. Bleed is the cheap insurance that hides the drift.",
      lead: "A print shop prints first and cuts afterwards, and the cut can wander slightly. If the artwork stops exactly at the edge, a thin white line can show. The fix is to extend the picture beyond the finished size; the extra is trimmed away, and even with some drift the edge stays covered.",
      pre: [
        ["How the extra margin is filled", [
          "With the photo: the picture itself is extended outwards.",
          "By mirroring the edge: the pixels at the edge are reflected to fill the margin, which works well on plain, simple edges.",
        ]],
        ["How many millimetres", "The tool offers 2, 3 or 5 mm. 3 mm is common, but your shop may want a different value, so ask before ordering."],
      ],
      stepsTitle: "Adding bleed",
      steps: [
        ["Add the image", "Drop the image that is going to the printer."],
        ["Choose size and bleed", "Pick the finished size and the bleed."],
        ["Add the bleed", "Press «Add bleed» and download the 300 DPI JPG."],
      ],
      cta: ["Add Print Bleed", "Adds 2, 3 or 5 mm of bleed for print jobs, on your own device."],
      post: [
        ["Keep important text inside", "The bleed is trimmed off, so text and logos should not sit in that zone. Keep them a few millimetres inside the finished edge."],
        ["Your shop's template wins", "The tool's sizes reflect common practice. If a shop asks for another bleed or special marks, follow its template."],
      ],
      tip: "A design with a white border does not need bleed; it matters only for colour or photos that reach the edge.",
      faq: [
        ["What is bleed?", "The part of the artwork extending beyond the finished size so no white edge appears if the cut shifts; it is trimmed away afterwards."],
        ["How many mm should I use?", "3 mm is common, but your print shop may want something else. Ask before ordering."],
        ["How is the margin filled?", "With the photo itself or by mirroring the edges."],
      ],
    },
    car: {
      hook: "Kesimde beyaz çizgi çıkmasın",
      slides: [
        ["Kesim kayabilir", "Matbaa önce basar sonra keser. Milimetrelik kayma beyaz çizgi bırakabilir."],
        ["Görseli biraz taşırın", "Bitmiş boyutun dışına uzanan kısım kesimde atılır. Kenar dolu kalır."],
        ["2, 3 ya da 5 mm", "3 mm yaygındır. Matbaanız farklı isteyebilir, siparişten önce sorun."],
        ["Yazıyı içeride tutun", "Logo ve yazı kesim kenarına yakın olmasın. Kesimde yarım kalabilir."],
        ["Pay nasıl dolar?", "Fotoğrafla ya da kenarların ayna görüntüsüyle. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Ürün fotoğrafı ───────────────────────────────────────────────────
  {
    slug: "urun-fotografi-beyaz-zemin-kare-tuval-e-ticaret",
    enSlug: "clean-white-background-product-photos",
    tool: "urun-fotografi-hazirlama",
    accent: "emerald",
    min: 4,
    tags: [["Ürün Fotoğrafı", "Beyaz Zemin", "E-ticaret"], ["Product Photo", "White Background", "E-commerce"]],
    tr: {
      title: "Ürün Fotoğrafı: Beyaz Zemin ve Kare Tuvalde Düzen",
      description: "Düz zeminli ürün fotoğraflarının zeminini beyaza çevirip ürünü kare tuvale ortalamak. Hangi zeminlerde çalışır, hangilerinde çalışmaz?",
      excerpt: "Mağazanızdaki ürünler aynı boyutta ve aynı zeminde dururken profesyonel görünür. Düz zeminde bunu birkaç saniyede yaparsınız.",
      lead: "Ürün fotoğrafları farklı zeminlerde, farklı boyutlarda olduğunda mağaza dağınık görünür. Düz bir zeminde (stüdyo, kâğıt ya da tek renk) çektiğiniz fotoğrafın zeminini beyaza çevirir, ürünü kare ya da orijinal oranlı tuvale ortalar ve kenar boşluğunu seçersiniz.",
      pre: [
        ["Ne zaman çalışır?", "Yalnızca düz ve tek renge yakın zeminlerde. Zemin düz değilse araç dokunmaz ve bunu bildirir; yanlış temizleme yapıp ürünü bozmaz. Desenli ya da karmaşık zeminler için AI Fotoğraf Stüdyosu daha uygundur."],
        ["Ayarlar", [
          "Kare boyutu: tuvalin kenar uzunluğu.",
          "Kenar boşluğu: ürünün tuvale ne kadar yakın duracağı.",
          "Temizleme gücü: zeminin ne kadar agresif beyaza çevrileceği; ürün kenarları silinirse düşürün, zemin lekeli kalırsa artırın.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Ürün fotoğraflarını ekleyin", "Düz zeminli ürün fotoğrafını bırakın; çok ürünü tek seferde işlemek Pro'dur."],
        ["Ayarlayın", "Kare boyutunu, kenar boşluğunu ve temizleme gücünü seçin."],
        ["Hazırlayın", "«Ürün fotoğrafı hazırla» düğmesine basın; çok ürün Pro ile ZIP olarak iner."],
      ],
      cta: ["Ürün Fotoğrafı Hazırlama", "Düz zemini beyaza çevirir, ürünü ortalar. İşlem cihazınızda yapılır."],
      post: [
        ["Pazaryeri ölçüleri", "Pazaryerleri farklı ölçü ve kural ister. Satış yaptığınız sitenin güncel şartını kontrol edip ölçüyü kendiniz seçin; araç hiçbir pazaryerinin kuralına uyduğunu iddia etmez."],
        ["Çekim ipucu", "Işığı eşit dağıtın ve ürünü zeminle aynı renkte olmayan bir yüzeye koyun; beyaz ürünü beyaz kâğıt üzerinde çekmek kenarları ayırmayı zorlaştırır."],
      ],
      tip: "Yüzlerce ürününüz varsa önce üç ürünle ayarı deneyin, sonra hepsini tek seferde işleyin.",
      faq: [
        ["Zemin her fotoğrafta silinir mi?", "Yalnızca düz ve tek renge yakın zeminlerde. Zemin düz değilse araç dokunmaz ve bunu bildirir; karmaşık zeminler için AI Fotoğraf Stüdyosu'nu kullanın."],
        ["Pazaryeri ölçüleri uyar mı?", "Pazaryerleri farklı ölçü ve kural ister; satış yaptığınız sitenin güncel şartını kontrol edip ölçüyü kendiniz seçin."],
        ["Birden çok ürün aynı anda olur mu?", "Evet, bu Pro'ya aittir; sonuç ZIP olarak iner."],
      ],
    },
    en: {
      title: "Consistent Product Photos: White Background, Square",
      description: "Turn a plain backdrop white and centre the product on a square canvas. Where it works, where it will not, and how to shoot so it works every time.",
      excerpt: "A shop looks professional when every product shares a size and a background. On plain backdrops that is a matter of seconds.",
      lead: "Products on mixed backgrounds and in mixed sizes make a shop look untidy. If you photograph on a plain surface (a studio sweep, paper or a single colour), the tool turns the backdrop white, centres the product on a square or original-ratio canvas and lets you choose the margin.",
      pre: [
        ["When it works", "Only on plain backgrounds close to a single colour. If the background is not plain, the tool leaves the picture alone and tells you, rather than damage the product. For patterned or busy backgrounds the AI photo studio is a better fit."],
        ["Settings", [
          "Square size: the side length of the canvas.",
          "Margin: how close the product sits to the edge.",
          "Cleanup strength: how aggressively the backdrop is whitened. Lower it if product edges are eaten, raise it if the background stays blotchy.",
        ]],
      ],
      stepsTitle: "Preparing product pictures",
      steps: [
        ["Add the product photos", "Drop a photo on a plain backdrop; processing many products at once is a Pro feature."],
        ["Adjust", "Choose the square size, margin and cleanup strength."],
        ["Prepare", "Press «Prepare product photo»; with Pro, many products come as a ZIP."],
      ],
      cta: ["Product Photo Maker", "Whitens a plain backdrop and centres the product, on your own device."],
      post: [
        ["Marketplace sizes", "Marketplaces ask for their own sizes and rules. Check the current requirement on the site you sell on and choose the size yourself; the tool does not claim to satisfy any marketplace."],
        ["A shooting tip", "Light evenly and avoid putting a white product on white paper; the edges become hard to separate."],
      ],
      tip: "If you have hundreds of products, test the settings on three first, then run the full batch.",
      faq: [
        ["Is the background removed on every photo?", "Only on plain, near single-colour backgrounds. Otherwise the tool leaves it and says so; use the AI photo studio for busy ones."],
        ["Do marketplace sizes fit?", "Marketplaces use their own sizes and rules, so check the current requirement and choose the size yourself."],
        ["Can I process many products at once?", "Yes, as a Pro feature; the result comes as a ZIP."],
      ],
    },
    car: {
      hook: "Ürünler aynı zeminde, aynı boyutta olsun",
      slides: [
        ["Düz zemin şart", "Stüdyo, kâğıt ya da tek renk zeminde çekilen fotoğraf beyaza çevrilir."],
        ["Zemin düz değilse dokunmaz", "Araç bunu bildirir, ürünü bozmaz. Desenli zemin için AI Fotoğraf Stüdyosu."],
        ["Kare tuvale ortalar", "Kare ya da orijinal oran, kenar boşluğu sizin seçiminiz."],
        ["Temizleme gücünü ayarlayın", "Ürün kenarı siliniyorsa düşürün. Zemin lekeliyse artırın."],
        ["Pazaryeri şartını kontrol edin", "Her site farklı ölçü ister. Güncel şartı siz kontrol edin."],
      ],
    },
  },
  // ── Şeffaf imza ──────────────────────────────────────────────────────
  {
    slug: "imza-arka-plani-silme-seffaf-imza-png-yapma",
    enSlug: "make-a-transparent-signature-png",
    tool: "seffaf-imza-yapma",
    accent: "violet",
    min: 4,
    tags: [["İmza", "Şeffaf PNG", "Arka Plan"], ["Signature", "Transparent PNG", "Background"]],
    tr: {
      title: "İmza Arka Planı Silme: Şeffaf İmza PNG'si Nasıl Yapılır?",
      description: "Beyaz kâğıda attığınız imzanın fotoğrafını şeffaf zeminli PNG yapın; mürekkep rengini seçin, boş kenarları kırpın. Silik çıkarsa ne yapmalı?",
      excerpt: "Belgeye yapıştırılan imzanın etrafında beyaz kutu görünmemeli. Şeffaf PNG tam bunu sağlar.",
      lead: "İmzanızı telefonla çekip bir belgeye yapıştırdığınızda çevresinde beyaz bir kutu kalır ve belge çirkin görünür. Çözüm, imzanın kâğıt kısmını silip yalnızca mürekkebi şeffaf zeminli bir PNG olarak kaydetmektir. Araç kâğıdı siler ve boş kenarları kırpar.",
      pre: [
        ["İyi sonuç için çekim", [
          "Beyaz, temiz bir kâğıda koyu bir kalemle atın.",
          "Aydınlık, gölgesiz çekin; gölge kâğıdın bir kısmını gri bırakır.",
          "Fotoğrafı mümkün olduğunca dik ve yakından çekin.",
        ]],
        ["Ayarlar", "Mürekkep rengini siyah ya da mavi yapabilirsiniz. «Kâğıdı silme eşiği» çubuğu, hangi açıklıktaki piksellerin kâğıt sayılıp silineceğini belirler."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["İmza fotoğrafını ekleyin", "Beyaz kâğıda atılmış imzanın fotoğrafını bırakın."],
        ["Eşiği ayarlayın", "İmza net, kâğıt temiz görünene kadar çubuğu oynatın."],
        ["Şeffaf PNG alın", "«Şeffaf imzayı oluştur» düğmesine basın ve PNG'yi indirin."],
      ],
      cta: ["Şeffaf İmza Yapma", "İmzanın kâğıdını siler, şeffaf PNG verir. İşlem cihazınızda yapılır."],
      post: [
        ["İmza silik çıkarsa", "«Kâğıdı silme eşiği» çubuğunu artırın; kâğıt lekeleri kalıyorsa azaltın. Aydınlık, gölgesiz çekilmiş fotoğraf en iyi sonucu verir."],
        ["Çıktıyı nasıl kullanırsınız?", "Şeffaf PNG'yi PDF İmzala aracında imza olarak yükleyebilirsiniz. Bu görüntü bir elektronik imza değildir; yalnızca imzanızın görsel halidir. Hukuki geçerlilik için karşı tarafın istediği imza türünü kontrol edin."],
        ["Gizlilik", "İmza görseliniz cihazınızdan çıkmadan işlenir."],
      ],
      tip: "İmzanızın şeffaf PNG'sini bir kez hazırlayıp güvenli bir yerde saklayın; her belge için yeniden çekmeniz gerekmez.",
      faq: [
        ["İmza silik çıkarsa ne yapmalıyım?", "«Kâğıdı silme eşiği» çubuğunu artırın; kâğıt lekeleri kalıyorsa azaltın. Aydınlık, gölgesiz çekilmiş fotoğraf en iyi sonucu verir."],
        ["Çıktıyı PDF'te nasıl kullanırım?", "Şeffaf PNG'yi PDF İmzala aracında imza olarak yükleyebilirsiniz."],
        ["Mürekkep rengini seçebilir miyim?", "Evet, siyah ya da mavi."],
      ],
    },
    en: {
      title: "A Transparent Signature PNG Without the White Box",
      description: "Turn a photographed signature into a transparent PNG with your choice of ink colour. How to shoot it, tune the threshold and what to do when it comes out faint.",
      excerpt: "A pasted signature should not drag a white rectangle with it. A transparent PNG fixes that in a minute.",
      lead: "When you photograph a signature and paste it into a document, the paper around it shows as a white box. The cure is to remove the paper and keep only the ink as a transparent PNG. The tool deletes the paper and trims the empty edges.",
      pre: [
        ["Shooting for a clean result", [
          "Sign with a dark pen on clean white paper.",
          "Photograph in even light without shadows; shadows leave part of the paper grey.",
          "Keep the camera square on and close.",
        ]],
        ["Settings", "Choose black or blue ink. The «paper removal threshold» slider decides how light a pixel must be to count as paper and be erased."],
      ],
      stepsTitle: "Making the PNG",
      steps: [
        ["Add the signature photo", "Drop a photo of a signature on white paper."],
        ["Set the threshold", "Move the slider until the signature is crisp and the paper clean."],
        ["Get the transparent PNG", "Press «Create transparent signature» and download the PNG."],
      ],
      cta: ["Transparent Signature Maker", "Removes the paper and gives a transparent PNG, on your own device."],
      post: [
        ["If the signature is faint", "Raise the threshold; if paper specks remain, lower it. A bright, shadow-free photo gives the best result."],
        ["What it is and is not", "Place the PNG as an image in the PDF Sign tool. It is a picture of your signature, not an electronic signature by itself; check what kind of signature the other party requires."],
        ["Privacy", "The signature image is processed on your device and never uploaded."],
      ],
      tip: "Make the transparent PNG once and keep it somewhere safe so you do not have to photograph a new one for every document.",
      faq: [
        ["What if the signature comes out faint?", "Raise the threshold; if paper specks remain, lower it. Bright, shadow-free photos work best."],
        ["How do I use it in a PDF?", "Upload the transparent PNG as your signature in the PDF Sign tool."],
        ["Can I choose the ink colour?", "Yes, black or blue."],
      ],
    },
    car: {
      hook: "İmzanın etrafında beyaz kutu olmasın",
      slides: [
        ["Kâğıdı silin, mürekkep kalsın", "Araç kâğıdı siler ve boş kenarları kırpar. Şeffaf zeminli PNG verir."],
        ["Gölgesiz çekin", "Aydınlık ışıkta, dik açıyla çekin. Gölge kâğıdı gri bırakır."],
        ["Eşiği ayarlayın", "Silik çıkarsa çubuğu artırın. Kâğıt lekesi kalırsa azaltın."],
        ["Mürekkep rengi", "Siyah ya da mavi seçebilirsiniz."],
        ["Bir kez hazırlayın", "PNG'yi saklayın. Bu yalnızca imzanızın görüntüsüdür, elektronik imza yerine geçmez."],
      ],
    },
  },
  // ── Belge düzeltme ───────────────────────────────────────────────────
  {
    slug: "egri-cekilmis-belge-fotografi-duzeltme-dort-kose",
    enSlug: "straighten-a-skewed-document-photo",
    tool: "belge-fotografi-duzeltme",
    accent: "blue",
    min: 4,
    tags: [["Belge Fotoğrafı", "Perspektif", "Düzeltme"], ["Document Photo", "Perspective", "Fix"]],
    tr: {
      title: "Eğri Belge Fotoğrafı Nasıl Düzeltilir? Dört Köşe",
      description: "Masada açılı çektiğiniz belge fotoğrafının dört köşesini sürükleyerek işaretleyin; düz ve okunaklı bir belge elde edin. Renkli, gri ya da fotokopi görünümü.",
      excerpt: "Tarayıcınız yoksa telefon yeter; ama belge yamuk çıkıyor. Dört köşe noktasıyla belge dik bir dikdörtgene döner.",
      lead: "Belgeyi masaya koyup telefonla çektiğinizde kenarlar yamulur: üst taraf dar, alt taraf geniş görünür. Bu görüntü okunur ama dağınıktır ve PDF'e çevirince çirkin durur. Belgenin dört köşesini işaretlersiniz; araç perspektifi düzeltip dikdörtgen bir belge çıkarır.",
      pre: [
        ["Neden köşeleri siz işaretliyorsunuz?", "Köşeleri otomatik bulmaz; dört noktayı siz sürüklersiniz. Bu size kontrol verir ve belgenin altındaki zemin ne olursa olsun güvenilir sonuç alırsınız."],
        ["Görünüm seçenekleri", [
          "Renkli: belgeyi olduğu gibi tutar.",
          "Gri: renksiz, daha sade görünüm.",
          "Fotokopi gibi siyah-beyaz: yazıyı belirginleştirir, dosyayı küçültür.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Belge fotoğrafını ekleyin", "Eğri çekilmiş belgenin fotoğrafını bırakın."],
        ["Köşeleri sürükleyin", "Dört noktayı belgenin köşelerine getirin."],
        ["Düzeltin", "«Belgeyi düzelt» düğmesine basın ve düz belgeyi yeşil ekrandan indirin."],
      ],
      cta: ["Belge Fotoğrafı Düzeltme", "Eğri belgenin perspektifini düzeltir. İşlem cihazınızda yapılır."],
      post: [
        ["PDF'e çevirmek", "Düzeltilmiş görseli «Görselden PDF'e» aracına ekleyerek PDF yapabilirsiniz. Birkaç sayfa varsa her birini önce düzeltin, sonra birlikte PDF'e çevirin."],
        ["Çekim ipucu", "Belgeyi koyu bir zemine koyun ve dört köşesinin de çerçevede göründüğünden emin olun; kesik köşe düzeltmeyi zorlaştırır."],
      ],
      tip: "Belge çok kırışıksa önce elinizle düzleştirip öyle çekin; perspektif düzeltme kırışıklığı gidermez.",
      faq: [
        ["Köşeleri otomatik bulur mu?", "Hayır, köşeleri siz işaretlersiniz; bu hem kontrol verir hem de farklı zeminlerde güvenilir sonuç sağlar."],
        ["Sonucu PDF'e nasıl çeviririm?", "Düzeltilmiş görseli «Görselden PDF'e» aracına ekleyin."],
        ["Hangi görünümler var?", "Renkli, gri ve fotokopi gibi siyah-beyaz."],
      ],
    },
    en: {
      title: "Fixing a Document Photo Taken at an Angle: Mark Four Corners",
      description: "Drag four handles onto the corners of a skewed document photo to get a flat, upright page, in colour, grey or photocopy-style black and white.",
      excerpt: "No scanner needed. Four points turn a trapezoid photo back into a clean rectangle.",
      lead: "Photograph a document lying on a desk and the edges bend inward: wide at the bottom, narrow at the top. It is readable but untidy and looks poor once turned into a PDF. Mark the document's four corners and the tool corrects the perspective into a proper rectangle.",
      pre: [
        ["Why you mark the corners yourself", "The tool does not guess the corners; you drag four points. That gives you control and works reliably whatever surface the paper is lying on."],
        ["Looks you can choose", [
          "Colour: keeps the page as it is.",
          "Grey: plainer and colourless.",
          "Photocopy-style black and white: strengthens the text and shrinks the file.",
        ]],
      ],
      stepsTitle: "Straightening the page",
      steps: [
        ["Add the document photo", "Drop the photo of the skewed document."],
        ["Drag the corners", "Move the four points onto the corners of the document."],
        ["Straighten", "Press «Straighten document» and download the flat page from the green screen."],
      ],
      cta: ["Straighten Document Photo", "Corrects the perspective of a skewed document photo, on your own device."],
      post: [
        ["Turning it into a PDF", "Add the corrected image to the image-to-PDF tool. For several pages, straighten each one first and then combine them."],
        ["A shooting tip", "Lay the page on a dark surface and make sure all four corners are in the frame; a cut-off corner makes correction harder."],
      ],
      tip: "If the page is badly creased, flatten it by hand before shooting; perspective correction cannot remove wrinkles.",
      faq: [
        ["Does it find the corners automatically?", "No, you mark them yourself, which gives you control and works on any surface."],
        ["How do I turn the result into a PDF?", "Add the corrected image to the image-to-PDF tool."],
        ["Which looks are available?", "Colour, grey and photocopy-style black and white."],
      ],
    },
    car: {
      hook: "Yamuk çıkan belge fotoğrafını düzeltin",
      slides: [
        ["Perspektif bozulur", "Masada açılı çekilen belgede üst kenar dar, alt kenar geniş görünür."],
        ["Dört köşeyi işaretleyin", "Noktaları belgenin köşelerine sürükleyin. Araç belgeyi dik dikdörtgene çevirir."],
        ["Görünümü seçin", "Renkli, gri ya da fotokopi gibi siyah-beyaz. Yazı net çıksın istiyorsanız sonuncusu."],
        ["Dört köşe de görünsün", "Kesik köşe düzeltmeyi zorlaştırır. Belgeyi koyu zemine koyun."],
        ["Sonra PDF yapın", "Düzeltilmiş görseli Görselden PDF'e aracına verin. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Başvuru fotoğrafı ────────────────────────────────────────────────
  {
    slug: "basvuru-fotografi-yukleme-hatasi-boyut-kb-siniri-cozumu",
    enSlug: "fix-photo-upload-errors-on-application-forms",
    tool: "basvuru-fotografi-hazirla",
    accent: "blue",
    min: 5,
    tags: [["Başvuru Fotoğrafı", "Yükleme Hatası", "KB Sınırı"], ["Application Photo", "Upload Error", "File Size"]],
    tr: {
      title: "Başvuru Fotoğrafı Yükleme Hatası: Ölçü ve KB Sınırı",
      description: "Fotoğraf yüklerken «boyut çok büyük» ya da «ölçü uygun değil» hatası mı alıyorsunuz? Kırpma, ölçekleme ve KB sınırına sığdırma adımları, sonucun denetimi.",
      excerpt: "Hata mesajı genellikle üç şeyden biridir: oran, piksel ya da dosya boyutu. Hangisinin sorun olduğunu bulup düzeltmenin yolunu anlatıyoruz.",
      lead: "Başvuru ekranı fotoğrafı reddettiğinde mesaj kısadır. Sorun çoğu zaman şunlardan biridir: fotoğrafın oranı uymuyordur, piksel ölçüsü büyük ya da küçüktür ya da dosya boyutu sınırı aşıyordur. Başvuracağınız yeri seçersiniz; araç fotoğrafı kırpar, ölçüyü ayarlar, dosya boyutunu sınıra sığdırır ve sonucu kurala karşı denetler.",
      pre: [
        ["Hata mesajını nasıl okursunuz?", [
          "«Boyut büyük» ya da «KB sınırı»: dosya boyutu aşılmıştır; kalite ve ölçü düşürülmelidir.",
          "«Ölçü uygun değil»: piksel olarak genişlik ve yükseklik aranılandan farklıdır.",
          "«Oran uygun değil» ya da «kırpın»: fotoğrafın en-boy oranı yanlıştır.",
        ]],
        ["Araç ne yapar?", "Başvuracağınız yeri listeden seçersiniz; fotoğrafınızı yükleyip sürükleyerek ve yakınlaştırarak kadrajı ayarlarsınız. Araç ölçüyü ve dosya boyutunu kurala göre hazırlar. Sonra hazırladığı dosyayı kurala karşı denetler; uyan ve uymayan maddeleri gösterir, uymayanı kırmızı işaretler."],
        ["Hazır kurallar ve sizin gireceğiniz değer", "Birleşik Krallık pasaportu, Hindistan e-vizesi ve LinkedIn kapağı gibi resmî sayfasında rakamı yayımlanmış kurallar hazırdır. ÖSYM ve benzeri sistemlerde sınırı başvuru ekranında gördüğünüz değerle siz girersiniz; ÖSYM kılavuzları piksel ya da KB sınırı belirtmez."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Başvuru yerini seçin", "Listeden başvuracağınız yeri ya da kendi ölçünüzü seçin."],
        ["Fotoğrafı yerleştirin", "Fotoğrafı yükleyin, sürükleyip yakınlaştırarak kadrajı ayarlayın."],
        ["Kontrol edip indirin", "Araç sonucu kurala karşı denetler; uymayan madde varsa kırmızı gösterir. Uygunsa indirip yükleyin."],
      ],
      cta: ["Başvuru Fotoğrafı Hazırla", "Fotoğrafı başvuru kuralına göre kırpar, boyutlandırır, KB sınırına sığdırır ve denetler. Cihazınızdan çıkmaz."],
      post: [
        ["Sınıra ulaşılamazsa", "Araç önce kaliteyi, gerekirse ölçüyü kademeli azaltır. Sınıra yine ulaşılamazsa bunu açıkça söyler; kurala uymayan dosyayı uygun göstermez. Bu durumda daha yüksek çözünürlüklü özgün fotoğrafla yeniden deneyin."],
        ["Yalnızca küçültmek istiyorsanız", "Kural denetimi gerekmiyorsa Fotoğraf Sıkıştır aracıyla dosya boyutunu doğrudan küçültebilirsiniz."],
        ["Güncel şart esastır", "Kurallar değişebilir. Başvuru ekranındaki ve resmî sayfadaki güncel şart esastır; araç her ön ayarın kaynağını ve kontrol tarihini gösterir."],
      ],
      tip: "Fotoğrafı yüklemeden önce başvuru ekranındaki sınırı not alın. Aracın içine yazacağınız değer, sitenin kendi gösterdiği değer olmalı.",
      faq: [
        ["Başvuru fotoğrafı nasıl hazırlanır?", "Başvuracağınız yeri listeden seçin, fotoğrafınızı yükleyin, sürükleyip yakınlaştırarak kadrajı ayarlayın. Araç ölçüyü ve dosya boyutunu kurala göre hazırlar ve sonucu denetler."],
        ["ÖSYM başvurusu için fotoğraf kaç piksel ve kaç KB olmalı?", "ÖSYM'nin başvuru kılavuzları piksel veya KB sınırı belirtmez. Yükleme ekranında yazan sınırı araca girin, dosya ona göre hazırlanır."],
        ["Fotoğrafı belirli bir KB sınırına nasıl sığdırırım?", "Kuralı seçip ekrandaki KB sınırını girin. Sınıra ulaşılamazsa araç bunu açıkça söyler."],
      ],
    },
    en: {
      title: "Photo Rejected by an Application Form? Find the Rule",
      description: "Size too large, wrong dimensions or wrong ratio: how to read the error, crop and scale the photo, fit it under a KB limit and check the result.",
      excerpt: "Upload errors are short and vague, but there are really only three causes. Find yours, then fix it in one pass.",
      lead: "When an application page rejects your photo, the message is brief. The cause is nearly always one of three things: the shape (ratio) is wrong, the pixel dimensions are off, or the file is too heavy. Choose where you are applying; the tool crops, sizes, fits the file under the limit and then checks the result against the rule.",
      pre: [
        ["Reading the error", [
          "«Too large» or a KB limit: the file size is over; quality and size must come down.",
          "«Dimensions not accepted»: the pixel width and height differ from what is required.",
          "«Wrong ratio» or «please crop»: the proportions are wrong.",
        ]],
        ["What the tool does", "Pick the place you are applying to, upload the photo and adjust the framing by dragging and zooming. The tool sets the size and file weight for that rule, then checks the file it made and shows what passes and what fails, with failing items in red."],
        ["Ready rules and values you enter", "Rules whose official pages publish exact numbers, such as the UK passport, India e-Visa and the LinkedIn cover, are ready. For systems like ÖSYM you enter the limit shown on the application screen; ÖSYM's guides do not give pixel or KB limits."],
      ],
      stepsTitle: "Preparing the photo",
      steps: [
        ["Pick the application", "Choose where you are applying from the list, or enter your own size."],
        ["Place the photo", "Upload the photo and adjust the framing by dragging and zooming."],
        ["Check and download", "The tool checks the result against the rule and flags failures in red. When everything passes, download and upload it."],
      ],
      cta: ["Application Photo Maker", "Crops, sizes and compresses a photo to an application rule and checks it. It never leaves your device."],
      post: [
        ["If the limit cannot be met", "The tool lowers quality first and then, if needed, the size in steps. If the limit still cannot be reached it says so and never presents the file as valid. Try again from a higher-resolution original."],
        ["If you only need it smaller", "When no rule check is needed, use the photo compression tool to reduce the file size directly."],
        ["The current requirement wins", "Rules change, so the requirement shown on the application screen and the official page governs; the tool shows each preset's source and check date."],
      ],
      tip: "Note the limit shown on the application screen before you start. The value you type into the tool should be the one the site itself displays.",
      faq: [
        ["How do I prepare an application photo?", "Choose where you are applying, upload your photo and adjust the framing by dragging and zooming. The tool sets the size and file size to the rule and checks the result."],
        ["What size should an ÖSYM application photo be?", "ÖSYM's application guides do not state pixel or KB limits. Enter the limit shown on the upload screen and the file is prepared to match."],
        ["How do I fit a photo under a KB limit?", "Pick the rule and enter the KB limit from the screen. If it cannot be met the tool says so openly."],
      ],
    },
    car: {
      hook: "Fotoğraf yüklenmiyor: sorun hangisi?",
      slides: [
        ["Üç olası neden", "Oran yanlış, piksel ölçüsü uymuyor ya da dosya boyutu büyük. Mesaj genelde bunlardan biridir."],
        ["Başvuru yerini seçin", "Araç kırpar, ölçeği ayarlar, dosya boyutunu sınıra sığdırır. Sonra sonucu denetler."],
        ["Uymayan madde kırmızı", "Hangi kuralın tutmadığını görürsünüz. Her şey uyunca indirin."],
        ["ÖSYM sınırını siz girersiniz", "Kılavuz piksel ya da KB sınırı vermez. Yükleme ekranında yazan değeri girin."],
        ["Güncel şart esastır", "Kurallar değişir. Başvuru ekranını ve resmî sayfayı esas alın. Fotoğraf cihazınızdan çıkmaz."],
      ],
    },
  },
];
