// Foto araç rehberleri — bölüm 1 (toplu boyutlandırma, kırpma, döndürme, düzenleme, yazı, çerçeve, filigran, telif, kupa, magnet).
// Yalnız aracın gerçek özelliklerine dayanır; platform/kurum ölçüleri için rakam iddiası yoktur.
export const FOTO_ARAC_1 = [
  // ── Toplu boyutlandırma ──────────────────────────────────────────────
  {
    slug: "toplu-resim-boyutlandirma-kucultme-nasil-yapilir",
    enSlug: "how-to-resize-many-images-at-once",
    tool: "toplu-resim-boyutlandirma",
    accent: "emerald",
    min: 4,
    tags: [["Toplu Resim", "Boyutlandırma", "Fotoğraf"], ["Batch", "Resize", "Photos"]],
    tr: {
      title: "Toplu Resim Boyutlandırma: Tek Seferde Küçültme",
      description: "Çok sayıda resmi tek tek açmadan boyutlandırın, JPG/PNG/WebP'ye çevirin, filigran ekleyin. Hangi ayar ne işe yarar, ZIP nasıl iner, neye dikkat edilir.",
      excerpt: "Düğün, ürün kataloğu ya da tatil klasörü: yüz fotoğrafı tek tek küçültmek saatler alır. Tek seferlik ayarla hepsini nasıl işleteceğinizi anlatıyoruz.",
      lead: "Bir klasör dolusu fotoğrafı e-postaya, siteye ya da bir forma sığdırmanız gerekiyor ve her birini ayrı ayrı açmak istemiyorsunuz. Toplu işlemde ayarı bir kez seçersiniz; araç aynı ayarı bütün fotoğraflara uygular ve sonucu tek ZIP olarak verir.",
      pre: [
        ["Hangi ayar ne yapar?", [
          "En uzun kenar: fotoğrafın uzun tarafını verdiğiniz piksel değerine indirir; oran bozulmaz, dikey ve yatay fotoğraflar aynı kurala uyar.",
          "Tür: JPG, PNG ya da WebP seçersiniz. Fotoğraflar için JPG yeter; yazı ve logo içeren görsellerde PNG daha net kalır.",
          "Kalite: düşürdükçe dosya küçülür. Önce orta bir değerle deneyin, ekranda gözle fark edemiyorsanız aşağı çekin.",
          "Dosya adı eki: «-kucuk» gibi bir ek yazarsanız özgün adlar karışmaz.",
          "Filigran: isterseniz hepsine aynı yazı filigranını ekleyebilirsiniz.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafları ekleyin", "Klasördeki bütün fotoğrafları birlikte kutuya sürükleyin."],
        ["Ayarlayın", "En uzun kenarı, türü ve kaliteyi seçin; istiyorsanız filigran yazın."],
        ["Hepsini işleyin", "«Hepsini işle (ZIP)» düğmesine basın; Pro ile sonuç tek ZIP olarak iner."],
      ],
      cta: ["Toplu Resim Boyutlandırma", "Birçok resmi tek seferde boyutlandırır, çevirir, filigranlar. İşlem cihazınızda yapılır."],
      post: [
        ["Ücretsiz mi, Pro mu?", "Tek fotoğrafı işlemek ücretsizdir. Birden çok fotoğrafı tek seferde işlemek Pro'ya aittir; araç bunu işlemden önce söyler. Pro'da fotoğraflar sırayla işlenir ve sınır cihazınızın belleğidir."],
        ["Yüzlerce fotoğrafta takılırsanız", "Telefon ve eski bilgisayarlarda bellek önce dolar. Klasörü 50–100'lük gruplara bölüp ayrı ayrı işlemek hem daha güvenli hem daha hızlıdır."],
      ],
      tip: "Önce iki ya da üç fotoğrafla deneyin, sonucu açıp gözle bakın; ayardan memnunsanız bütün klasöre uygulayın.",
      faq: [
        ["Toplu resim boyutlandırma nasıl yapılır?", "Fotoğrafları araca birlikte ekleyin, en uzun kenarı ve kaliteyi seçin, «Hepsini işle»ye basın. Sonuç ZIP olarak iner."],
        ["Fotoğrafların oranı bozulur mu?", "Hayır. Seçtiğiniz en uzun kenara göre oran korunarak küçültülür."],
        ["Fotoğraflarım sunucuya yüklenir mi?", "Hayır. İşlem tarayıcınızda, cihazınızda yapılır."],
        ["Dosya adları değişir mi?", "Özgün ad korunur; isterseniz sonuna «-kucuk» gibi bir ek yazabilirsiniz."],
      ],
    },
    en: {
      title: "Resize a Whole Folder of Photos at Once",
      description: "Shrink and convert a stack of pictures in one pass. What each setting changes, how the ZIP arrives, and how to avoid running out of memory on a phone.",
      excerpt: "Hundreds of pictures, one set of rules. Choose the longest side, the type and the quality once and let the tool repeat it for every file.",
      lead: "If you have ever opened pictures one by one just to make them fit an upload limit, you know the pain. A batch run flips that: you decide the rules once, the tool applies them to every file and hands you back a single ZIP.",
      pre: [
        ["Five choices, and what each one does", [
          "Longest side: the long edge is reduced to the pixel value you type; the proportions stay as they are, so portrait and landscape shots follow the same rule.",
          "Type: JPG, PNG or WebP. JPG suits photographs; PNG keeps text and logos crisp.",
          "Quality: lower means a smaller file. Start in the middle and only go lower if you cannot see a difference on screen.",
          "File-name suffix: add something like «-small» so the originals are never confused with the copies.",
          "Watermark: optionally stamp the same text on every picture.",
        ]],
        ["Test on two files first", "Run two or three pictures, open the results and look at them at full size. It takes a minute and saves you from redoing a whole folder."],
      ],
      stepsTitle: "How to run it",
      steps: [
        ["Add your photos", "Drag the whole set into the box."],
        ["Set options", "Choose the longest side, type and quality; add a watermark if you like."],
        ["Process all", "Press «Process all (ZIP)»; with Pro the result downloads as one ZIP."],
      ],
      cta: ["Batch Resize Images", "Resizes, converts and watermarks many pictures in one go, on your own device."],
      post: [
        ["What is free and what is Pro", "A single photo is free. Processing many photos in one go is a Pro feature, and the tool tells you before it starts. With Pro the files are processed one after another, so the limit is your device's memory rather than a fixed count."],
        ["When a phone struggles", "Memory fills up first on phones and older laptops. Splitting a big folder into groups of fifty or so keeps things steady."],
      ],
      tip: "Keep the originals untouched. The suffix option exists so the resized copies sit beside them without overwriting anything.",
      faq: [
        ["How do I resize many images at once?", "Add them together, choose the longest side and quality, and run the batch. The result comes as a ZIP."],
        ["Will the proportions change?", "No. Images are scaled by the longest side you set, so the shape is preserved."],
        ["Are my photos uploaded?", "No. The work happens in your browser on your device."],
        ["Do the file names change?", "Original names are kept; you can add a suffix such as «-small»."],
      ],
    },
    car: {
      hook: "Yüz fotoğrafı tek seferde küçültün",
      slides: [
        ["Ayarı bir kez seçin", "En uzun kenarı, türü ve kaliteyi seçersiniz. Aynı kural bütün fotoğraflara uygulanır."],
        ["Oran bozulmaz", "Dikey ve yatay fotoğraflar aynı kurala uyar. Uzun kenar küçülür, şekil aynı kalır."],
        ["İsimleri karıştırmayın", "Dosya adına «-kucuk» gibi bir ek yazın. Özgün dosyalarınız ezilmez."],
        ["Önce iki fotoğrafla deneyin", "Sonucu açıp gözle bakın. Memnunsanız bütün klasöre uygulayın."],
        ["Tek seferde çoğu Pro", "Tek fotoğraf ücretsiz. Çok dosya tek ZIP olarak iner, işlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Kırpma ───────────────────────────────────────────────────────────
  {
    slug: "fotograf-kirpma-hazir-oranlar-kare-4-5-9-16",
    enSlug: "crop-a-photo-to-the-right-aspect-ratio",
    tool: "fotograf-kirpma",
    accent: "cyan",
    min: 3,
    tags: [["Fotoğraf Kırpma", "Oran", "Sosyal Medya"], ["Crop", "Aspect Ratio", "Photos"]],
    tr: {
      title: "Fotoğraf Kırpma: Kare, 4:5, 9:16 ve 16:9 Oranları",
      description: "Fotoğrafı belirli bir orana kırpmanın en kolay yolu: hazır oranı seç, çerçeveyi sürükle. Kırpınca kalite düşer mi, hangi oran nerede kullanılır?",
      excerpt: "Fotoğraf hikâyeye, gönderiye ya da bir forma sığmıyor. Doğru oranı seçip çerçeveyi sürüklemek yeterli; kalite de kaybolmaz.",
      lead: "Kırpmak, fotoğrafın istemediğiniz kısmını atıp yalnızca seçtiğiniz alanı almaktır. Çoğu zaman asıl derdiniz belirli bir oran tutturmaktır: kare, dikey ya da geniş. Hazır oran düğmeleri bu işi tahmin etmeden yapar.",
      pre: [
        ["Hangi oran ne için?", [
          "1:1 (kare): profil görseli ve klasik kare gönderi.",
          "4:5: Instagram'da dikey ve daha çok yer kaplayan gönderi.",
          "9:16: hikâye ve kısa video kapağı gibi tam dikey görünümler.",
          "16:9: geniş ekran, sunum görseli, video küçük resmi.",
        ]],
        ["Kırpınca kalite düşer mi?", "Hayır. Kırpma yalnızca seçilen alanı alır; piksel kalitesi aynı kalır. Kalite kaybı ancak kırpılan alan çok küçükse hissedilir, çünkü geriye az piksel kalır."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Kırpmak istediğiniz fotoğrafı kutuya bırakın."],
        ["Çerçeveyi ayarlayın", "Bir oran seçin, çerçeveyi sürükleyin, köşelerinden büyütün. Çıkacak ölçü anında görünür."],
        ["Kırp'a basın", "«Kırp» düğmesine basın ve sonucu yeşil ekrandan indirin."],
      ],
      cta: ["Fotoğraf Kırpma", "Hazır oranlarla kırpar; işlem cihazınızda yapılır, ücretsizdir."],
      post: [
        ["Kadraj için üç küçük kural", [
          "Yüzü ya da asıl konuyu çerçevenin tam ortasına değil, biraz üst tarafa yerleştirin.",
          "Kenarlarda kesilen kol, ayak gibi uzuvlardan kaçının; kırpma çizgisini eklemlerin üstünden geçirmeyin.",
          "Gönderiyi birden çok yerde kullanacaksanız önce en dar orana kırpın, genişleri sonra yapın.",
        ]],
      ],
      tip: "Tek fotoğrafı farklı oranlarda kullanacaksanız her seferinde özgün dosyadan başlayın; kırpılmış kopyayı yeniden kırpmak çözünürlüğü gereksiz yere düşürür.",
      faq: [
        ["Fotoğrafı belirli bir oranda nasıl kırparım?", "Oran düğmelerinden birini seçin; çerçeve o orana oturur. Sürükleyerek konumlandırın, köşeden büyütün."],
        ["Kırpınca kalite düşer mi?", "Hayır. Seçilen alan olduğu gibi alınır; piksel kalitesi aynı kalır."],
        ["Fotoğrafım sunucuya gider mi?", "Hayır. Kırpma tarayıcınızda yapılır."],
      ],
    },
    en: {
      title: "Cropping to the Right Ratio: Pick the Shape First",
      description: "A practical look at square, 4:5, 9:16 and 16:9 crops: what each is used for, how to frame a face, and why cropping itself does not hurt quality.",
      excerpt: "Most cropping problems are really ratio problems. Choose the shape you need before you move the frame, and the rest gets easy.",
      lead: "People rarely crop because they want a smaller picture; they crop because a place expects a particular shape. So start with the shape. Once the ratio is fixed, placing the frame is just a matter of dragging.",
      pre: [
        ["The shapes you will meet most", [
          "1:1 square for profile pictures and classic square posts.",
          "4:5 tall frame that takes more room in a feed.",
          "9:16 full-height frame for stories and short-video covers.",
          "16:9 wide frame for slides and video thumbnails.",
        ]],
        ["Does cropping lower quality?", "Cropping itself does not touch the pixels it keeps. What you can notice is that a very small crop leaves few pixels, so it looks soft if shown large."],
      ],
      stepsTitle: "Doing it in three moves",
      steps: [
        ["Add the photo", "Drop in the picture you want to crop."],
        ["Adjust the frame", "Pick a ratio, drag the frame and pull a corner to resize. The output size shows at once."],
        ["Press Crop", "Press «Crop» and download the result from the green screen."],
      ],
      cta: ["Crop Image Online", "Crops with ready-made ratios, free, on your own device."],
      post: [
        ["Framing habits that help", [
          "Keep the subject slightly above the exact centre.",
          "Avoid slicing through hands, feet or other joints at the edge.",
          "If one picture will serve several places, make the narrowest crop first and the wider ones afterwards.",
        ]],
      ],
      tip: "Always crop again from the original file, not from a copy you already cropped; each pass throws pixels away.",
      faq: [
        ["How do I crop to a specific ratio?", "Press one of the ratio buttons and the frame snaps to it; drag to position and pull a corner to resize."],
        ["Does cropping reduce quality?", "No. The chosen area is taken as it is."],
        ["Is the photo uploaded?", "No. Cropping runs in your browser."],
      ],
    },
    car: {
      hook: "Fotoğraf neden sığmıyor? Oranı seçin",
      slides: [
        ["Önce oranı seçin", "Kare, 4:5, 9:16 ya da 16:9. Çerçeve seçtiğiniz orana kendiliğinden oturur."],
        ["Kare ne zaman?", "Profil görseli ve klasik kare gönderi için. 4:5 ise dikeyde daha çok yer kaplar."],
        ["9:16 hikâye için", "Tam dikey görünümlerde kullanılır. Geniş ekran işleri için 16:9 seçin."],
        ["Kalite düşmez", "Kırpma, seçtiğiniz alanı olduğu gibi alır. Çok küçük alan alırsanız net görünmeyebilir."],
        ["Hep aslından başlayın", "Kırpılmış kopyayı yeniden kırpmak gereksiz piksel kaybettirir."],
      ],
    },
  },
  // ── Döndürme ─────────────────────────────────────────────────────────
  {
    slug: "yan-yatan-fotograf-nasil-duzeltilir-dondurme-aynalama",
    enSlug: "fix-a-sideways-photo-rotate-or-mirror",
    tool: "fotograf-dondurme",
    accent: "violet",
    min: 3,
    tags: [["Fotoğraf Döndürme", "Aynalama", "Düzeltme"], ["Rotate", "Mirror", "Photos"]],
    tr: {
      title: "Yan Yatan Fotoğraf Nasıl Düzeltilir? Döndürme ve Aynalama",
      description: "Yan çıkan ya da baş aşağı kalan fotoğrafı 90 derece döndürün, ayna gibi çevirin. Ön kamera ters görüntüsü neden olur, kalite düşer mi?",
      excerpt: "Bir yerde dik görünen fotoğraf başka yerde yan yatıyor. Bunun nedenini ve iki dakikada nasıl düzeltileceğini anlatıyoruz.",
      lead: "Telefonunuzda dik duran bir fotoğraf bilgisayarda ya da bir forma yüklediğinizde yan yatabilir. Çözüm basit: fotoğrafı doğru yöne çevirip yeni haliyle kaydetmek. Aynı araç, ön kamerayla çekilmiş ters yazıları da düzeltir.",
      pre: [
        ["Neden yan yatıyor?", "Telefon fotoğrafın hangi yönde çekildiğini dosyanın içine not olarak yazar. Bazı programlar bu notu okur, bazıları okumaz; aynı dosya birinde dik, ötekinde yan görünür. Fotoğrafı gerçekten döndürüp kaydedince her yerde aynı görünür."],
        ["Döndürme mi, aynalama mı?", [
          "Döndürme: fotoğrafı sağa ya da sola 90° çevirir; yan yatan fotoğraf için.",
          "Sağ-sol çevirme (aynalama): görüntüyü ayna gibi ters çevirir; ön kamera çekimindeki ters yazıyı düzeltmek için.",
          "Baş aşağı çevirme: tavandan ya da ters tutulmuş telefonla çekilen kareler için.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Düzeltmek istediğiniz fotoğrafı bırakın."],
        ["Döndürün ya da çevirin", "«Sağa 90°» ya da «Sola 90°» düğmesine basın; önizleme hemen değişir."],
        ["Uygulayın", "Sonucu yeşil ekrandan indirin."],
      ],
      cta: ["Fotoğraf Döndürme", "90° döndürür, aynalar, baş aşağı çevirir. İşlem cihazınızda yapılır."],
      post: [
        ["Kayıtta ne olur?", "Döndürme işlemi sonrasında dosya yeni yönüyle kaydedilir. Çok kare varsa her birini ayrı ayrı döndürmeniz gerekir; yön hatası tek bir fotoğrafta olduğundan bu genellikle sorun olmaz."],
      ],
      tip: "Aynalamayı yalnızca yazı ters çıktığında kullanın. Kişi fotoğraflarında aynalanmış görüntü, bakanın alıştığından farklı görünür.",
      faq: [
        ["Yan yatmış fotoğraf nasıl düzeltilir?", "Fotoğrafı ekleyin, «Sağa 90°» ya da «Sola 90°» düğmesine basın ve uygulayın."],
        ["Aynalama ne işe yarar?", "Ön kamerayla çekilen ve yazısı ters çıkan fotoğrafları sağ-sol çevirerek düzeltir."],
        ["Döndürünce kalite düşer mi?", "90°'lik döndürmede pikseller yer değiştirir; gözle fark edilir bir ayrıntı kaybı olmaz."],
      ],
    },
    en: {
      title: "Why Your Photo Is Sideways, and How to Fix It",
      description: "A photo upright on your phone but sideways on a website? Learn the cause, then rotate, mirror or flip it so it looks right everywhere.",
      excerpt: "The sideways surprise is a labelling quirk, not a damaged file. Rotate it once, save it, and it stops happening.",
      lead: "You upload a picture and it lands on its side even though it looked fine on your phone. Nothing is wrong with the file. The fix is to turn the picture the way you want and save it in that orientation.",
      pre: [
        ["The cause in one paragraph", "A phone records which way it was held as a note inside the file. Some programs follow that note and others ignore it, so the same file looks upright in one place and sideways in another. Rotating and saving removes the guesswork."],
        ["Three different moves", [
          "Rotate left or right by 90° for pictures lying on their side.",
          "Mirror (flip left to right) to correct front-camera shots where text reads backwards.",
          "Flip upside down for shots taken with the phone held the wrong way up.",
        ]],
      ],
      stepsTitle: "The fix",
      steps: [
        ["Add the photo", "Drop the picture you want to fix."],
        ["Rotate or flip", "Press «Right 90°» or «Left 90°»; the preview changes immediately."],
        ["Apply", "Download the result from the green screen."],
      ],
      cta: ["Rotate & Flip Image Online", "Rotates by 90°, mirrors and flips, all on your device."],
      post: [
        ["After you save", "The new file is stored in its new orientation, so it looks the same in every viewer. For many pictures, repeat the step for each one."],
      ],
      tip: "Mirror only when text comes out reversed. A mirrored face looks slightly off to people who know it well.",
      faq: [
        ["How do I fix a sideways photo?", "Add the photo, press «Right 90°» or «Left 90°» and apply."],
        ["What is mirroring for?", "It flips the picture left to right, which corrects reversed text from front cameras."],
        ["Does rotating reduce quality?", "A 90° turn only rearranges pixels, so you will not see a loss of detail."],
      ],
    },
    car: {
      hook: "Telefonda dik, sitede yan: neden?",
      slides: [
        ["Dosyada yön notu var", "Telefon, fotoğrafın nasıl tutulduğunu dosyaya yazar. Her program bu notu okumaz."],
        ["Gerçekten döndürün", "Fotoğrafı doğru yöne çevirip kaydedince her yerde aynı görünür."],
        ["90° sağa ya da sola", "Yan yatan fotoğraf için bu iki düğme yeter. Önizleme hemen değişir."],
        ["Yazı ters mi çıktı?", "Ön kamerada yazı tersine görünür. Sağ-sol çevirme bunu düzeltir."],
        ["Gözle fark edilir kayıp yok", "90 derecelik döndürmede pikseller yer değiştirir. İşlem cihazınızda yapılır."],
      ],
    },
  },
  // ── Düzenleme ────────────────────────────────────────────────────────
  {
    slug: "karanlik-fotograf-aydinlatma-parlaklik-kontrast-ayari",
    enSlug: "brighten-a-dark-photo-online",
    tool: "online-fotograf-duzenleme",
    accent: "amber",
    min: 4,
    tags: [["Fotoğraf Düzenleme", "Parlaklık", "Kontrast"], ["Photo Editing", "Brightness", "Contrast"]],
    tr: {
      title: "Karanlık Fotoğrafı Aydınlatma: Parlaklık ve Kontrast Ayarı",
      description: "Soluk ya da karanlık çıkan fotoğrafı programsız düzeltin: parlaklık, kontrast, renk canlılığı ve sıcaklık çubuklarının sırası ve doğru kullanımı.",
      excerpt: "Fotoğrafı düzeltmek için uzman olmak gerekmez. Çubukları hangi sırayla oynatacağınızı bilmek yeter.",
      lead: "Akşam çekilen, perdeden gelen ışıkla gölgelenen ya da soluk kalan bir fotoğrafı atmak zorunda değilsiniz. Birkaç çubuğu doğru sırayla oynatmak çoğu zaman yeter. Ağır bir program kurmadan tarayıcıda yapılır.",
      pre: [
        ["Çubukları hangi sırayla oynatmalı?", [
          "Önce Parlaklık: fotoğrafın genel aydınlığını belirler. Yüzün ya da asıl konunun iyi görüldüğü yere kadar çekin.",
          "Sonra Kontrast: parlaklığı artırınca fotoğraf soluklaşabilir; kontrastı biraz yükseltmek yeniden canlandırır.",
          "Renk canlılığı: renkleri ne çok soldurun ne de patlatın; küçük adımlarla ilerleyin.",
          "Sıcaklık: iç mekân sarılığını ya da soğuk mavi tonu dengelemek için.",
          "Keskinlik: en son ve hafifçe kullanın; fazlası gren ve kenar halesi yapar.",
        ]],
        ["Hazır görünümler", "«Hazır görünüm» bölümünde siyah-beyaz, sepya ve nostaljik gibi seçenekler vardır. Çubuklarla uğraşmak istemiyorsanız birini seçip kaydetmek yeterlidir."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Düzenlemek istediğiniz fotoğrafı bırakın."],
        ["Çubukları oynatın", "Parlaklık, kontrast, renk gibi çubukları ya da bir hazır görünümü seçin; önizleme anında değişir."],
        ["Uygulayın ve kaydedin", "Sonucu yeşil ekrandan indirin."],
      ],
      cta: ["Online Fotoğraf Düzenleme", "Parlaklık, kontrast, renk ve hazır filtreler; işlem cihazınızda yapılır."],
      post: [
        ["Neyi düzeltemezsiniz?", "Karanlıkta tamamen siyaha gömülmüş bölgelerde ayrıntı yoktur; parlaklık artırınca yalnızca gri bir sis görürsünüz. Bu araç eksik ayrıntıyı üretmez; var olanı görünür hale getirir."],
      ],
      tip: "Düzenlemeyi ekranınızın parlaklığı ortadayken yapın. Çok parlak ekranda aydınlattığınız fotoğraf, başkasının telefonunda karanlık görünebilir.",
      faq: [
        ["Karanlık fotoğrafı nasıl aydınlatırım?", "«Parlaklık» çubuğunu sağa çekin; gerekirse «Kontrast»ı biraz artırın. Önizlemede sonucu anında görürsünüz."],
        ["Fotoğrafı siyah-beyaz nasıl yaparım?", "«Hazır görünüm» bölümünden «Siyah-beyaz»ı seçin ve kaydedin."],
        ["Fotoğrafım sunucuya yüklenir mi?", "Hayır. Düzenleme tarayıcınızda yapılır."],
      ],
    },
    en: {
      title: "A Dull or Dark Photo, Rescued in Order: Which Slider First",
      description: "Brightness, contrast, saturation, warmth and sharpness: the order that avoids washed-out results, plus what no slider can recover.",
      excerpt: "The trick to quick photo fixes is sequence. Light first, punch second, colour third, sharpness last and gently.",
      lead: "A photo taken in the evening, or backlit by a window, is often fixable in under a minute. Slider order matters more than slider skill: adjust in the wrong order and you chase your own tail.",
      pre: [
        ["The order that works", [
          "Brightness first: it sets the overall light. Raise it until the main subject is clearly visible.",
          "Contrast second: brightening tends to flatten a picture, and a little contrast brings the depth back.",
          "Saturation third: small steps; too much looks artificial and too little looks tired.",
          "Warmth to balance yellow indoor light or a cold blue cast.",
          "Sharpness last, and lightly. Too much adds grain and halos around edges.",
        ]],
        ["Or just pick a look", "The «Look» section has ready options such as black & white, sepia and vintage. Choose one and save if you would rather not touch sliders."],
      ],
      stepsTitle: "Steps",
      steps: [
        ["Add the photo", "Drop the picture you want to edit."],
        ["Move the sliders", "Use brightness, colour and the rest, or pick a ready look."],
        ["Apply and save", "Download the result from the green screen."],
      ],
      cta: ["Photo Editor Online", "Brightness, contrast, colour and quick filters, on your own device."],
      post: [
        ["What no slider can do", "Areas that are pure black contain no detail to bring back; lifting them only gives a grey haze. The editor reveals what is in the picture, it does not invent anything."],
      ],
      tip: "Edit with your screen brightness at a medium level. A picture you brighten on a very bright screen can look dark on someone else's phone.",
      faq: [
        ["How do I brighten a dark photo?", "Drag «Brightness» to the right and raise «Contrast» a little if needed; the preview updates at once."],
        ["How do I make a photo black & white?", "Pick «Black & white» in the «Look» section and save."],
        ["Is my photo uploaded?", "No. Editing happens in your browser."],
      ],
    },
    car: {
      hook: "Karanlık fotoğrafı atmayın, kurtarın",
      slides: [
        ["Önce parlaklık", "Asıl konunun net görüldüğü yere kadar çekin. Diğer çubuklar sonra gelir."],
        ["Sonra kontrast", "Parlaklık artınca fotoğraf soluklaşır. Biraz kontrast canlılığı geri getirir."],
        ["Renk küçük adımla", "Canlılığı ve sıcaklığı azar azar değiştirin. Fazlası yapay görünür."],
        ["Keskinlik en sona", "Hafif kullanın. Fazlası tanecik ve kenar halesi yapar."],
        ["Siyah kalan yer kurtulmaz", "Tamamen siyah bölgede ayrıntı yoktur. Düzenleme olanı gösterir, yenisini üretmez."],
      ],
    },
  },
  // ── Yazı ekleme ──────────────────────────────────────────────────────
  {
    slug: "resme-yazi-ekleme-meme-afis-baslik-emoji",
    enSlug: "add-text-to-a-photo-captions-and-memes",
    tool: "resme-yazi-ekleme",
    accent: "fuchsia",
    min: 3,
    tags: [["Resme Yazı Ekleme", "Meme", "Başlık"], ["Text on Photo", "Captions", "Memes"]],
    tr: {
      title: "Resme Yazı Ekleme: Başlık, Söz, Meme ve Emoji Nasıl Yazılır",
      description: "Fotoğrafın üzerine okunaklı yazı yazmanın püf noktaları: yazıyı sürükleyerek yerleştirme, kenar çizgisi, arka kutu, renk ve boyut seçimi.",
      excerpt: "Yazı fotoğrafın üzerinde kayboluyorsa sorun renk değil kontrasttır. Kenar çizgisi ve arka kutu bunu çözer.",
      lead: "Fotoğrafa başlık, söz ya da emoji eklemek kolay; asıl iş yazının okunur kalmasıdır. Açık renkli bir fotoğrafa beyaz yazı yazarsanız kaybolur. Kenar çizgisi ve arka kutu seçenekleri tam bunun için vardır.",
      pre: [
        ["Yazı okunmuyorsa", [
          "Kenar çizgisi: harflerin etrafına ince bir çerçeve çizer; her zeminde okunur.",
          "Arka kutu: yazının arkasına yarı saydam bir şerit koyar. Karışık fotoğraflarda en güvenli seçenektir.",
          "Boyut: telefondan bakıldığında küçük kalan yazı okunmaz. Önizlemeyi küçültüp deneyin.",
          "Renk: fotoğrafın baskın renginin zıttını seçin; açık fotoğrafta koyu, koyuda açık.",
        ]],
        ["Çok satır ve emoji", "Kutuya Enter ile yeni satır ekleyebilir, emoji de yazabilirsiniz. Meme için üstte ve altta ayrı iki yazı kullanıp ortadaki yüzü açık bırakmak yaygın düzendir."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Yazı eklemek istediğiniz fotoğrafı bırakın."],
        ["Yazıyı yazın ve yerleştirin", "Metni yazın, önizlemede sürükleyerek istediğiniz yere koyun."],
        ["Kaydedin", "«Yazıyı ekle ve kaydet» düğmesine basın; sonucu yeşil ekrandan indirin."],
      ],
      cta: ["Resme Yazı Ekleme", "Yazı ve emoji ekler; yazıyı sürükleyerek yerleştirirsiniz. İşlem cihazınızda yapılır."],
      post: [
        ["Paylaşmadan önce", "Yazıyı yerleştirdikten sonra önizlemeyi telefon boyutuna indirip bir kez daha bakın. Kenarlara çok yakın duran yazı bazı uygulamalarda kırpılabilir."],
      ],
      tip: "Önce yazıyı yazın, sonra rengi seçin. Zemini görmeden renk seçmek en sık yapılan hatadır.",
      faq: [
        ["Yazıyı istediğim yere nasıl koyarım?", "Önizlemedeki fotoğrafın üzerine dokunup sürükleyin; yazı bıraktığınız yere yerleşir."],
        ["Birden çok satır yazabilir miyim?", "Evet. Kutuya Enter ile yeni satır ekleyebilirsiniz."],
        ["Yazı fotoğrafta okunmuyor, ne yapmalıyım?", "Kenar çizgisi ya da arka kutu ekleyin; yazının rengini zeminin zıttı yapın."],
      ],
    },
    en: {
      title: "Readable Text on a Photo: Outline, Backing Box and Placement",
      description: "How to caption a photo so the words stay legible on any background, with notes on size, colour, outline, backing box and multi-line memes.",
      excerpt: "Placing the words is the easy part. Keeping them readable over a busy picture is where the work is.",
      lead: "Adding a caption, quote or emoji takes seconds. Making sure people can read it on a bright or cluttered background takes a little more thought, and two options do most of the heavy lifting: an outline and a backing box.",
      pre: [
        ["When text blends into the picture", [
          "Outline: a thin edge around each letter, readable on practically any background.",
          "Backing box: a semi-transparent band behind the words, the safest choice over busy scenes.",
          "Size: shrink the preview to phone size and see whether you can still read it.",
          "Colour: pick the opposite of the picture's main tone, dark on light, light on dark.",
        ]],
        ["Memes and multiple lines", "Press Enter in the box to start a new line, and emoji can be typed straight in. The classic meme layout puts one line on top, one on the bottom and leaves the middle clear."],
      ],
      stepsTitle: "Adding the words",
      steps: [
        ["Add the photo", "Drop the photo you want to write on."],
        ["Type and place the text", "Write your text and drag it into place on the preview."],
        ["Save", "Press «Add text and save» and download the result from the green screen."],
      ],
      cta: ["Add Text to Photo", "Adds text and emoji that you drag into place, on your own device."],
      post: [
        ["Before you post", "Once placed, look at a phone-sized preview once more. Words sitting very close to the edge can be cropped by some apps."],
      ],
      tip: "Type first, choose the colour second. Picking a colour without seeing the background is the most common mistake.",
      faq: [
        ["How do I place the text where I want?", "Tap and drag over the preview; the text lands where you release."],
        ["Can I write several lines?", "Yes. Press Enter in the box to start a new line."],
        ["The text is hard to read. What now?", "Turn on the outline or the backing box and pick a colour that contrasts with the background."],
      ],
    },
    car: {
      hook: "Yazı fotoğrafta kayboluyor mu?",
      slides: [
        ["Sorun renk değil kontrast", "Açık fotoğrafta beyaz yazı kaybolur. Zıt renk seçmek ilk adımdır."],
        ["Kenar çizgisi ekleyin", "Harflerin etrafına ince bir çerçeve çizer. Hemen her zeminde okunur."],
        ["Arka kutu en güvenlisi", "Yazının arkasına yarı saydam şerit koyar. Karışık fotoğraflarda işe yarar."],
        ["Telefon boyutunda bakın", "Önizlemeyi küçültüp okuyabiliyor musunuz kontrol edin. Küçük yazı kaybolur."],
        ["Çok satır, emoji serbest", "Enter ile yeni satır ekleyin. Yazıyı sürükleyerek istediğiniz yere koyun."],
      ],
    },
  },
  // ── Çerçeve ──────────────────────────────────────────────────────────
  {
    slug: "resme-cerceve-ekleme-polaroid-yuvarlak-kose-golge",
    enSlug: "add-a-polaroid-frame-or-rounded-corners",
    tool: "resme-cerceve-ekleme",
    accent: "emerald",
    min: 3,
    tags: [["Çerçeve", "Polaroid", "Kenarlık"], ["Frame", "Polaroid", "Border"]],
    tr: {
      title: "Resme Çerçeve Ekleme: Polaroid, Yuvarlak Köşe, Gölge",
      description: "Fotoğrafa düz kenarlık, polaroid, çift çizgi, yuvarlak köşe ya da gölgeli çerçeve eklemek: hangisi ne zaman uygun, yuvarlak köşede neden PNG çıkar?",
      excerpt: "Kenarlık, fotoğrafı beyaz bir sayfada ya da koyu bir zeminde ayırır. Beş çerçeve türünün ne zaman işe yaradığını anlatıyoruz.",
      lead: "Çerçeve, fotoğrafı arka planından ayırır ve ona bitmiş bir görünüm verir. Beyaz sayfalarda ya da sosyal medyada çerçevesiz fotoğraf kenarlarından silinir. Aşağıda beş çerçeve türünü ve hangisini ne zaman seçeceğinizi bulacaksınız.",
      pre: [
        ["Çerçeve türleri", [
          "Düz kenarlık: her fotoğrafa uyan sade çözüm; kalınlığı ve rengi seçersiniz.",
          "Polaroid: alt kenarı daha kalın beyaz çerçeve; eski anlık fotoğraf görünümü verir.",
          "Çift çizgili: klasik, albüm sayfası havası.",
          "Yuvarlak köşe: köşeleri yumuşatır; köşeler şeffaf olacağı için çıktı PNG olarak kaydedilir.",
          "Gölgeli: fotoğrafı sayfadan hafifçe kaldırır; beyaz zeminlerde etkilidir.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafı ekleyin", "Çerçeve eklemek istediğiniz fotoğrafı bırakın."],
        ["Tür ve renk seçin", "Çerçeve türünü, kalınlığı ve rengi ayarlayın."],
        ["Çerçeveyi ekleyin", "«Çerçeveyi ekle» düğmesine basın; sonucu yeşil ekrandan indirin."],
      ],
      cta: ["Resme Çerçeve Ekleme", "Düz, polaroid, çift çizgili, yuvarlak köşeli ve gölgeli çerçeve. İşlem cihazınızda yapılır."],
      post: [
        ["Yuvarlak köşede neden PNG?", "JPG şeffaflığı desteklemez. Köşeler yuvarlanınca dışarıda kalan alan boş olmalıdır; bunu yalnızca PNG taşıyabilir. Beyaz zemine koyacaksanız fark görmezsiniz, koyu zemine koyarsanız köşelerin temiz olduğunu görürsünüz."],
        ["Renk seçimi", "Kenarlık rengini fotoğrafın içindeki bir renkten seçmek uyumlu görünür. Emin değilseniz beyaz ya da siyah her zaman güvenlidir."],
      ],
      tip: "Çerçeveyi fotoğraf küçültüldükten sonra ekleyin; çerçeve kalınlığı küçültme sırasında da küçülürse beklenenden ince kalır.",
      faq: [
        ["Yuvarlak köşeli fotoğraf nasıl yapılır?", "«Yuvarlak köşe» türünü seçin. Köşeler şeffaf olacağı için çıktı PNG olarak kaydedilir."],
        ["Polaroid etkisi nedir?", "Alt kenarı daha kalın beyaz çerçeve; eski anlık fotoğraf görünümü verir."],
        ["Fotoğrafım sunucuya yüklenir mi?", "Hayır. Çerçeve tarayıcınızda eklenir."],
      ],
    },
    en: {
      title: "Choosing a Photo Frame: Polaroid, Rounded, Shadow",
      description: "Five frame styles compared by the job they do, plus why a rounded-corner picture has to be saved as PNG and how to choose a border colour.",
      excerpt: "A frame decides whether a picture sits comfortably on a page or fades into it. Here is how to choose among five styles.",
      lead: "A border is a small thing with a big effect: it separates a picture from its surroundings and makes it look finished. The styles below are not interchangeable, so it helps to know what each one is good at before you start.",
      pre: [
        ["Which frame for which job", [
          "Plain border: the neutral choice that suits nearly everything; set thickness and colour.",
          "Polaroid: a white frame thicker at the bottom, like an instant photo.",
          "Double line: a classic album-page feel.",
          "Rounded corners: softens the shape; the corners become transparent, so the output is PNG.",
          "Shadow: lifts the picture slightly off a white page.",
        ]],
        ["Choosing the colour", "Taking a border colour from something inside the picture usually looks harmonious. When unsure, white or black rarely fails."],
      ],
      stepsTitle: "Three steps",
      steps: [
        ["Add the photo", "Drop the photo you want to frame."],
        ["Pick style and colour", "Set the frame style, thickness and colour."],
        ["Add the frame", "Press «Add frame» and download the result from the green screen."],
      ],
      cta: ["Add Border to Photo", "Plain, polaroid, double-line, rounded and shadow frames, on your own device."],
      post: [
        ["Why PNG for rounded corners", "JPG cannot store transparency. Rounded corners leave empty space outside the curve, and only PNG can carry that. On a white page you will not see the difference; on a dark one you will see clean corners."],
      ],
      tip: "Add the frame after you finish resizing. A border added first can end up thinner than you intended once the image is scaled down.",
      faq: [
        ["How do I make rounded corners?", "Choose the «Rounded» style. Corners become transparent, so the result is saved as PNG."],
        ["What is the polaroid effect?", "A white frame that is thicker at the bottom, like an old instant photo."],
        ["Is the photo uploaded?", "No. The frame is added in your browser."],
      ],
    },
    car: {
      hook: "Fotoğrafa çerçeve: hangisi ne zaman?",
      slides: [
        ["Düz kenarlık", "Her fotoğrafa uyan sade seçenek. Kalınlığı ve rengi siz seçersiniz."],
        ["Polaroid", "Alt kenarı kalın beyaz çerçeve. Eski anlık fotoğraf havası verir."],
        ["Çift çizgi ve gölge", "Çift çizgi albüm sayfası gibi durur. Gölge beyaz zeminde fotoğrafı kaldırır."],
        ["Yuvarlak köşe PNG çıkar", "Köşeler şeffaf olur. JPG şeffaflığı taşıyamadığı için PNG kaydedilir."],
        ["Renk önerisi", "Fotoğrafın içinden bir renk seçin. Emin değilseniz beyaz ya da siyah güvenlidir."],
      ],
    },
  },
  // ── Filigran ─────────────────────────────────────────────────────────
  {
    slug: "fotograflara-filigran-ekleme-telif-yazisi-tum-gorsele-yayma",
    enSlug: "watermark-your-photos-before-sharing",
    tool: "resme-filigran-ekleme",
    accent: "violet",
    min: 4,
    tags: [["Filigran", "Telif", "Fotoğraf Koruma"], ["Watermark", "Copyright", "Protect Photos"]],
    tr: {
      title: "Fotoğrafa Filigran Ekleme: Telif Yazısı Nasıl Konur?",
      description: "Fotoğraflara yazı filigranı eklemek: köşede mi, tüm görsele yayılmış mı? Eğim, saydamlık ve boyut ayarı, çok fotoğrafta toplu filigran ve sınırları.",
      excerpt: "Köşeye konan küçük yazı kolayca kırpılır. Filigranı görüntüyü bozmadan caydırıcı yapmanın yolunu anlatıyoruz.",
      lead: "Fotoğrafınızı izinsiz kullanılmasından korumanın kesin yolu yoktur; ama iyi yerleştirilmiş bir filigran kullanımı zorlaştırır ve kaynağı gösterir. Önemli olan filigranı görüntüyü bozmadan, kolay kırpılmayacak şekilde koymaktır.",
      pre: [
        ["Köşe mi, tüm görsel mi?", [
          "Köşe: fotoğrafı bozmaz ama bir kırpmayla kolayca kaybolur.",
          "Orta: daha caydırıcıdır, fotoğrafın izlenmesini biraz bozar.",
          "Tüm görsele tekrarla: yazı eğimli bir desen olarak her yere yayılır; kırpmayla atılamaz ve izinsiz kullanımı en çok zorlaştıran seçenektir.",
        ]],
        ["Ayarlar", "Eğim, saydamlık ve yazı boyutunu canlı önizlemede görerek ayarlayın. Saydamlık düşük olursa fotoğraf rahat izlenir; çok düşerse filigran işe yaramaz. Arada bir değer arayın."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafları ekleyin", "Bir ya da birden çok fotoğraf bırakın."],
        ["Yazıyı ayarlayın", "Filigran yazısını, yerini, eğimini ve saydamlığını seçin."],
        ["Filigranı ekleyin", "«Filigranı ekle» düğmesine basın; sonucu indirin, Pro ile çok dosya ZIP olur."],
      ],
      cta: ["Resme Filigran Ekleme", "Yazı filigranı; konum, eğim, saydamlık ve tekrarlı desen. İşlem cihazınızda yapılır."],
      post: [
        ["Dürüst sınır", "Hiçbir filigran kesin koruma değildir. Belirgin ve görselin üzerine yayılmış bir filigran izinsiz kullanımı zorlaştırır, ama kararlı biri yine de silmeye çalışabilir. Asıl yüksek çözünürlüklü dosyayı filigransız paylaşmayın."],
        ["Ücretsiz mi?", "Tek fotoğraf ücretsizdir; birden çok fotoğrafı tek seferde işlemek Pro'ya aittir."],
      ],
      tip: "Filigran yazısına yalnızca adınızı ya da site adınızı yazın. Uzun cümleler fotoğrafı kapatır ve dikkat dağıtır.",
      faq: [
        ["Filigran tüm fotoğrafa nasıl yayılır?", "«Tüm görsele tekrarla»yı seçin; yazı eğimli bir desen olarak görselin her yerine yayılır."],
        ["Filigran tamamen kaldırılamaz mı?", "Hiçbir filigran kesin koruma değildir; ama belirgin ve yayılmış filigran izinsiz kullanımı zorlaştırır."],
        ["Birden çok fotoğrafa aynı anda uygulanır mı?", "Evet, bu Pro'ya aittir; sonuç ZIP olarak iner."],
      ],
    },
    en: {
      title: "A Watermark That Does Its Job Without Ruining the Picture",
      description: "Corner stamp or tiled pattern? How placement, angle, opacity and size decide whether a watermark deters copying, and where its limits are.",
      excerpt: "A watermark in the corner is a polite suggestion. A tiled one is a deterrent. Here is how to pick and tune it.",
      lead: "Nothing makes a photo copy-proof, but a well-placed watermark makes taking it less tempting and tells everyone whose picture it is. The skill lies in making it visible enough to matter without wrecking the image.",
      pre: [
        ["Corner, centre or tiled", [
          "Corner: leaves the picture alone but disappears with a quick crop.",
          "Centre: harder to remove, a little more intrusive.",
          "Repeat across the image: the text is tiled at an angle over everything, so cropping does not get rid of it. This is the strongest option.",
        ]],
        ["Tuning angle, opacity and size", "Use the live preview. Too faint and the mark is pointless; too strong and nobody enjoys looking at the photo. Aim for something you notice but can look past."],
      ],
      stepsTitle: "Applying it",
      steps: [
        ["Add your photos", "Drop one or many photos."],
        ["Set the text", "Pick the watermark text, position, angle and opacity."],
        ["Add the watermark", "Press «Add watermark» and download; with Pro, many files come as a ZIP."],
      ],
      cta: ["Add Watermark to Photo", "Text watermark with position, angle, opacity and a tiled pattern, on your own device."],
      post: [
        ["The honest limit", "No watermark is absolute protection. A clear tiled one makes misuse harder, but a determined person may still try to remove it. Never share the original high-resolution file without a mark."],
        ["Free or Pro", "One photo is free; processing many in one go is a Pro feature."],
      ],
      tip: "Keep the text short: your name or your site. A long sentence covers the photo and distracts from it.",
      faq: [
        ["How do I spread the watermark across the photo?", "Choose «Repeat across the image»; the text is tiled at an angle over the whole picture."],
        ["Can a watermark be fully removed?", "No watermark is absolute protection, but a clear, tiled one makes unauthorised use harder."],
        ["Can I watermark many photos at once?", "Yes, that is a Pro feature and the result comes as a ZIP."],
      ],
    },
    car: {
      hook: "Filigran köşeye konur mu? Kırpılır",
      slides: [
        ["Köşe filigranı kolay gider", "Küçük bir kırpma yazıyı siler. Fotoğrafı bozmaz ama caydırıcı da değildir."],
        ["Tüm görsele tekrarla", "Yazı eğimli desenle her yere yayılır. Kırpmayla atılamaz."],
        ["Saydamlığı dengeleyin", "Çok silik olursa işe yaramaz, çok koyuysa fotoğraf izlenmez. Ortada bir değer arayın."],
        ["Kısa yazın", "Adınız ya da site adınız yeter. Uzun cümle fotoğrafı kapatır."],
        ["Dürüst sınır", "Hiçbir filigran kesin koruma değildir. Yüksek çözünürlüklü asıl dosyayı filigransız paylaşmayın."],
      ],
    },
  },
  // ── Telif ────────────────────────────────────────────────────────────
  {
    slug: "fotografa-telif-hakki-yazma-exif-telif-notu",
    enSlug: "embed-copyright-info-in-photo-files",
    tool: "fotografa-telif-hakki-ekleme",
    accent: "amber",
    min: 4,
    tags: [["Telif Hakkı", "EXIF", "Fotoğrafçı"], ["Copyright", "EXIF", "Photographer"]],
    tr: {
      title: "Fotoğrafa Telif Hakkı Yazma: Adınızı Dosyanın İçine Gömün",
      description: "Fotoğrafçı adı ve telif notunu dosyanın içine (EXIF) yazmak: ne işe yarar, ne işe yaramaz, filigranla farkı ve eski kamera bilgilerine ne olur?",
      excerpt: "Teslim ettiğiniz fotoğrafın içinde adınız olsun. Bu not hukuki koruma sağlamaz ama kaynağı gösterir; sınırını açıkça anlatıyoruz.",
      lead: "Müşteriye ya da bir yayına teslim ettiğiniz fotoğraf el değiştirdikçe sahibi unutulur. Adınızı ve telif notunuzu dosyanın içine yazarsanız, dosya nereye giderse gitsin kaynağı gösteren bir iz taşır. Görüntüye dokunulmaz; bilgi dosyanın gizli bölümüne yazılır.",
      pre: [
        ["Ne yazılır?", [
          "Fotoğrafçı adı: görüntüyü çeken kişi.",
          "Telif notu: örneğin «© 2026 Ad Soyad, tüm hakları saklıdır» gibi bir cümle. Hazır telif metnini doldurabilirsiniz.",
        ]],
        ["Filigranla farkı", "Filigran görünür bir işarettir ve izleyene yöneliktir. Telif notu ise gözle görünmez; dosyayı açan program ya da bir arama aracı okur. İkisi birbirinin yerine geçmez, birlikte kullanılabilir."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Fotoğrafları ekleyin", "Teslim edeceğiniz fotoğrafı bırakın; çok fotoğrafı tek seferde işlemek Pro'dur."],
        ["Adınızı ve notu yazın", "Adınızı yazın, isterseniz hazır telif metnini doldurun."],
        ["Kaydedin ve indirin", "«Telif bilgisini yaz» düğmesine basın; telifli fotoğraf yeşil ekrandan iner, Pro ile çoksa ZIP olarak."],
      ],
      cta: ["Fotoğrafa Telif Hakkı Ekleme", "Ad ve telif notunu fotoğrafın içine yazar. JPG'de görüntüye dokunulmaz."],
      post: [
        ["Dürüst sınır", "Bu not hukuki koruma sağlamaz; kaynağı gösterir. Dosyayı alan biri notu silebilir. Bazı siteler yüklenen dosyanın içindeki bilgileri temizler. Görünür koruma için filigran aracını da kullanın."],
        ["Eski bilgilere ne olur?", "Bu araç dosyanın bilgi bölümünü yeniden yazar; eski kamera ve konum bilgisi silinir, yalnızca yazdığınız bilgiler ve fotoğrafın yönü kalır. Konumun taşınmasını istemediğiniz fotoğraflar için bu bir avantajdır."],
      ],
      tip: "Aynı metni her teslimde kullanın ve bir yerde saklayın. Tutarlı bir telif notu, ihtilaf halinde kaynağı göstermeyi kolaylaştırır.",
      faq: [
        ["Telif notu fotoğrafı korur mu?", "Hukuki koruma sağlamaz; kaynağı ve sahibini gösterir. Dosyayı paylaşan biri notu silebilir."],
        ["Kamera bilgileri ne olur?", "EXIF bölümü yeniden yazılır; eski kamera ve konum bilgisi silinir, yazdığınız bilgiler ve fotoğrafın yönü kalır."],
        ["Birden çok fotoğrafa aynı anda yazılır mı?", "Evet; bu Pro'ya aittir ve sonuç ZIP olarak iner."],
      ],
    },
    en: {
      title: "Put Your Name Inside the Photo File: Copyright Note",
      description: "What an embedded copyright note can and cannot do, how it differs from a watermark, and what happens to the camera and location data already in the file.",
      excerpt: "A copyright field travels with the picture and names its source. It is a label, not a lock, and the limits matter.",
      lead: "Once a photo leaves your hands, the question of who made it tends to disappear. Writing your name and a rights note into the file means the picture carries a quiet label wherever it goes. The image itself is not touched; the note lives in the file's hidden data.",
      pre: [
        ["What you can write", [
          "Photographer name: the person who made the picture.",
          "Copyright line: for example «© 2026 Your Name, all rights reserved». A suggested text can be filled in for you.",
        ]],
        ["Not the same as a watermark", "A watermark is a visible mark for viewers. A copyright note is invisible; programs and search tools read it. They complement each other and neither replaces the other."],
      ],
      stepsTitle: "Writing the note",
      steps: [
        ["Add your photos", "Drop the photo you deliver; processing many at once is a Pro feature."],
        ["Write your name and note", "Type your name, optionally fill the suggested copyright text."],
        ["Save and download", "Press «Write copyright» and download from the green screen; with Pro, many files come as a ZIP."],
      ],
      cta: ["Add Copyright to Photo", "Writes your name and rights note into the photo; for JPG the picture is untouched."],
      post: [
        ["The honest limit", "A note is not legal protection; it identifies the source. Anyone who receives the file can strip it, and some sites remove embedded data on upload. For visible protection also use the watermark tool."],
        ["What happens to old data", "The tool rewrites the file's information block, so old camera and location data is removed; only what you write and the photo's orientation remain. That is a bonus when you do not want the location to travel."],
      ],
      tip: "Reuse the exact same wording on every delivery and keep a copy. A consistent line makes it easier to show where a picture came from.",
      faq: [
        ["Does a copyright note protect my photo?", "It is not legal protection; it identifies the source and owner, and anyone sharing the file can remove it."],
        ["What happens to camera data?", "The EXIF block is rewritten, so old camera and location data is removed; what you write and the orientation stay."],
        ["Can I do many photos at once?", "Yes, as a Pro feature; the result comes as a ZIP."],
      ],
    },
    car: {
      hook: "Fotoğrafın içine adınızı yazın",
      slides: [
        ["Dosyaya gömülü not", "Adınız ve telif cümleniz görüntüye değil, dosyanın gizli bölümüne yazılır."],
        ["Filigran değil", "Filigran gözle görünür. Telif notu görünmez ama programlar okur."],
        ["Eski bilgiler silinir", "Kamera ve konum bilgisi temizlenir. Yalnızca yazdığınız bilgiler ve fotoğrafın yönü kalır."],
        ["Dürüst sınır", "Bu not hukuki koruma sağlamaz. Dosyayı alan biri silebilir. Kaynağı gösterir."],
        ["Birlikte kullanın", "Görünür koruma için filigran, kaynak izi için telif notu. İkisi birbirini tamamlar."],
      ],
    },
  },
  // ── Kupa baskı ───────────────────────────────────────────────────────
  {
    slug: "kupa-baskisi-icin-fotograf-hazirlama-olcu-tasma-payi-ayna",
    enSlug: "prepare-a-photo-for-mug-printing",
    tool: "kupa-baski-hazirlama",
    accent: "fuchsia",
    min: 5,
    tags: [["Kupa Baskı", "Kişiye Özel", "Baskı Hazırlama"], ["Mug Print", "Custom Gifts", "Print Prep"]],
    tr: {
      title: "Kupa Baskısı İçin Fotoğraf Hazırlama: Ölçü ve Ayna",
      description: "Kupa, magnet, rozet ve yastık baskısı için fotoğrafı ölçüye getirmek: taşma payı, güvenli alan, isim yazısı ve ayna baskı ne zaman gerekir?",
      excerpt: "Kişiye özel ürün satanlar için en sık hata: yüzün kesime denk gelmesi ve yazının ters basılması. İkisini nasıl önlersiniz?",
      lead: "Kupaya basılacak fotoğrafın ölçüsü ekranda gördüğünüz kareden çok farklıdır: sarma baskıda geniş ve alçak bir alan vardır. Fotoğrafı doğrudan gönderirseniz yüz kenara kayar ya da kesilir. Hazırlama aracı ürünü seçtirir, taşma payı ve güvenli alan çizgilerini gösterir.",
      pre: [
        ["Üç kavram", [
          "Taşma payı: kesimde beyaz kenar kalmasın diye görselin ürün ölçüsünün dışına taşan kısmı; 3 mm yaygındır. Firmanız istemiyorsa «Yok» seçin.",
          "Güvenli alan: yüz ve yazıların kesilmeden kalacağı iç bölge. Önizlemede sarı çizgiyle görünür.",
          "Ayna baskı: transfer kâğıdına basılıp ısıyla ürüne aktarılan işlerde (sublimasyon) görüntü ters basılır; seçerseniz ters çıktı alırsınız.",
        ]],
        ["Ölçü örneği", "Yaygın bir kupa sarma alanı olarak 21×9 cm 300 DPI'da yaklaşık 2480×1063 pikseldir. Bu sadece örnektir; kesin ölçü için baskı firmanızın şablonu esastır."],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Ürünü seçin", "Kupa, magnet, rozet gibi basılacak ürünü ya da kendi ölçünüzü seçin."],
        ["Fotoğrafı yerleştirin", "Yakınlaştırın, kaydırın; yüzler sarı çizginin içinde kalsın. İsterseniz isim yazın."],
        ["Baskı dosyasını hazırlayın", "«Baskı dosyasını hazırla» düğmesine basın, yeşil ekrandan indirin ve baskı firmasına gönderin."],
      ],
      cta: ["Kupa ve Magnet Baskı Hazırlama", "Fotoğrafı kupa, magnet, rozet, yastık ölçüsüne getirir. İşlem cihazınızda yapılır."],
      post: [
        ["Firmaya sorun", "Taşma payı, ayna baskı ve renk modu firmadan firmaya değişir. Aracın ölçüleri yaygın kullanıma dayanır; siparişten önce üç şeyi sorun: ölçü, taşma payı, ayna mı."],
        ["Yanlış ayna seçilirse", "Yazı ters çıkar. Emin değilseniz önce tek bir deneme baskı isteyin."],
      ],
      tip: "İsim ya da tarih yazacaksanız yazıyı güvenli alanın içinde tutun; kenara yakın yazı kesimde yarım kalabilir.",
      faq: [
        ["Kupa baskısı için fotoğraf kaç piksel olmalı?", "Yaygın bir ölçü olarak 21×9 cm alan 300 DPI'da yaklaşık 2480×1063 pikseldir. Kesin ölçü için baskı firmanızın şablonunu kullanın."],
        ["Ayna baskı ne zaman gerekir?", "Transfer kâğıdına basılıp ısıyla ürüne aktarılan işlerde görüntü ters basılır. Emin değilseniz baskı firmasına sorun."],
        ["Taşma payı nedir?", "Kesimde beyaz kenar kalmasın diye görselin ürün ölçüsünün dışına taşan kısmıdır; yaygın değeri 3 mm'dir."],
      ],
    },
    en: {
      title: "Getting a Photo Ready for a Mug: Size, Bleed, Mirror",
      description: "Why a mug photo needs more than a crop: the long, low wrap area, bleed, the safe zone for faces and names, and when a mirrored file is required.",
      excerpt: "The two classic mug-print mistakes are a face that lands on the cut line and text printed backwards. Both are avoidable.",
      lead: "A mug wraps around a curve, so the printable area is long and low, nothing like the square you see on screen. Send an ordinary photo and a face can slide to the edge or into the seam. A preparation tool lets you pick the product and shows bleed and safe-area guides while you place the picture.",
      pre: [
        ["Three terms that decide the result", [
          "Bleed: picture that extends past the product size so no white edge shows after cutting; 3 mm is common. Choose None if your print shop does not want it.",
          "Safe area: the inner zone where faces and words survive trimming, shown as a yellow line in the preview.",
          "Mirror print: for transfer paper that is heat-pressed onto the item (sublimation) the image is printed reversed, and you can export a mirrored file.",
        ]],
        ["A size to start from", "As an example, a 21×9 cm wrap area at 300 DPI is about 2480×1063 pixels. Treat that as a starting point; your print shop's template governs."],
      ],
      stepsTitle: "Preparing the file",
      steps: [
        ["Pick the product", "Choose the mug, magnet, badge or your own size."],
        ["Place the photo", "Zoom and move it; keep faces inside the yellow line. Add a name if you like."],
        ["Prepare the print file", "Press «Prepare print file», download from the green screen and send it to your print shop."],
      ],
      cta: ["Mug & Magnet Print Prep", "Fits a photo to mug, magnet, badge and pillow sizes, on your own device."],
      post: [
        ["Ask the shop three questions", "Bleed, mirroring and colour mode differ between shops. The tool's sizes reflect common use; before you order, ask for the exact size, whether they want bleed and whether the file should be mirrored."],
        ["If you pick mirroring wrongly", "Text prints backwards. When you are unsure, request a single test print first."],
      ],
      tip: "Keep names and dates well inside the safe area; text near the edge is the first thing to be clipped.",
      faq: [
        ["How many pixels should a mug photo be?", "As a common size, a 21×9 cm area at 300 DPI is about 2480×1063 pixels. Use your print shop's template for the exact size."],
        ["When do I need a mirrored print?", "For transfer paper pressed on with heat (sublimation) the image is printed reversed. If unsure ask your print shop."],
        ["What is bleed?", "The part of the picture that extends past the product size so no white edge shows after cutting; 3 mm is common."],
      ],
    },
    car: {
      hook: "Kupa baskısında yüz kesime denk gelmesin",
      slides: [
        ["Kupa geniş ve alçak", "Sarma baskı alanı kare değildir. Fotoğrafı doğrudan göndermek yüzü kenara kaydırabilir."],
        ["Sarı çizgi güvenli alan", "Yüzleri ve yazıları çizginin içinde tutun. Kesimde kaybolmazlar."],
        ["Taşma payı", "Kesimde beyaz kenar kalmasın diye görsel biraz taşar. Yaygın değer 3 mm."],
        ["Ayna baskı", "Isıyla aktarılan işlerde görüntü ters basılır. Yanlış seçerseniz yazı ters çıkar."],
        ["Firmaya sorun", "Ölçü, taşma payı ve ayna kararını baskı firması verir. Önce tek deneme isteyin."],
      ],
    },
  },
  // ── Magnet sayfası ───────────────────────────────────────────────────
  {
    slug: "magnet-ve-etiket-baski-sayfasi-a4-dizilimi-kesim-isaretleri",
    enSlug: "lay-out-magnets-and-labels-on-a-sheet",
    tool: "magnet-baski-sayfasi",
    accent: "sky",
    min: 4,
    tags: [["Magnet Baskı", "Etiket", "A4 Dizilim"], ["Magnet Print", "Labels", "Sheet Layout"]],
    tr: {
      title: "Magnet Baskı Sayfası: A4'e Kaç Adet Sığar?",
      description: "Magnet, etiket ve rozetleri tek kâğıda çoğaltıp dizmek: boşluk, kenar payı, kesim işaretleri ve A4'e sığan sayının hesabı.",
      excerpt: "Aynı tasarımdan on tane gerekiyorsa on kez yapıştırmayın. Boşluk ve kenar payına göre kâğıda kaç adet sığacağını nasıl bulursunuz?",
      lead: "Küçük parçaları (magnet, etiket, rozet) tek tek basmak kâğıt israfıdır. Sayfa dizme aracı, parçanın ölçüsünü ve kâğıdı seçtirir, sığdığı kadar çoğaltır ve kesim işaretleri ekler. Bir fotoğraf eklerseniz hepsi aynı olur; birkaç fotoğraf eklerseniz sırayla dağıtılır.",
      pre: [
        ["Kaç adet sığar?", "Sayı üç şeye bağlıdır: parçanın ölçüsü, parçalar arası boşluk ve sayfa kenar payı. Örneğin 6×9 cm parçalar 4 mm boşluk ve 8 mm sayfa kenar payıyla bir A4'e 9 adet (3×3) sığar. Araç sığan sayıyı ve dizilimi seçiminize göre gösterir; gerekirse sayfayı yan çevirerek daha çok sığdırır."],
        ["Boşluk ve kesim işaretleri", [
          "Boşluk: «Yok», 3, 4 ya da 6 mm. Makasla keseceksiniz daha geniş, giyotinle keseceksiniz daha dar tutun.",
          "Köşe kesim işaretleri için en az 3 mm boşluk önerilir; araç bunu uyarır.",
          "İşaret türleri: yok, çerçeve ya da köşe işareti.",
        ]],
      ],
      stepsTitle: "Adım adım",
      steps: [
        ["Ölçüyü seçin", "Parçanın ölçüsünü ve basılacak kâğıdı seçin."],
        ["Fotoğrafları ekleyin", "Bir fotoğraf hepsi aynı olur; birkaç fotoğraf sırayla dağıtılır."],
        ["Sayfayı oluşturun", "«Baskı sayfasını oluştur» düğmesine basın; PDF ya da JPG indirin, kesim işaretlerinden kesin."],
      ],
      cta: ["Magnet ve Etiket Baskı Sayfası", "Aynı tasarımı ya da birkaç fotoğrafı kâğıda sığdığı kadar dizer. İşlem cihazınızda yapılır."],
      post: [
        ["Firmanızın şablonu esastır", "Aracın ölçüleri yaygın kullanıma dayanır. Baskıyı bir firmaya yaptıracaksanız kendi şablonunu kullanın ve ölçüleri onunla eşleştirin."],
      ],
      tip: "Deneme olarak ilk sayfayı kendi yazıcınızdan alıp ölçüleri cetvelle kontrol edin; sayfa ölçeklemesi açık bir yazıcıda ölçü kayabilir.",
      faq: [
        ["Bir A4'e kaç magnet sığar?", "Ölçüye bağlıdır; örneğin 6×9 cm parçalar 4 mm boşluk ve 8 mm sayfa kenar payıyla bir A4'e 9 adet sığar. Araç sığan sayıyı gösterir."],
        ["Birkaç farklı fotoğrafı aynı sayfaya koyabilir miyim?", "Evet. Birkaç fotoğraf eklerseniz sırayla dağıtılır."],
        ["Kesim işareti zorunlu mu?", "Hayır; yok, çerçeve ya da köşe işareti seçebilirsiniz."],
      ],
    },
    en: {
      title: "How Many Magnets Fit on A4? Print Sheet Layout",
      description: "Gap, page margin and cut marks decide how many magnets, labels or badges fit on a sheet. A worked example and the settings that matter.",
      excerpt: "Fit counts are arithmetic, not luck. Here is how piece size, gap and margin combine, with a real example.",
      lead: "Printing small pieces one at a time wastes paper. A layout tool repeats a design as many times as the sheet will hold and adds cut marks. Give it one photo and every cell is identical; give it several and they are dealt out in turn.",
      pre: [
        ["How the count is decided", "Three things matter: the size of each piece, the gap between pieces and the margin around the sheet. For example 6×9 cm pieces with a 4 mm gap and an 8 mm page margin fit 9 (3×3) on one A4. The tool shows how many fit and tries the sheet turned sideways if that holds more."],
        ["Gap and marks", [
          "Gap: none, 3, 4 or 6 mm. Wider for scissors, narrower for a guillotine.",
          "Corner marks need at least 3 mm of gap; the tool warns you.",
          "Marks come as none, frame or corner marks.",
        ]],
      ],
      stepsTitle: "Building the sheet",
      steps: [
        ["Pick the size", "Choose the piece size and the paper."],
        ["Add photos", "One photo makes every cell the same; several are spread in turn."],
        ["Create the sheet", "Press «Create print sheet», download a PDF or JPG and cut along the marks."],
      ],
      cta: ["Magnet & Sticker Print Sheet", "Repeats a design or several photos across a sheet, on your own device."],
      post: [
        ["Your print shop's template governs", "The tool's sizes reflect common use. If a shop prints for you, use its template and match the sizes to it."],
      ],
      tip: "Print one test sheet at home and check the sizes with a ruler. A printer with page scaling switched on can shift every dimension.",
      faq: [
        ["How many magnets fit on an A4?", "It depends on the size; for example 6×9 cm pieces with a 4 mm gap and an 8 mm margin fit 9. The tool shows the number."],
        ["Can I put several different photos on one sheet?", "Yes. Add several photos and they are spread in turn."],
        ["Are cut marks compulsory?", "No; choose none, a frame or corner marks."],
      ],
    },
    car: {
      hook: "A4'e kaç magnet sığar? Hesaplayın",
      slides: [
        ["Üç şeye bağlı", "Parça ölçüsü, parçalar arası boşluk ve sayfa kenar payı sayıyı belirler."],
        ["Gerçek örnek", "6×9 cm parça, 4 mm boşluk, 8 mm kenar payıyla bir A4'e 9 adet sığar."],
        ["Bir fotoğraf ya da birkaç", "Bir fotoğrafta hepsi aynı olur. Birkaç fotoğraf sırayla dağıtılır."],
        ["Kesim işaretleri", "Köşe işareti için en az 3 mm boşluk önerilir. Araç sizi uyarır."],
        ["Önce deneme alın", "Yazıcıdan bir sayfa basıp cetvelle ölçün. Sayfa ölçekleme ölçüyü kaydırabilir."],
      ],
    },
  },
];
