// ────────────────────────────────────────────────────────────────────────
// FOTOĞRAF ARAÇLARI REHBERLERİ — Uzantı Değiştir, Görsel Sıkıştır, Resimden Yazıya Çevir,
// Fotoğrafları Birleştir, Konum ve Kamera Bilgisini Sil, Baskıda Net Çıkar mı?, Görseli Büyüt.
// Yalnızca aracın GERÇEK özelliklerine ve yaygın olarak bilinen biçim bilgisine dayanır;
// TR ve EN metinler ayrı kurguyla yazılmıştır (çeviri değil). Kurum/platform sınırı için
// kesin rakam verilmez: bunlar değişir, kullanıcı kendi ekranındaki şartı esas almalıdır.
// ────────────────────────────────────────────────────────────────────────

const post = (meta, tr, en) => ({ ...meta, tr, en });

export const FOTO_EN_SLUGS = {
  "jpg-png-webp-avif-heic-farki-hangisi-secilmeli": "jpg-png-webp-avif-heic-which-to-choose",
  "heic-dosyasi-nasil-acilir-jpg-yapma": "how-to-open-heic-files-and-convert-to-jpg",
  "fotografin-kb-boyutunu-kucultme-eposta-whatsapp-basvuru": "reduce-photo-file-size-for-email-and-forms",
  "resimden-yazi-cikarma-ocr-nasil-yapilir": "extract-text-from-an-image-ocr",
  "fotograflari-birlestirme-yan-yana-alt-alta": "combine-photos-side-by-side-or-stacked",
  "fotograftan-konum-bilgisi-silme-exif": "remove-location-from-a-photo-exif",
  "baski-icin-fotograf-cozunurlugu-dpi": "photo-resolution-and-dpi-for-printing",
  "kucuk-fotografi-buyutme-bulanik-olmasin": "enlarge-a-small-photo-without-expecting-miracles",
};

export const FOTO_POSTS = [
  // ── 1. Biçim karşılaştırması ───────────────────────────────────────────
  post(
    {
      slug: "jpg-png-webp-avif-heic-farki-hangisi-secilmeli",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 6,
      tags: { tr: ["Fotoğraf", "Dosya Türü", "JPG"], en: ["Photos", "File Types", "JPG"] },
      accent: "sky",
      tool: "/tools/gorsel-cevir",
    },
    {
      title: "JPG, PNG, WebP, AVIF, HEIC: Farkları ve Hangisini Seçmeli",
      description:
        "Fotoğraf dosya türlerinin farkı sade dille: JPG, PNG, WebP, AVIF, HEIC, GIF ve daha fazlası. Hangi iş için hangisi, hangisi her yerde açılır?",
      excerpt:
        "Aynı fotoğraf beş farklı türde kaydedilebilir; hepsi aynı görünür ama dosya boyutu ve nerede açıldığı çok değişir. İşinize hangisinin uyduğunu kısa tabloyla anlatıyoruz.",
      blocks: [
        { t: "lead", x: "Bir fotoğrafın uzantısına bakın: .jpg, .png, .webp, .avif ya da .heic. Hepsi aynı resmi gösterebilir, ama biri e-postaya sığar, öbürü sığmaz; biri her telefonda açılır, öbürü bir başvuru formunda reddedilir. Aşağıda her türün ne işe yaradığını ve hangi durumda hangisini seçeceğinizi bulacaksınız." },
        { t: "h2", x: "Önce tek cümlelik fark: kayıplı mı, kayıpsız mı?" },
        { t: "p", x: "JPG, WebP, AVIF ve HEIC fotoğrafı küçültmek için küçük bir miktar ayrıntıyı atar (kayıplı sıkıştırma). Normal kullanımda gözle fark edilmez ama her yeniden kaydetmede biraz daha kayıp birikir. PNG, TIFF ve BMP ayrıntıyı olduğu gibi tutar; bunun bedeli büyük dosyadır." },
        { t: "h2", x: "Hangi tür ne için?" },
        { t: "ul", items: [
          "JPG: Fotoğraflar için en yaygın tür. Hemen her telefon, bilgisayar, e-posta ve form tanır. Şeffaflık tutmaz. Emin değilseniz JPG seçin.",
          "PNG: Ekran görüntüsü, logo, yazı içeren görsel ve şeffaf arka plan için. Ayrıntıyı bozmaz ama fotoğraflarda JPG'den çok daha büyük dosya çıkar.",
          "WebP: Web siteleri için tasarlanmış, JPG'den genellikle daha küçük bir tür; şeffaflık da tutabilir. Güncel tarayıcıların çoğunda açılır, ama bazı eski program ve formlar tanımayabilir.",
          "AVIF: Çoğu durumda en küçük dosyayı veren yeni tür. Web sitesi hızlandırmak isteyenler için ilginç; eski programlarda açılmayabilir.",
          "HEIC: iPhone'un varsayılan fotoğraf türü. Dosya küçüktür ama Windows'ta ve birçok formda sorun çıkarabilir; paylaşmadan önce JPG'ye çevirmek en güvenlisidir.",
          "GIF: En çok 256 renk. Basit animasyonlar ve çok sade görseller için.",
          "TIFF ve BMP: Büyük dosyalar. TIFF baskı ve arşivde, BMP çok eski programlarda karşınıza çıkar.",
          "ICO: Windows ve web sitesi simgesi için.",
        ] },
        { t: "h2", x: "Karar vermek için üç soru" },
        { t: "steps", items: [
          { title: "Dosya nereye gidecek?", x: "Bir kurumun formuna, e-postaya ya da başkasına gidiyorsa JPG ya da PNG seçin; en geniş uyumluluk bu ikisindedir. Kendi web sitenize koyacaksanız WebP ya da AVIF düşünebilirsiniz." },
          { title: "Şeffaf arka plan gerekiyor mu?", x: "Evet ise PNG, WebP, AVIF ya da GIF. JPG şeffaflık tutmaz; şeffaf yerler beyaza döner." },
          { title: "Dosya küçük mü olmalı?", x: "Fotoğrafsa JPG, WebP ya da AVIF. Ekran görüntüsü ya da logoysa PNG genelde yeterince küçük kalır ve yazılar net çıkar." },
        ] },
        { t: "cta", title: "Uzantı Değiştir", x: "Fotoğrafı JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ya da ICO olarak kaydedin. Birden çok dosya ZIP olarak iner; işlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/gorsel-cevir" },
        { t: "h2", x: "Dosyanın adını elle değiştirmek işe yaramaz" },
        { t: "p", x: "Sık yapılan bir hata: foto.png dosyasının adını foto.jpg yapmak. Dosyanın içi hâlâ PNG'dir; bazı programlar yine açar, bazıları ya da yükleme formları hata verir. Gerçek dönüştürme görüntüyü yeni türde baştan kaydeder." },
        { t: "tip", x: "Kayıplı türler arasında (örneğin JPG'den WebP'ye, sonra tekrar JPG'ye) defalarca dönüştürmeyin. Her seferinde biraz kalite kaybolur. Elinizdeki en iyi kaynaktan, mümkünse özgün dosyadan tek bir dönüştürme yapın." },
        { t: "h2", x: "Şeffaf yer JPG'ye çevrilince ne olur?" },
        { t: "p", x: "JPG şeffaflığı desteklemediği için şeffaf yerler beyaz olur. Logonuzun arkası beyaz değilse ya da logoyu koyu bir zemine koyacaksanız PNG'de kalın." },
      ],
      faq: [
        { q: "Hangi fotoğraf türü en iyisi?", a: "Her iş için tek bir cevap yok. Her yerde açılması gerekiyorsa JPG, şeffaflık ya da net yazı gerekiyorsa PNG, web sitesi için küçük dosya gerekiyorsa WebP ya da AVIF uygundur." },
        { q: "JPG ile JPEG arasında fark var mı?", a: "Hayır, aynı türdür. Eski sistemlerde uzantı üç harfle sınırlı olduğu için .jpg kısaltması yaygınlaştı." },
        { q: "PNG'yi JPG'ye çevirmek kaliteyi düşürür mü?", a: "JPG kayıplı bir türdür; çok az ayrıntı atılır. Fotoğrafta fark edilmez, ama ince yazıda ve keskin kenarlarda hafif bulanıklık görülebilir. Yazılı görsellerde PNG'de kalmak daha iyidir." },
        { q: "WebP ve AVIF her yerde açılır mı?", a: "Güncel tarayıcıların çoğu açar. Eski programlar, bazı yazdırma servisleri ve yükleme formları tanımayabilir; paylaşacağınız dosya için JPG ya da PNG daha güvenlidir." },
        { q: "Dosyam sunucuya yükleniyor mu?", a: "Hayır. Uzantı Değiştir aracı dönüştürmeyi tarayıcınızda, cihazınızda yapar; fotoğraf internete gönderilmez." },
      ],
    },
    {
      title: "Which Image Format to Use: JPG, PNG, WebP, AVIF or HEIC",
      description:
        "A plain-language guide to photo file types: what JPG, PNG, WebP, AVIF, HEIC and GIF are good for, and a quick way to pick the right one.",
      excerpt:
        "The same picture can be saved in many file types and still look identical, yet the size and where it opens differ a lot. Here is how to choose without any technical background.",
      blocks: [
        { t: "lead", x: "Look at a photo's ending: .jpg, .png, .webp, .avif or .heic. They can all show the same picture, but one fits in an email and another does not, one opens on every phone and another is refused by an application form. This guide explains what each type is for and gives you a short way to choose." },
        { t: "h2", x: "The one difference that matters: lossy or lossless" },
        { t: "p", x: "JPG, WebP, AVIF and HEIC make a photo smaller by throwing away a little detail (lossy compression). Normally you cannot see it, but every re-save loses a bit more. PNG, TIFF and BMP keep every detail exactly; the price is a big file." },
        { t: "h2", x: "What each type is good for" },
        { t: "ul", items: [
          "JPG: the everyday choice for photos. Phones, computers, email and almost every form understand it. No transparency. When in doubt, choose JPG.",
          "PNG: best for screenshots, logos, images with text and transparent backgrounds. It never blurs detail, but photos saved as PNG are much larger than JPG.",
          "WebP: made for websites and usually smaller than JPG; it can also keep transparency. Most current browsers open it, while some older programs and forms do not.",
          "AVIF: a newer type that often gives the smallest file. Interesting for speeding up a website; older software may not open it.",
          "HEIC: the default photo type on iPhones. The files are small, but Windows and many forms can struggle with them, so converting to JPG before sharing is the safe move.",
          "GIF: at most 256 colours. Fine for simple animations and very plain graphics.",
          "TIFF and BMP: large files. TIFF shows up in printing and archives, BMP in very old programs.",
          "ICO: the format for Windows and website icons.",
        ] },
        { t: "h2", x: "Three questions that settle it" },
        { t: "steps", items: [
          { title: "Where is the file going?", x: "To an organisation's form, an email or another person? Pick JPG or PNG; they are accepted most widely. For your own website, WebP or AVIF are worth considering." },
          { title: "Do you need a transparent background?", x: "If yes, PNG, WebP, AVIF or GIF. JPG cannot store transparency, so transparent areas become white." },
          { title: "Does the file need to be small?", x: "For photos use JPG, WebP or AVIF. For screenshots and logos PNG usually stays small enough and keeps text crisp." },
        ] },
        { t: "cta", title: "Change Image Format", x: "Save a photo as JPG, PNG, WebP, AVIF, GIF, BMP, TIFF or ICO. Several files download as one ZIP, and the work happens on your device.", btn: "Open the tool", tool: "/tools/gorsel-cevir" },
        { t: "h2", x: "Renaming the file does not convert it" },
        { t: "p", x: "A common mistake is renaming photo.png to photo.jpg. The inside is still PNG. Some programs cope, others and many upload forms fail. A real conversion re-saves the picture in the new type." },
        { t: "tip", x: "Avoid converting back and forth between lossy types, for example JPG to WebP and back to JPG. Quality slips a little each time. Convert once, from the best source you have, ideally the original." },
        { t: "h2", x: "What happens to transparency in JPG" },
        { t: "p", x: "JPG cannot store transparency, so transparent areas turn white. If your logo must sit on a coloured background, keep it as PNG." },
      ],
      faq: [
        { q: "Which image type is best overall?", a: "There is no single winner. Use JPG when it must open everywhere, PNG for transparency or sharp text, and WebP or AVIF when a small file for a website matters most." },
        { q: "Is JPG the same as JPEG?", a: "Yes, it is the same type. The shorter .jpg ending became common because older systems limited extensions to three letters." },
        { q: "Does converting PNG to JPG reduce quality?", a: "JPG is lossy, so a little detail is discarded. In a photo you will not notice, but thin text and sharp edges can look slightly softer. For images with text, staying with PNG is better." },
        { q: "Do WebP and AVIF open everywhere?", a: "Most current browsers open them. Older programs, some print shops and upload forms may not; for files you share, JPG or PNG is safer." },
        { q: "Is my file uploaded to a server?", a: "No. The Change Image Format tool converts in your browser on your device; the photo is not sent over the internet." },
      ],
    },
  ),

  // ── 2. HEIC ────────────────────────────────────────────────────────────
  post(
    {
      slug: "heic-dosyasi-nasil-acilir-jpg-yapma",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 5,
      tags: { tr: ["HEIC", "iPhone", "Fotoğraf"], en: ["HEIC", "iPhone", "Photos"] },
      accent: "blue",
      tool: "/tools/gorsel-cevir",
    },
    {
      title: "HEIC Dosyası Nasıl Açılır? JPG'ye Çevirme Yolları",
      description:
        "iPhone fotoğrafları neden HEIC çıkıyor, bilgisayarda ya da formda açılmıyorsa ne yapmalı? Programsız JPG'ye çevirme ve iPhone'u JPG'ye ayarlama.",
      excerpt:
        "iPhone'dan bilgisayara attığınız fotoğraf açılmıyor ya da başvuru formu .heic dosyasını reddediyor. Nedeni ve en kısa çözümü anlatıyoruz.",
      blocks: [
        { t: "lead", x: "iPhone'da çektiğiniz fotoğrafı bilgisayara aktardınız ama açılmıyor; ya da bir başvuru sayfası «bu dosya türü desteklenmiyor» diyor. Dosyanın uzantısına bakın: büyük ihtimalle .heic. Bu hata değil, iPhone'un varsayılan fotoğraf türü. Aşağıda neden böyle olduğunu ve üç kısa çözümü bulacaksınız." },
        { t: "h2", x: "HEIC nedir, neden kullanılıyor?" },
        { t: "p", x: "HEIC, Apple'ın iOS 11'den itibaren fotoğraflar için varsayılan yaptığı türdür. Aynı kalitede JPG'ye göre daha küçük dosya üretir; telefonun deposu daha geç dolar. Sorun, bu türün her programda ve her yükleme formunda tanınmamasıdır. Windows'ta açmak için ek bileşen gerekebilir, birçok form da yalnızca JPG ya da PNG kabul eder." },
        { t: "h2", x: "Çözüm 1: Programsız, tarayıcıda JPG'ye çevirin" },
        { t: "steps", items: [
          { title: "Dosyayı ekleyin", x: "HEIC fotoğrafı araca bırakın. Birkaç fotoğrafı birlikte ekleyebilirsiniz." },
          { title: "JPG seçili kalsın", x: "«Neye çevirmek istersin?» menüsünde JPG zaten seçilidir." },
          { title: "Dönüştür'e basın", x: "Fotoğraf JPG olarak iner. Birden çok dosya varsa hepsi tek ZIP içinde gelir." },
        ] },
        { t: "cta", title: "Uzantı Değiştir", x: "HEIC dosyasını tarayıcıda açıp JPG olarak kaydeder; fotoğraf cihazınızdan çıkmaz.", btn: "Aracı aç", tool: "/tools/gorsel-cevir" },
        { t: "h2", x: "Çözüm 2: iPhone'u baştan JPG'ye ayarlayın" },
        { t: "p", x: "Bundan sonra çekeceğiniz fotoğraflar JPG olsun istiyorsanız iPhone'da Ayarlar > Kamera > Formatlar bölümüne girin ve «En Uyumlu» seçeneğini işaretleyin. «Yüksek Verimlilik» HEIC demektir. Menü adları iOS sürümüne göre küçük farklar gösterebilir. Bu ayar eski fotoğrafları değiştirmez; yalnızca yenileri etkiler." },
        { t: "h2", x: "Çözüm 3: Bilgisayara aktarırken" },
        { t: "p", x: "Bazı yöntemlerle aktarım sırasında telefon fotoğrafı kendiliğinden uyumlu türe çevirebilir; bazılarında dosya olduğu gibi gelir. Bilgisayarda hâlâ .heic görüyorsanız yukarıdaki dönüştürme en kısa yoldur." },
        { t: "h2", x: "Dönüştürünce nelere dikkat edilir?" },
        { t: "ul", items: [
          "Çok fotoğraf için tek tek uğraşmayın; hepsini aynı anda ekleyin.",
          "Dosya adı aynı kalır, yalnızca uzantı değişir; özgün HEIC dosyasını silmeden önce JPG'lerin açıldığını kontrol edin.",
          "Çıkan JPG'nin boyutu form sınırından büyükse ayrıca küçültmeniz gerekebilir.",
          "Sınır ve kabul edilen türler kurumdan kuruma değişir; kesin şartı kendi ekranınızdan okuyun.",
        ] },
        { t: "tip", x: "Fotoğrafın nerede çekildiğini paylaşmak istemiyorsanız göndermeden önce «Konum ve Kamera Bilgisini Gör» aracıyla içinde konum olup olmadığına bakın; varsa «Konum ve Kamera Bilgisini Sil» ile temizleyin." },
      ],
      faq: [
        { q: "HEIC dosyası ne demek?", a: "iPhone'ların varsayılan fotoğraf türüdür. JPG'ye göre daha küçük dosya üretir ama her program ve form tanımaz." },
        { q: "HEIC'i JPG'ye çevirince kalite düşer mi?", a: "JPG kayıplı bir türdür; çok az ayrıntı atılır, normal kullanımda gözle fark edilmez. Araç görüntüyü her zaman en yüksek kalitede kaydeder." },
        { q: "Windows'ta HEIC neden açılmıyor?", a: "Windows bu türü kendiliğinden her sürümde açmayabilir; ek bileşen gerekebilir. JPG'ye çevirmek bu sorunu ortadan kaldırır." },
        { q: "iPhone'da fotoğraflar JPG olarak nasıl çekilir?", a: "Ayarlar > Kamera > Formatlar bölümünde «En Uyumlu» seçeneğini işaretleyin." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. Dönüştürme tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    {
      title: "Can't Open a HEIC File? How to Convert It to JPG",
      description:
        "Why iPhone photos arrive as HEIC, why they fail on some computers and forms, and how to get a JPG without installing anything.",
      excerpt:
        "The photo you moved from your iPhone will not open, or a form refuses the .heic file. Here is why it happens and the quickest ways around it.",
      blocks: [
        { t: "lead", x: "You moved a photo from your iPhone to a computer and it will not open, or an upload page says the file type is not supported. Check the ending of the file name: it is most likely .heic. This is not a fault; it is simply what iPhones save by default. Below is why, and three short fixes." },
        { t: "h2", x: "What HEIC is and why phones use it" },
        { t: "p", x: "Apple made HEIC the default photo type starting with iOS 11. At the same quality it gives smaller files than JPG, so the phone's storage lasts longer. The catch is that not every program or upload form recognises it. Windows may need an extra component to open it, and many forms accept only JPG or PNG." },
        { t: "h2", x: "Fix 1: Convert to JPG in the browser" },
        { t: "steps", items: [
          { title: "Add the file", x: "Drop the HEIC photo into the tool. You can add several photos together." },
          { title: "Leave JPG selected", x: "JPG is already chosen in the «What do you want to convert to?» menu." },
          { title: "Click Convert", x: "The photo downloads as JPG. With several files, everything arrives in a single ZIP." },
        ] },
        { t: "cta", title: "Change Image Format", x: "Opens the HEIC file in your browser and saves it as JPG; the photo never leaves your device.", btn: "Open the tool", tool: "/tools/gorsel-cevir" },
        { t: "h2", x: "Fix 2: Make the iPhone save JPG from now on" },
        { t: "p", x: "To have new photos saved as JPG, open Settings > Camera > Formats on the iPhone and choose «Most Compatible». «High Efficiency» means HEIC. Menu wording can differ slightly between iOS versions. The setting does not change photos you already have; it only affects new ones." },
        { t: "h2", x: "Fix 3: While copying to a computer" },
        { t: "p", x: "Depending on how you transfer, the phone may convert the photo to a compatible type on its own, or it may hand over the file as it is. If you still see .heic on the computer, converting with the tool above is the shortest path." },
        { t: "h2", x: "Things to check after converting" },
        { t: "ul", items: [
          "Add all photos at once instead of converting one by one.",
          "The file name stays the same and only the ending changes; open the JPGs before you delete the original HEIC files.",
          "If a JPG is larger than a form allows, you may need to shrink it separately.",
          "Accepted types and size limits vary by organisation, so follow the rule shown on your own screen.",
        ] },
        { t: "tip", x: "If you do not want to share where a photo was taken, check it with the location and camera info viewer before sending; if it holds a location, clean it with the location and camera info remover." },
      ],
      faq: [
        { q: "What is a HEIC file?", a: "It is the default photo type on iPhones. It makes smaller files than JPG, but not every program or form recognises it." },
        { q: "Does converting HEIC to JPG reduce quality?", a: "JPG is lossy, so a small amount of detail is discarded, which normal viewing does not reveal. The tool always saves at its highest quality." },
        { q: "Why does HEIC not open on Windows?", a: "Windows does not always open this type by itself; an extra component may be needed. Converting to JPG avoids the problem." },
        { q: "How do I make an iPhone shoot JPG?", a: "Go to Settings > Camera > Formats and choose «Most Compatible»." },
        { q: "Is my photo uploaded to a server?", a: "No. The conversion runs in your browser on your device; the photo is not sent over the internet." },
      ],
    },
  ),

  // ── 3. KB küçültme ─────────────────────────────────────────────────────
  post(
    {
      slug: "fotografin-kb-boyutunu-kucultme-eposta-whatsapp-basvuru",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 6,
      tags: { tr: ["Fotoğraf", "Boyut Küçültme", "Başvuru"], en: ["Photos", "Reduce Size", "Applications"] },
      accent: "emerald",
      tool: "/tools/gorsel-sikistir",
    },
    {
      title: "Fotoğrafın KB Boyutunu Küçültme (E-posta, WhatsApp, Form)",
      description:
        "«En fazla 100 KB» gibi sınırlara fotoğrafı sığdırmanın doğru yolu: kalite mi ölçü mü azaltılır, KB ile piksel farkı ne, kırpmadan nasıl küçültülür?",
      excerpt:
        "Form «dosya çok büyük» diyor. Çözüm fotoğrafı kırpmak değil; kalite ve ölçüyü doğru dengelemek. KB ile piksel arasındaki farkı da açıklıyoruz.",
      blocks: [
        { t: "lead", x: "Yükleme ekranı «dosya boyutu en fazla 100 KB olmalı» diyor, telefonla çektiğiniz fotoğraf birkaç MB. Çoğu kişi ilk iş olarak fotoğrafı kırpıyor; oysa kırpmak boyutu pek düşürmez, üstelik görüntünün bir kısmını kalıcı olarak atar. Aşağıda doğru yolu bulacaksınız." },
        { t: "h2", x: "KB ve piksel aynı şey değil" },
        { t: "p", x: "Dosya boyutu (KB, MB) dosyanın diskte kapladığı yerdir. Piksel ölçüsü ise görüntünün genişlik ve yüksekliğidir, örneğin 4000×3000. İkisi ilişkilidir ama aynı değildir: bir form «300×400 piksel» istiyorsa ölçüyü, «en fazla 100 KB» istiyorsa dosya boyutunu kasteder. Bazı formlar ikisini birden ister. Hangisini istediğini okumak işin yarısıdır." },
        { t: "h2", x: "Boyutu düşüren iki kaldıraç" },
        { t: "ul", items: [
          "Kalite: Görüntü ayrıntıyı biraz daha atarak küçülür. Aracın sonuç ekranında kullanılan kalite yüzde olarak yazar; %80 üzeri kayıp gözle fark edilmez, %45 altında yazılar ve ince ayrıntılar bozulmaya başlar.",
          "Ölçü (piksel): Fotoğrafı daha küçük pikselle kaydetmek dosyayı çok daha fazla küçültür. Telefon fotoğrafı ekranda ya da forma yükleme için bu kadar büyük olmak zorunda değildir.",
        ] },
        { t: "h2", x: "Adım adım: hedef boyuta getirme" },
        { t: "steps", items: [
          { title: "Fotoğrafı ekleyin", x: "Küçültmek istediğiniz görseli araca bırakın." },
          { title: "«Hedef boyuta göre»yi seçin", x: "Kalite yüzdesiyle uğraşmanıza gerek yok; sınırı kendiniz yazarsınız." },
          { title: "Hedefi seçin", x: "20 KB, 50 KB, 100 KB, 200 KB, 500 KB ve 1 MB için hazır düğmeler var. Başka bir rakam gerekiyorsa KB cinsinden yazabilirsiniz." },
          { title: "Sonuca bakın", x: "Araç sınırın altında kalan en yüksek kaliteyi bulur ve hangi kaliteyi kullandığını yazar. Hedefe inilemezse bunu açıkça söyler ve elde ettiği en küçük hâli verir." },
        ] },
        { t: "cta", title: "Görsel Sıkıştır", x: "Hedef boyutu yazın, sınırın altındaki en iyi kaliteyi araç bulsun. Fotoğraf cihazınızdan çıkmaz.", btn: "Aracı aç", tool: "/tools/gorsel-sikistir" },
        { t: "h2", x: "Hedefe inilemiyorsa" },
        { t: "p", x: "Çok büyük bir fotoğrafı 20 KB gibi küçük bir sınıra indirmek, yalnızca kaliteyle mümkün olmayabilir. Önce «Görsel Boyutlandır» aracıyla piksel ölçüsünü küçültün (örneğin uzun kenarı 1000 piksele), sonra boyutu hedefe göre ayarlayın. Çıktının okunaklı kalması her zaman sayıdan önemlidir." },
        { t: "h2", x: "E-posta ve WhatsApp için" },
        { t: "ul", items: [
          "E-posta: Ek sınırı sağlayıcıya göre değişir; birkaç fotoğrafı birlikte gönderecekseniz her birini 500 KB – 1 MB civarına indirmek işleri kolaylaştırır.",
          "WhatsApp: Fotoğraf olarak gönderdiğinizde uygulama zaten küçültür. Özgün dosyayı bozmadan göndermek istiyorsanız «belge» olarak göndermek mümkündür; alıcı büyük dosyayı almış olur.",
          "Başvuru formları: Hem ölçü hem KB sınırı olabilir; her ikisini de kendi ekranınızdaki açıklamadan okuyun.",
        ] },
        { t: "tip", x: "Kırpmayı yalnızca görüntünün istediğiniz kısmını göstermek için kullanın, boyut düşürmek için değil. Boyut sorununun çözümü kalite ve piksel ölçüsüdür." },
      ],
      faq: [
        { q: "Fotoğrafı 100 KB'a nasıl düşürürüm?", a: "Görsel Sıkıştır aracında fotoğrafı ekleyin, «Hedef boyuta göre»yi seçin ve 100 KB düğmesine basın. Araç sınırın altında kalan en yüksek kaliteyi kendisi bulur." },
        { q: "Küçültünce kalite düşer mi?", a: "Biraz düşer; bu kaçınılmazdır. Araç hangi kalitenin kullanıldığını sonuç ekranında yazar. %80 üzeri gözle fark edilmez." },
        { q: "Boyutu düşürmek için fotoğrafı kırpmalı mıyım?", a: "Hayır. Kırpmak görüntünün bir kısmını kalıcı olarak atar ve boyutu çoğu zaman az düşürür. Kalite ve piksel ölçüsü daha etkilidir." },
        { q: "1 MB kaç KB eder?", a: "Bilgisayar dünyasında 1 MB = 1024 KB kabul edilir. Bu sitedeki araçlar da böyle hesaplar." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. Sıkıştırma tarayıcınızda çalışır; fotoğraf internete gönderilmez, üyelik de gerekmez." },
      ],
    },
    {
      title: "Shrink a Photo's File Size for Email, WhatsApp, Forms",
      description:
        "Get a photo under a limit like «100 KB maximum» the right way: quality versus pixel size, KB versus pixels, and why cropping does not help.",
      excerpt:
        "The form says the file is too big. The answer is not cropping; it is balancing quality and pixel size. We also explain the difference between KB and pixels.",
      blocks: [
        { t: "lead", x: "The upload page says the file must be at most 100 KB, and your phone photo is a few MB. Most people crop the picture first. That barely reduces the size and permanently throws part of the picture away. Here is what works instead." },
        { t: "h2", x: "KB and pixels are two different things" },
        { t: "p", x: "File size (KB, MB) is the space the file takes on a disk. Pixel size is the picture's width and height, for instance 4000×3000. They are related but not the same. If a form asks for 300×400 pixels it means the dimensions; if it asks for at most 100 KB it means the file size. Some forms ask for both. Reading which one is needed is half the job." },
        { t: "h2", x: "Two levers that shrink a file" },
        { t: "ul", items: [
          "Quality: the picture gets smaller by discarding a little more detail. The tool shows the quality it used as a percentage on the result screen; above 80% the loss is hard to see, below 45% text and fine detail start to break up.",
          "Pixel size: saving the photo with fewer pixels shrinks the file far more. A phone photo does not need to be that large for a screen or an upload form.",
        ] },
        { t: "h2", x: "Step by step: reach a target size" },
        { t: "steps", items: [
          { title: "Add the photo", x: "Drop the picture you want to shrink into the tool." },
          { title: "Choose «By target size»", x: "You do not have to play with quality percentages; you just type the limit." },
          { title: "Pick the target", x: "There are ready buttons for 20 KB, 50 KB, 100 KB, 200 KB, 500 KB and 1 MB. For another number, type it in KB." },
          { title: "Check the result", x: "The tool finds the highest quality that stays under the limit and tells you which one it used. If the target cannot be reached, it says so plainly and gives you the smallest result it managed." },
        ] },
        { t: "cta", title: "Compress Image", x: "Type the target size and the tool finds the best quality under it. The photo stays on your device.", btn: "Open the tool", tool: "/tools/gorsel-sikistir" },
        { t: "h2", x: "When the target is out of reach" },
        { t: "p", x: "Pushing a very large photo down to something like 20 KB may not be possible with quality alone. First reduce the pixel size with the resize tool (for example, the long side to 1000 pixels), then set the target size. A readable result always matters more than the number." },
        { t: "h2", x: "Email and WhatsApp" },
        { t: "ul", items: [
          "Email: attachment limits depend on the provider. If you are sending several photos together, bringing each to roughly 500 KB to 1 MB makes it easier.",
          "WhatsApp: the app already shrinks pictures sent as photos. If you want to send the file untouched, you can send it as a document, so the recipient gets the full-size file.",
          "Application forms: they may limit both pixels and KB. Read both rules from the description on your own screen.",
        ] },
        { t: "tip", x: "Use cropping only to show the part of the picture you want, not to cut file size. Quality and pixel size are what solve a size problem." },
      ],
      faq: [
        { q: "How do I get a photo under 100 KB?", a: "In the Compress Image tool add the photo, choose «By target size» and click 100 KB. The tool finds the highest quality that stays below the limit." },
        { q: "Will quality drop?", a: "A little; that cannot be avoided. The result screen tells you which quality was used. Above 80% you are unlikely to notice." },
        { q: "Should I crop the photo to make it smaller?", a: "No. Cropping permanently discards part of the picture and often reduces the size only slightly. Quality and pixel size work better." },
        { q: "How many KB is 1 MB?", a: "In computing, 1 MB counts as 1024 KB, and the tools on this site calculate it the same way." },
        { q: "Is my photo uploaded to a server?", a: "No. Compression runs in your browser; the photo is not sent over the internet and no account is needed." },
      ],
    },
  ),

  // ── 4. OCR ─────────────────────────────────────────────────────────────
  post(
    {
      slug: "resimden-yazi-cikarma-ocr-nasil-yapilir",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 5,
      tags: { tr: ["OCR", "Fotoğraf", "Metin"], en: ["OCR", "Photos", "Text"] },
      accent: "violet",
      tool: "/tools/resimden-yaziya",
    },
    {
      title: "Resimden Yazı Çıkarma (OCR): Fotoğraftaki Yazıyı Kopyalama",
      description:
        "Fotoğraf, ekran görüntüsü ya da belge resmindeki yazıyı kopyalanabilir metne çevirme. Daha doğru sonuç için ipuçları, sınırlar ve gizlilik.",
      excerpt:
        "Ekran görüntüsündeki bir metni yeniden yazmak zorunda değilsiniz. Resmin içindeki yazıyı nasıl okutacağınızı ve sonucun neden bazen hatalı çıktığını anlatıyoruz.",
      blocks: [
        { t: "lead", x: "Bir ekran görüntüsünde kopyalamak istediğiniz paragraf var, bir belgenin fotoğrafını çektiniz ama içindeki yazıyı Word'e almanız gerekiyor. Elle yazmak yerine OCR (optik karakter tanıma) yazıyı resimden okur ve kopyalanabilir metne çevirir. Bu rehber doğru sonuç için neye dikkat edeceğinizi gösterir." },
        { t: "h2", x: "OCR ne yapar, ne yapamaz?" },
        { t: "p", x: "OCR, resimdeki harfleri tanıyıp metne çevirir. Net, düz ve yeterince büyük baskı yazıda çok iyi çalışır. Bulanık, eğri, gölgeli ya da çok küçük yazıda hata artar. El yazısı güvenilir okunmaz; bu araç da el yazısı için tasarlanmadı." },
        { t: "h2", x: "Adım adım" },
        { t: "steps", items: [
          { title: "Resmi ekleyin", x: "Fotoğraf, ekran görüntüsü ya da belge resmini araca bırakın." },
          { title: "«Yazıyı oku»ya basın", x: "Türkçe ve İngilizce okunur. İlk kullanımda dil dosyası indiği için birkaç saniye sürebilir." },
          { title: "Metni alın", x: "«Yazıyı kopyala» ile panoya alın ya da TXT dosyası olarak indirin." },
        ] },
        { t: "cta", title: "Resimden Yazıya Çevir", x: "Resmin içindeki yazıyı okur, kopyalanabilir metne çevirir. Okuma cihazınızda yapılır; görsel sunucuya gönderilmez.", btn: "Aracı aç", tool: "/tools/resimden-yaziya" },
        { t: "h2", x: "Daha doğru sonuç için beş ipucu" },
        { t: "ul", items: [
          "Mümkünse ekran görüntüsü alın; ekran yazısı kameradan çekilen kâğıttan çok daha temiz okunur.",
          "Kâğıdı çekiyorsanız düz tutun, gölge düşürmeyin ve yazının resmi doldurmasına dikkat edin.",
          "Resmi dik çekin; yan yatmış ya da eğik yazı hata oranını artırır.",
          "Yalnızca gereken kısmı alın; sayfanın tamamında küçük kalan bir paragrafı önce kırpmak sonucu iyileştirir.",
          "Sonucu mutlaka gözden geçirin: ö/o, ı/i, 0/O ve 1/l karışabilir.",
        ] },
        { t: "tip", x: "IBAN, telefon, TC kimlik numarası, tutar gibi rakamları okuduktan sonra özgün resimle karşılaştırın. Tek hane hatası bile işlemi bozar." },
        { t: "h2", x: "Gizlilik" },
        { t: "p", x: "Resimden Yazıya Çevir aracı okumayı tarayıcınızda yapar; görseliniz internete gönderilmez. Yalnızca ilk kullanımda dil dosyası indirilir." },
        { t: "h2", x: "Resim değil, PDF ise?" },
        { t: "p", x: "Taranmış bir PDF'in tamamını aranabilir ve seçilebilir hâle getirmek istiyorsanız resim aracı yerine PDF'in OCR aracı daha uygundur; sayfaların tamamını tek seferde işler." },
      ],
      faq: [
        { q: "Resimdeki yazı nasıl kopyalanır?", a: "Resmi Resimden Yazıya Çevir aracına ekleyin, «Yazıyı oku»ya basın, sonra «Yazıyı kopyala»yı kullanın ya da TXT olarak indirin." },
        { q: "Hangi diller okunur?", a: "Türkçe ve İngilizce. Yazı net ve yeterince büyükse sonuç en iyisi olur; el yazısı güvenilir okunmaz." },
        { q: "Çıkan metinde hatalar olur mu?", a: "Olabilir; özellikle bulanık ya da küçük yazıda. Önemli metinlerde ve rakamlarda sonucu özgün resimle karşılaştırın." },
        { q: "Resmim sunucuya yükleniyor mu?", a: "Hayır. Okuma tarayıcınızda yapılır. İlk kullanımda yalnızca dil dosyası indirilir." },
        { q: "Ücretsiz mi?", a: "Evet, üyelik gerektirmez; telefon, tablet ve bilgisayarda tarayıcıda çalışır." },
      ],
    },
    {
      title: "How to Extract Text from an Image (OCR) and Copy It",
      description:
        "Turn the text in a photo, screenshot or document picture into text you can copy. Tips for better accuracy, honest limits, and privacy.",
      excerpt:
        "You do not have to retype text from a screenshot. Here is how to read it out of the picture, and why the result is sometimes wrong.",
      blocks: [
        { t: "lead", x: "Maybe there is a paragraph in a screenshot you want to copy, or you photographed a document and now need the words in a Word file. Instead of typing it all again, OCR (optical character recognition) reads the letters from the picture and gives you text. This guide shows what to watch for to get a clean result." },
        { t: "h2", x: "What OCR can and cannot do" },
        { t: "p", x: "OCR recognises the letters in a picture and turns them into text. It works very well on sharp, flat, reasonably large printed text. Blurry, tilted, shadowed or tiny text raises the error rate. Handwriting is not read reliably, and this tool is not built for it." },
        { t: "h2", x: "Step by step" },
        { t: "steps", items: [
          { title: "Add the picture", x: "Drop a photo, screenshot or document picture into the tool." },
          { title: "Click «Read the text»", x: "Turkish and English are read. The first use can take a few seconds because the language file is downloaded." },
          { title: "Take the text", x: "Use «Copy text» to put it on the clipboard, or download it as a TXT file." },
        ] },
        { t: "cta", title: "Image to Text", x: "Reads the text inside a picture and turns it into text you can copy. Reading happens on your device and the image is not sent to a server.", btn: "Open the tool", tool: "/tools/resimden-yaziya" },
        { t: "h2", x: "Five tips for better accuracy" },
        { t: "ul", items: [
          "Prefer a screenshot when you can; on-screen text reads far cleaner than paper photographed with a camera.",
          "When photographing paper, hold it flat, avoid casting a shadow and let the text fill the frame.",
          "Shoot straight on; sideways or tilted text increases mistakes.",
          "Keep only what you need. If a paragraph is tiny inside a full page, crop to it first.",
          "Always proofread: o and ö, ı and i, 0 and O, 1 and l can get mixed up.",
        ] },
        { t: "tip", x: "After reading IBANs, phone numbers, ID numbers or amounts, compare them with the original picture. A single wrong digit can break a transaction." },
        { t: "h2", x: "Privacy" },
        { t: "p", x: "The Image to Text tool reads inside your browser; your image is not sent over the internet. Only the language file is downloaded the first time you use it." },
        { t: "h2", x: "What if it is a PDF, not a picture?" },
        { t: "p", x: "If you want a whole scanned PDF to become searchable and selectable, the PDF OCR tool suits better than the picture tool, because it handles every page in one go." },
      ],
      faq: [
        { q: "How do I copy text from an image?", a: "Add the picture to the Image to Text tool, click «Read the text», then use «Copy text» or download the result as TXT." },
        { q: "Which languages are read?", a: "Turkish and English. Results are best when the text is sharp and large enough; handwriting is not read reliably." },
        { q: "Will the extracted text contain mistakes?", a: "It can, especially with blurry or tiny text. For important text and numbers, compare the result with the original picture." },
        { q: "Is my image uploaded to a server?", a: "No. Reading happens in your browser. Only the language file is downloaded the first time." },
        { q: "Is it free?", a: "Yes, and it needs no account; it works in the browser on phones, tablets and computers." },
      ],
    },
  ),

  // ── 5. Birleştirme ─────────────────────────────────────────────────────
  post(
    {
      slug: "fotograflari-birlestirme-yan-yana-alt-alta",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 5,
      tags: { tr: ["Fotoğraf", "Birleştirme", "Ekran Görüntüsü"], en: ["Photos", "Merging", "Screenshots"] },
      accent: "cyan",
      tool: "/tools/gorsel-birlestir",
    },
    {
      title: "Fotoğrafları Yan Yana ve Alt Alta Birleştirme",
      description:
        "Birkaç fotoğrafı ya da ekran görüntüsünü tek görselde birleştirme: önce/sonra karşılaştırması, uzun ekran görüntüsü, doğru dosya türü ve sıra.",
      excerpt:
        "Üç ekran görüntüsünü tek mesajda göndermek ya da iki fotoğrafı yan yana koymak için uygulama gerekmez. Yöntem, seçim ve kolajdan farkı.",
      blocks: [
        { t: "lead", x: "Üç ayrı ekran görüntüsünü tek seferde göstermek, iki fotoğrafı «önce ve sonra» olarak yan yana koymak ya da bir sohbetin parçalarını tek uzun görselde toplamak çok sık ihtiyaç duyulan işler. Bunun için ayrı bir uygulama kurmanız gerekmez." },
        { t: "h2", x: "Hangi yön ne için?" },
        { t: "ul", items: [
          "Alt alta: Birkaç ekran görüntüsünü uzun tek bir görsele çevirir. Sohbet, makale ya da form adımlarını göstermek için uygundur.",
          "Yan yana: Önce/sonra karşılaştırması ve iki ürünü aynı karede göstermek için uygundur.",
        ] },
        { t: "h2", x: "Adım adım" },
        { t: "steps", items: [
          { title: "Fotoğrafları ekleyin", x: "En az iki görsel gerekir. Hepsini aynı anda bırakabilirsiniz." },
          { title: "Sırayı ayarlayın", x: "Her görselin yanındaki oklarla yukarı ya da aşağı taşıyın. Birleşik görsel bu sırayla oluşur." },
          { title: "Yönü seçin", x: "«Alt alta» ya da «Yan yana». Boyutlar kendiliğinden eşitlenir." },
          { title: "Birleştir'e basın", x: "Sonuç JPG olarak iner. Yazılı ekran görüntülerinde «Boşluk ve dosya türü» bölümünü açıp PNG seçerseniz yazılar net kalır." },
        ] },
        { t: "cta", title: "Fotoğrafları Birleştir", x: "Birden çok fotoğrafı yan yana ya da alt alta tek görselde toplayın. Sırayı siz seçersiniz; işlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/gorsel-birlestir" },
        { t: "h2", x: "Boşluk ve dosya türü" },
        { t: "p", x: "Varsayılan hâliyle görseller bitişik birleşir. İsterseniz aralarına az ya da orta boşluk koyup boşluğun rengini seçebilirsiniz. Fotoğraflarda JPG dosyayı küçük tutar; yazı içeren ekran görüntülerinde PNG kayıpsızdır ve yazılar daha net kalır." },
        { t: "h2", x: "Farklı boyutlu fotoğraflar" },
        { t: "p", x: "Görseller aynı boyutta değilse araç onları ortak bir ölçüye getirir. Birbirine yakın boyutlarda kalite düşmez; çok farklı boyutlarda en küçüğün ölçüsüne indirmek yerine ortanca ölçü kullanılır, yani çok büyük görseller küçülür, çok küçük olanlar büyür. En iyi sonuç için baştan benzer boyutlu görseller kullanın." },
        { t: "h2", x: "Kolaj, PDF ya da birleştirme: hangisi?" },
        { t: "ul", items: [
          "Birkaç fotoğrafı sade bir şekilde tek görselde istiyorsanız: Fotoğrafları Birleştir.",
          "Hazır yerleşim, köşe yuvarlatma ya da zemin rengiyle bir kolaj istiyorsanız: Kolaj Yap.",
          "Sonuç PDF olacaksa: Görselden PDF aracı; fotoğrafları sayfa sayfa tek PDF yapar.",
        ] },
        { t: "tip", x: "Ekran görüntülerinde kişisel bilgi (isim, numara, hesap) varsa birleştirmeden önce bulanıklaştırın; birleşik görseli paylaştığınızda hepsi birlikte görünür." },
      ],
      faq: [
        { q: "İki fotoğrafı yan yana nasıl koyarım?", a: "Fotoğrafları ekleyin, «Yan yana»yı seçin ve «Birleştir»e basın. Sırayı oklarla değiştirebilirsiniz." },
        { q: "Ekran görüntülerini nasıl alt alta birleştiririm?", a: "Ekran görüntülerini ekleyin, «Alt alta» seçili kalsın ve «Birleştir»e basın. Genişlikler kendiliğinden eşitlenir." },
        { q: "Kalite düşer mi?", a: "Fotoğraflar birbirine yakın boyuttaysa düşmez. Çok farklı boyutlar ortanca ölçüye getirilir." },
        { q: "Kaç fotoğraf birleştirebilirim?", a: "En az 2 fotoğraf gerekir. Üst sınır cihazınızın belleğine bağlıdır." },
        { q: "Fotoğraflarım sunucuya yükleniyor mu?", a: "Hayır. İşlem tarayıcınızda, cihazınızda yapılır; fotoğraflar internete gönderilmez." },
      ],
    },
    {
      title: "Combine Photos Side by Side or Stacked into One Image",
      description:
        "Join several photos or screenshots into one picture: before-and-after comparisons, long screenshots, the right file type and order.",
      excerpt:
        "Sending three screenshots as one image or placing two photos next to each other does not need an app. Here is the method and how it differs from a collage.",
      blocks: [
        { t: "lead", x: "Showing three screenshots at once, putting two photos side by side as a «before and after», or gathering the pieces of a chat into one tall picture: these are everyday jobs, and none of them needs a separate app." },
        { t: "h2", x: "Which direction for what" },
        { t: "ul", items: [
          "Top to bottom: turns several screenshots into one long picture. Good for showing a chat, an article or the steps of a form.",
          "Side by side: good for before-and-after comparisons and for showing two products in one frame.",
        ] },
        { t: "h2", x: "Step by step" },
        { t: "steps", items: [
          { title: "Add the photos", x: "At least two pictures are needed. You can drop them all in at once." },
          { title: "Set the order", x: "Use the arrows next to each picture to move it up or down. The merged image follows that order." },
          { title: "Choose the direction", x: "«Top to bottom» or «Side by side». Sizes are matched automatically." },
          { title: "Click Merge", x: "The result downloads as JPG. For screenshots with text, open «Spacing and file type» and pick PNG to keep the letters crisp." },
        ] },
        { t: "cta", title: "Merge Photos", x: "Join several photos side by side or top to bottom into one image. You choose the order, and it runs on your device.", btn: "Open the tool", tool: "/tools/gorsel-birlestir" },
        { t: "h2", x: "Spacing and file type" },
        { t: "p", x: "By default the pictures join edge to edge. If you like, add a small or medium gap and choose its colour. JPG keeps photo files small; for screenshots with text, PNG is lossless and the letters stay sharper." },
        { t: "h2", x: "Pictures of different sizes" },
        { t: "p", x: "When the pictures are not the same size, the tool brings them to a common measurement. With similar sizes quality does not drop. With very different sizes it uses the median size, so very large pictures shrink and very small ones grow. For the best result start with pictures of similar size." },
        { t: "h2", x: "Merge, collage or PDF: which one?" },
        { t: "ul", items: [
          "A plain single picture from a few photos: Merge Photos.",
          "A collage with ready layouts, rounded corners or a background colour: the collage maker.",
          "If the result should be a PDF: the image-to-PDF tool turns photos into one PDF, page by page.",
        ] },
        { t: "tip", x: "If screenshots contain personal details (names, numbers, accounts), blur them before merging. Once combined and shared, everything is visible together." },
      ],
      faq: [
        { q: "How do I put two photos side by side?", a: "Add the photos, choose «Side by side» and click «Merge». You can change the order with the arrows." },
        { q: "How do I join screenshots top to bottom?", a: "Add the screenshots, keep «Top to bottom» selected and click «Merge». Widths are matched automatically." },
        { q: "Does quality drop?", a: "Not when the pictures are of similar size. Very different sizes are matched to the median size." },
        { q: "How many photos can I merge?", a: "At least 2 are needed. The upper limit depends on your device's memory." },
        { q: "Are my photos uploaded to a server?", a: "No. Everything runs in your browser on your device; the photos are not sent over the internet." },
      ],
    },
  ),

  // ── 6. EXIF ────────────────────────────────────────────────────────────
  post(
    {
      slug: "fotograftan-konum-bilgisi-silme-exif",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 5,
      tags: { tr: ["Gizlilik", "EXIF", "Fotoğraf"], en: ["Privacy", "EXIF", "Photos"] },
      accent: "amber",
      tool: "/tools/exif-temizle",
    },
    {
      title: "Fotoğraftan Konum Bilgisini Silme (EXIF Temizleme)",
      description:
        "Telefonla çekilen fotoğraf konumu, cihaz adını ve saati taşıyabilir. Paylaşmadan önce neler gizli kalıyor, nasıl görülür ve nasıl silinir?",
      excerpt:
        "Fotoğrafı göndermeden önce içinde çekildiği yerin koordinatı olup olmadığına bakmak iyi bir alışkanlık. Neye bakacağınızı ve nasıl temizleyeceğinizi anlatıyoruz.",
      blocks: [
        { t: "lead", x: "Telefonla çektiğiniz fotoğraf yalnızca görüntüyü değil, görünmeyen ek bilgileri de taşıyabilir: nerede çekildiği, hangi telefonla çekildiği, saat ve tarih. Bu bilgilere EXIF denir. Fotoğrafı kime gönderdiğinize göre bu bir sorun olabilir; evinizin ya da işyerinizin konumunu istemeden vermiş olabilirsiniz." },
        { t: "h2", x: "Fotoğrafın içinde neler olabilir?" },
        { t: "ul", items: [
          "Çekim konumu (varsa, enlem ve boylam).",
          "Cihaz markası ve modeli.",
          "Çekim tarihi ve saati.",
          "Objektif, pozlama, diyafram ve ISO gibi kamera ayrıntıları.",
          "Fotoğrafı düzenlemiş bir yazılım varsa adı.",
        ] },
        { t: "p", x: "Her fotoğrafta hepsi bulunmaz. Konum yalnızca telefonunuzun kamerası konum etiketlemesi açıkken kaydeder. Ekran görüntülerinde genellikle konum olmaz." },
        { t: "h2", x: "Paylaşınca otomatik silinir mi?" },
        { t: "p", x: "Birçok sosyal platform fotoğrafı yüklerken bu bilgiyi siler, ama her yerde böyle olmayabilir. E-posta, bazı forum ve ilan siteleri ile doğrudan dosya gönderimi çoğu zaman fotoğrafı olduğu gibi iletir. Emin değilseniz göndermeden önce kendiniz silin." },
        { t: "h2", x: "Adım adım: önce bakın, sonra silin" },
        { t: "steps", items: [
          { title: "Fotoğrafı ekleyin", x: "Paylaşmak istediğiniz fotoğrafı araca bırakın." },
          { title: "Neler var görün", x: "Araç silmeden önce fotoğrafın konum, cihaz ve zaman gibi bilgileri taşıyıp taşımadığını gösterir." },
          { title: "«Bilgileri sil»e basın", x: "Temiz fotoğraf iner. JPG ve PNG'de görüntüye dokunulmaz, kalite kaybı olmaz." },
        ] },
        { t: "cta", title: "Konum ve Kamera Bilgisini Sil", x: "Fotoğraftaki konum, cihaz ve zaman bilgisini paylaşmadan önce silin. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/exif-temizle" },
        { t: "h2", x: "Bir daha olmasın: kaynakta kapatın" },
        { t: "p", x: "Telefonun kamera ayarlarından konum etiketlemesini kapatabilirsiniz; menünün adı ve yeri telefon modeline göre değişir. iPhone'da fotoğrafı paylaşırken paylaşım ekranındaki «Seçenekler» bölümünde konumu o paylaşım için kapatmak da mümkündür." },
        { t: "tip", x: "Silme işlemi yalnızca gönderdiğiniz kopyayı temizler. Özgün fotoğraf telefonda bilgisiyle birlikte kalır; bu bilgi arama ya da albüm düzenleme için işinize yarayabilir." },
        { t: "h2", x: "Kendi fotoğrafınızda bakmak için" },
        { t: "p", x: "Yalnızca görmek, silmek istemiyorsanız «Konum ve Kamera Bilgisini Gör» aracı bilgileri listeler ve rapor olarak indirmenizi sağlar. Birinden gelen bir fotoğrafın nerede çekildiğini merak ediyorsanız da buradan bakabilirsiniz; ancak bilgi her zaman bulunmaz." },
      ],
      faq: [
        { q: "Fotoğrafı paylaşınca konumum görünür mü?", a: "Birçok platform paylaşımda bu bilgiyi siler, ama her yerde böyle olmayabilir; e-posta ve bazı sitelerde dosya olduğu gibi gider. Emin olmak için önce silin." },
        { q: "EXIF silince fotoğrafın kalitesi düşer mi?", a: "JPG ve PNG'de piksel verisine dokunulmaz; kalite kaybı olmaz." },
        { q: "Ekran görüntüsünde konum olur mu?", a: "Genellikle olmaz. Yine de aracın gösterdiği bilgilere bakarak emin olabilirsiniz." },
        { q: "Eski fotoğraflarımdaki konum bilgisi geri gelir mi?", a: "Hayır. Temizlenmiş kopyada bilgi yoktur; özgün dosya ise telefonunuzda kalır." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. İşlem tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    {
      title: "Remove Location Data from a Photo (EXIF Cleaner)",
      description:
        "A phone photo can carry its location, device name and time. See what is hidden inside before you share, and how to remove it.",
      excerpt:
        "Checking whether a photo contains the coordinates of where it was taken is a good habit before sending it. Here is what to look for and how to clean it.",
      blocks: [
        { t: "lead", x: "A photo from your phone carries more than the picture: it can hold invisible extra details such as where it was taken, which phone took it, and the date and time. This is called EXIF data. Depending on who gets the photo, that can matter; you might be giving away the location of your home or workplace without meaning to." },
        { t: "h2", x: "What can be inside a photo" },
        { t: "ul", items: [
          "The shooting location (latitude and longitude), if recorded.",
          "The device make and model.",
          "The date and time it was taken.",
          "Camera details such as lens, exposure, aperture and ISO.",
          "The name of editing software, if the photo was edited.",
        ] },
        { t: "p", x: "Not every photo has all of it. Your phone records location only when location tagging is on for the camera. Screenshots usually carry no location." },
        { t: "h2", x: "Is it removed automatically when you share?" },
        { t: "p", x: "Many social platforms strip this data when you upload, but not everywhere. Email, some forums and classified sites, and sending the file directly often pass the photo along as it is. If you are unsure, remove the data yourself before sending." },
        { t: "h2", x: "Step by step: look first, then remove" },
        { t: "steps", items: [
          { title: "Add the photo", x: "Drop the photo you plan to share into the tool." },
          { title: "See what is inside", x: "Before anything is removed, the tool shows whether the photo carries location, device and time information." },
          { title: "Click «Remove the data»", x: "The clean photo downloads. For JPG and PNG the picture itself is untouched, so there is no quality loss." },
        ] },
        { t: "cta", title: "Remove Location & Camera Info", x: "Remove location, device and time details before you share a photo. The work happens on your device.", btn: "Open the tool", tool: "/tools/exif-temizle" },
        { t: "h2", x: "Stop it at the source" },
        { t: "p", x: "You can turn off location tagging in your phone's camera settings; the menu name and place vary by phone model. On an iPhone you can also switch location off for a single share from the «Options» section of the share sheet." },
        { t: "tip", x: "Removing the data cleans only the copy you send. The original stays on your phone with its details, which can still help when searching or organising albums." },
        { t: "h2", x: "Just looking at a photo's details" },
        { t: "p", x: "If you only want to see the details without removing anything, the location and camera info viewer lists them and lets you download a report. You can also use it to check a photo someone sent you, though the information is not always there." },
      ],
      faq: [
        { q: "Does sharing a photo show my location?", a: "Many platforms strip it on upload, but not all do; email and some sites pass the file along unchanged. Remove it first to be sure." },
        { q: "Does removing EXIF reduce photo quality?", a: "For JPG and PNG the pixel data is untouched, so there is no quality loss." },
        { q: "Do screenshots contain location?", a: "Usually not. You can still confirm by looking at what the tool shows." },
        { q: "Will location data come back to the cleaned copy?", a: "No. The cleaned copy has none; the original file stays on your phone." },
        { q: "Is my photo uploaded to a server?", a: "No. Everything runs in your browser on your device; the photo is not sent over the internet." },
      ],
    },
  ),

  // ── 7. DPI / baskı ─────────────────────────────────────────────────────
  post(
    {
      slug: "baski-icin-fotograf-cozunurlugu-dpi",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 6,
      tags: { tr: ["Baskı", "DPI", "Fotoğraf"], en: ["Printing", "DPI", "Photos"] },
      accent: "fuchsia",
      tool: "/tools/baski-kontrol",
    },
    {
      title: "Baskı İçin Fotoğraf Çözünürlüğü: 300 DPI Kaç Piksel?",
      description:
        "Fotoğraf baskıda net çıkar mı? DPI ile pikselin ilişkisi, 10×15, 13×18 ve A4 için gereken piksel sayısı ve baskıdan önce kontrol.",
      excerpt:
        "«300 DPI olmalı» uyarısını herkes duyar ama anlamı karışıktır. DPI'ı değiştirmek fotoğrafı netleştirmez; asıl önemli olan piksel sayısıdır.",
      blocks: [
        { t: "lead", x: "Baskıya fotoğraf vereceksiniz ve «300 DPI olmalı» diyorlar. DPI'ı değiştirmenin bir düğmesi var gibi görünür ama asıl iş başka yerde: fotoğrafın yeterince piksel taşıyıp taşımadığı. Bu rehber ikisi arasındaki ilişkiyi ve baskıdan önce neye bakacağınızı anlatıyor." },
        { t: "h2", x: "DPI ve piksel: kısa ve net" },
        { t: "p", x: "Piksel, görüntüdeki nokta sayısıdır. DPI ise bu noktaların basılı kâğıda inç başına kaç tane sıkıştırılacağını belirten bir bilgi etiketidir. Bir fotoğrafın DPI değerini 72'den 300'e çıkarmak piksel sayısını değiştirmez; yalnızca «bu görüntü şu boyutta basılsın» demektir. Kalite artmaz. Net baskı için gereken, fotoğrafta yeterli piksel olmasıdır." },
        { t: "h2", x: "Hangi boyut için kaç piksel?" },
        { t: "p", x: "300 DPI'da yaklaşık değerler şöyledir:" },
        { t: "ul", items: [
          "10×15 cm: yaklaşık 1181×1772 piksel.",
          "13×18 cm: yaklaşık 1535×2126 piksel.",
          "A4 (21×29,7 cm): yaklaşık 2480×3508 piksel.",
        ] },
        { t: "p", x: "Örneğin 4000×3000 piksellik bir telefon fotoğrafı 300 DPI'da yaklaşık 34×25 cm baskıya yeter. Yani çoğu modern telefon fotoğrafı A4'e rahatça yetişir. Sorun çoğunlukla WhatsApp'tan gelen küçültülmüş fotoğraflarda ve internetten kaydedilen küçük görsellerde çıkar." },
        { t: "h2", x: "Net, iyi, orta: bir kılavuz" },
        { t: "ul", items: [
          "300 DPI ve üstü: çok net kabul edilir.",
          "200 DPI: iyi.",
          "150 DPI: orta; yakından bakıldığında yumuşak görünür.",
          "Daha düşük: bulanık çıkar. Afiş gibi uzaktan bakılan işlerde düşük değerler yeterli olabilir.",
        ] },
        { t: "h2", x: "Baskıdan önce kontrol" },
        { t: "steps", items: [
          { title: "Fotoğrafı ekleyin", x: "Basılacak dosyayı «Baskıda Net Çıkar mı?» aracına bırakın." },
          { title: "Tabloya bakın", x: "10×15'ten 30×40'a hangi boyutta çok net, iyi, orta ya da bulanık çıkacağı gösterilir; dosyanın piksel ölçüsü, DPI'ı ve renk kipi de yazılır." },
          { title: "İsterseniz raporu indirin", x: "Metin dosyası olarak kaydedip baskı servisine ya da kendinize not olarak saklayın." },
        ] },
        { t: "cta", title: "Baskıda Net Çıkar mı?", x: "Fotoğrafın piksel sayısına göre hangi boyutta net basılacağını baskıdan önce görün. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/baski-kontrol" },
        { t: "h2", x: "RGB mi CMYK mı?" },
        { t: "p", x: "Ekranlar RGB, matbaa mürekkebi CMYK ile çalışır. CMYK dosyalarda renkler ekranda ve birçok programda farklı görünebilir; araç bu durumda uyarır. Baskıdan önce matbaanıza hangi renk kipini istediğini sorun." },
        { t: "tip", x: "Piksel sayısı yetmiyorsa fotoğrafı yapay olarak büyütmek ayrıntı eklemez. Mümkünse özgün, büyük dosyayı bulun; WhatsApp'tan gelen kopya yerine telefondaki asıl fotoğrafı kullanın." },
      ],
      faq: [
        { q: "300 DPI ne demek?", a: "Baskıda her inçe 300 nokta düşeceği anlamına gelir; baskı servisleri net sonuç için genellikle bunu ister. Önemli olan toplam piksel sayısıdır." },
        { q: "DPI değiştirmek fotoğrafı netleştirir mi?", a: "Hayır. DPI yalnızca bilgidir; piksel sayısı aynı kalır." },
        { q: "10×15 baskı için kaç piksel gerekir?", a: "300 DPI'da yaklaşık 1181×1772 piksel." },
        { q: "Telefon fotoğrafı A4'e yeter mi?", a: "Çoğu modern telefonun tam boyutlu fotoğrafı yeter; ancak mesajlaşma uygulamalarından gelen küçültülmüş kopyalar yetmeyebilir." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. Kontrol tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    {
      title: "Photo Resolution for Printing: What 300 DPI Means",
      description:
        "Will your photo print sharp? How DPI relates to pixels, the pixel counts for 10×15, 13×18 and A4, and what to check before you print.",
      excerpt:
        "Everybody hears «it must be 300 DPI», yet few know what it means. Changing DPI does not sharpen a photo; the number of pixels is what counts.",
      blocks: [
        { t: "lead", x: "You are about to send a photo to a print shop and they say it needs to be 300 DPI. It looks like there should be a button for that, but the real question is elsewhere: does the photo contain enough pixels? This guide explains how the two relate and what to check before printing." },
        { t: "h2", x: "DPI and pixels in plain words" },
        { t: "p", x: "A pixel is one dot of the picture. DPI is a label saying how many of those dots should be squeezed into each inch of paper. Raising a photo's DPI from 72 to 300 does not change its pixel count; it only says «print this picture at this size». Quality does not improve. What gives a sharp print is having enough pixels in the first place." },
        { t: "h2", x: "How many pixels per print size" },
        { t: "p", x: "At 300 DPI the approximate numbers are:" },
        { t: "ul", items: [
          "10×15 cm: about 1181×1772 pixels.",
          "13×18 cm: about 1535×2126 pixels.",
          "A4 (21×29.7 cm): about 2480×3508 pixels.",
        ] },
        { t: "p", x: "For example, a 4000×3000 pixel phone photo is enough for roughly a 34×25 cm print at 300 DPI. So most modern phone photos easily cover A4. Trouble usually comes from shrunken copies received through messaging apps and small pictures saved from websites." },
        { t: "h2", x: "Sharp, good, fair: a rough guide" },
        { t: "ul", items: [
          "300 DPI and above: considered very sharp.",
          "200 DPI: good.",
          "150 DPI: fair; looks slightly soft when viewed up close.",
          "Lower: will look soft. For big posters viewed from afar, lower values can be fine.",
        ] },
        { t: "h2", x: "Check before you print" },
        { t: "steps", items: [
          { title: "Add the photo", x: "Drop the file you want to print into the «Will It Print Sharp?» tool." },
          { title: "Read the table", x: "It shows whether the photo prints sharp, good, fair or soft from 10×15 up to 30×40, along with its pixel size, DPI and colour mode." },
          { title: "Download the report if you like", x: "Save it as a text file to give to the print shop or keep for yourself." },
        ] },
        { t: "cta", title: "Will It Print Sharp?", x: "See at which sizes a photo will print sharp, based on its pixel count, before you print. The check runs on your device.", btn: "Open the tool", tool: "/tools/baski-kontrol" },
        { t: "h2", x: "RGB or CMYK?" },
        { t: "p", x: "Screens work in RGB while print ink works in CMYK. In a CMYK file, colours can look different on screen and in many programs; the tool warns you in that case. Ask your print shop which colour mode they want." },
        { t: "tip", x: "If there are not enough pixels, enlarging the photo artificially does not add detail. Find the original large file when you can; use the real photo on your phone instead of a copy that came through a messaging app." },
      ],
      faq: [
        { q: "What does 300 DPI mean?", a: "That 300 dots go into every inch of the print, which print shops usually ask for to get a sharp result. What matters is the total pixel count." },
        { q: "Does changing DPI make a photo sharper?", a: "No. DPI is only information; the pixel count stays the same." },
        { q: "How many pixels does a 10×15 print need?", a: "About 1181×1772 pixels at 300 DPI." },
        { q: "Is a phone photo enough for A4?", a: "The full-size photo from most modern phones is, but shrunken copies from messaging apps may not be." },
        { q: "Is my photo uploaded to a server?", a: "No. The check runs in your browser on your device; the photo is not sent over the internet." },
      ],
    },
  ),

  // ── 8. Büyütme ─────────────────────────────────────────────────────────
  post(
    {
      slug: "kucuk-fotografi-buyutme-bulanik-olmasin",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 5,
      tags: { tr: ["Fotoğraf", "Büyütme", "Çözünürlük"], en: ["Photos", "Enlarging", "Resolution"] },
      accent: "blue",
      tool: "/tools/gorsel-buyut",
    },
    {
      title: "Küçük Fotoğrafı Büyütme: Ne Yapar, Ne Yapamaz?",
      description:
        "Küçük bir fotoğrafı 2, 3 ya da 4 kat büyütmek ne işe yarar, ne yapamaz? Dürüst beklentiler, ne zaman işe yaradığı ve daha iyi alternatifler.",
      excerpt:
        "Fotoğrafı büyütünce neden bulanıklaşır, hangi büyütme gerçekten işe yarar? Mucize vaat etmeden doğruyu anlatıyoruz.",
      blocks: [
        { t: "lead", x: "Elinizde küçük bir fotoğraf var ve daha büyük bir ölçü gerekiyor: bir forma yüklemek, bir sunuma koymak ya da basmak için. Fotoğrafı büyüttüğünüzde çoğu zaman bulanıklaşır. Bunun nedenini bilmek, ne beklemeniz gerektiğini de açıklar." },
        { t: "h2", x: "Büyütünce neden bulanıklaşır?" },
        { t: "p", x: "Fotoğraf pikseller halinde kayıtlıdır. Onu iki kat büyütmek, görüntüde olmayan pikselleri bilgisayarın tahmin ederek eklemesi demektir. Tahmin edilen pikseller gerçek ayrıntı değildir; sonuç daha büyük ama aynı ayrıntı düzeyinde bir görüntüdür. Bu yüzden hiçbir sıradan büyütme küçük bir fotoğrafı netleştiremez." },
        { t: "h2", x: "Büyütmenin işe yaradığı durumlar" },
        { t: "ul", items: [
          "Bir formun yalnızca asgari piksel ölçüsünü aradığı ve ayrıntının önemli olmadığı durumlar.",
          "Küçük bir logo ya da simgeyi ekranda biraz daha büyük göstermek.",
          "Kenarları sert bırakarak, yumuşatmadan büyütmek: Lanczos gibi süzgeçler kenarları tarayıcının varsayılan ölçeklemesinden daha keskin tutar.",
        ] },
        { t: "h2", x: "Adım adım" },
        { t: "steps", items: [
          { title: "Fotoğrafı ekleyin", x: "Büyütmek istediğiniz görseli araca bırakın." },
          { title: "Katı seçin", x: "2×, 3× ya da 4×. Her kenar 12.000 pikseli aşmayacak şekilde sınırlıdır." },
          { title: "Büyüt'e basın", x: "Sonuç yeni ölçüde iner; özgün dosyanız değişmez." },
        ] },
        { t: "cta", title: "Görseli Büyüt", x: "Küçük bir fotoğrafı 2, 3 ya da 4 kat büyütün; kenarlar keskin kalır. Yapay zekâ değildir, olmayan ayrıntıyı eklemez. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/gorsel-buyut" },
        { t: "h2", x: "Daha iyi sonuç için alternatifler" },
        { t: "ul", items: [
          "Özgün dosyayı bulun. Mesajlaşma uygulamasından gelen kopya küçültülmüştür; telefondaki ya da gönderenin elindeki asıl fotoğraf çok daha büyüktür.",
          "Mümkünse yeniden çekin ya da yeniden indirin; daha büyük bir sürümü olabilir.",
          "Baskı için önce «Baskıda Net Çıkar mı?» aracıyla fotoğrafın hangi boyutta kabul edilebilir çıkacağına bakın.",
          "Küçültmek yerine ihtiyaç duyduğunuz boyuta göre planlayın: bir forma yüklüyorsanız önce istenen ölçüyü okuyun.",
        ] },
        { t: "tip", x: "Büyütmeyi son adım olarak yapın. Önce kırpma, döndürme gibi düzenlemeleri bitirin; en son büyütün. Aksi hâlde büyütülmüş görüntüyü tekrar işlemek kaliteyi daha da düşürür." },
      ],
      faq: [
        { q: "Büyütünce kalite artar mı?", a: "Hayır. Büyütme yeni ayrıntı yaratmaz; yalnızca kenarları net tutarak daha büyük bir dosya üretir. Çok küçük bir fotoğraftan mucize beklemeyin." },
        { q: "En fazla ne kadar büyütülebilir?", a: "2×, 3× ve 4× seçenekleri vardır; her kenar 12.000 pikseli aşmaz." },
        { q: "Bu bir yapay zekâ aracı mı?", a: "Hayır. Lanczos süzgeciyle ölçekler; görüntüde olmayan ayrıntıyı geri getiremez." },
        { q: "Bulanık fotoğraf netleşir mi?", a: "Hayır. Büyütme, odak kaçmış bir fotoğrafı düzeltmez." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. İşlem tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    {
      title: "Enlarging a Small Photo: What It Can and Cannot Do",
      description:
        "What happens when you enlarge a small photo 2, 3 or 4 times, when it helps, and better options. Honest expectations, no miracles promised.",
      excerpt:
        "Why does a photo go soft when you enlarge it, and when does enlarging actually help? A straight answer without miracle claims.",
      blocks: [
        { t: "lead", x: "You have a small photo but need a bigger one, for a form, a presentation or a print. When you enlarge it, it usually goes soft. Knowing why tells you what to expect." },
        { t: "h2", x: "Why enlarged photos turn soft" },
        { t: "p", x: "A photo is stored as pixels. Making it twice as large means the computer has to guess and insert pixels that were never there. Guessed pixels are not real detail; you end up with a larger picture at the same level of detail. That is why no ordinary enlarger can sharpen a small photo." },
        { t: "h2", x: "When enlarging is useful" },
        { t: "ul", items: [
          "When a form only asks for a minimum pixel size and fine detail does not matter.",
          "To show a small logo or icon somewhat larger on screen.",
          "To keep edges crisp instead of smearing them: filters such as Lanczos hold edges sharper than a browser's default scaling.",
        ] },
        { t: "h2", x: "Step by step" },
        { t: "steps", items: [
          { title: "Add the photo", x: "Drop the picture you want to enlarge into the tool." },
          { title: "Pick the factor", x: "2×, 3× or 4×. No edge may exceed 12,000 pixels." },
          { title: "Click Enlarge", x: "The result downloads at the new size; your original file is not changed." },
        ] },
        { t: "cta", title: "Enlarge Image", x: "Enlarge a small photo 2, 3 or 4 times with edges kept sharp. It is not AI and does not add missing detail. The work happens on your device.", btn: "Open the tool", tool: "/tools/gorsel-buyut" },
        { t: "h2", x: "Better options first" },
        { t: "ul", items: [
          "Find the original. A copy that came through a messaging app has been shrunk; the real photo on the phone, or in the sender's hands, is much larger.",
          "If you can, shoot or download it again; a bigger version may exist.",
          "For printing, first check with the «Will It Print Sharp?» tool what size the photo can acceptably reach.",
          "Plan for the size you need: if it is for a form, read the required dimensions first.",
        ] },
        { t: "tip", x: "Enlarge as the last step. Finish cropping, rotating and other edits first and enlarge at the end; working on an already enlarged image lowers quality further." },
      ],
      faq: [
        { q: "Does enlarging improve quality?", a: "No. Enlarging does not create new detail; it only keeps edges clean while making a bigger file. Do not expect miracles from a very small photo." },
        { q: "How far can I enlarge?", a: "There are 2×, 3× and 4× options, and no edge goes beyond 12,000 pixels." },
        { q: "Is this an AI tool?", a: "No. It scales with a Lanczos filter and cannot bring back detail that is not in the picture." },
        { q: "Will a blurry photo become sharp?", a: "No. Enlarging does not fix a photo that was out of focus." },
        { q: "Is my photo uploaded to a server?", a: "No. Everything runs in your browser on your device; the photo is not sent over the internet." },
      ],
    },
  ),
];

/** Elle yazılmış Instagram slaytları (carouselCopy.mjs'e katılır). */
export const FOTO_CAROUSELS = {
  "jpg-png-webp-avif-heic-farki-hangisi-secilmeli": {
    hook: "JPG mi PNG mi? Hangisini seçmeli",
    slides: [
      ["Emin değilseniz JPG", "Fotoğraflar için en yaygın tür. Telefon, e-posta ve çoğu form açar. Şeffaflık tutmaz."],
      ["Yazı ve logo için PNG", "Ayrıntıyı bozmaz, şeffaf arka planı korur. Fotoğrafta ise dosya çok büyür."],
      ["WebP ve AVIF", "Web siteleri için küçük dosya verir. Eski program ve formlar tanımayabilir."],
      ["iPhone'un HEIC'i", "Dosya küçüktür ama Windows ve birçok form sorun çıkarabilir. Göndermeden önce JPG yapın."],
      ["Adı değiştirmek yetmez", "foto.png'yi foto.jpg yapmak dönüştürmez. Gerçek dönüştürme görüntüyü yeni türde baştan kaydeder."],
    ],
  },
  "heic-dosyasi-nasil-acilir-jpg-yapma": {
    hook: "iPhone fotoğrafı açılmıyor mu?",
    slides: [
      ["Dosya türüne bakın", "Uzantı .heic ise sorun hata değil; iPhone'un varsayılan fotoğraf türü bu."],
      ["Üç adımda JPG", "Dosyayı ekleyin, JPG seçili kalsın, Dönüştür'e basın. Birden çok dosya ZIP olarak iner."],
      ["Bundan sonrası için", "Ayarlar, Kamera, Formatlar'dan En Uyumlu'yu seçin; yeni fotoğraflar JPG olur."],
      ["Eski fotoğraflar", "Bu ayar eskileri değiştirmez. Onlar için dönüştürme aracını kullanın."],
      ["Silmeden önce kontrol", "JPG'lerin açıldığından emin olmadan özgün HEIC dosyalarını silmeyin."],
    ],
  },
  "fotografin-kb-boyutunu-kucultme-eposta-whatsapp-basvuru": {
    hook: "Form dosya çok büyük diyor",
    slides: [
      ["KB ile piksel farklı", "KB dosyanın kapladığı yerdir, piksel görüntünün ölçüsüdür. Formun hangisini istediğini okuyun."],
      ["Kırpmak çözüm değil", "Kırpmak görüntüyü atar ve boyutu pek düşürmez. Kalite ve piksel ölçüsü daha etkilidir."],
      ["Hedef boyutu yazın", "20 KB'dan 1 MB'a hazır düğmeler var. Araç sınırın altındaki en iyi kaliteyi bulur."],
      ["Sürpriz yok", "Hangi kalite kullanıldığı yazılır. Hedefe inilemezse bunu açıkça söyler."],
      ["Hâlâ büyükse", "Önce piksel ölçüsünü küçültün, sonra hedef boyuta getirin. Fotoğraf cihazınızdan çıkmaz."],
    ],
  },
  "resimden-yazi-cikarma-ocr-nasil-yapilir": {
    hook: "Resimdeki yazıyı yeniden yazmayın",
    slides: [
      ["Resmi ekleyin", "Fotoğraf, ekran görüntüsü ya da belge resmi olabilir. Türkçe ve İngilizce okunur."],
      ["Yazıyı oku, kopyala", "Çıkan metni kopyalayın ya da TXT olarak indirin. Okuma cihazınızda yapılır."],
      ["Ekran görüntüsü en temizi", "Ekran yazısı, kamerayla çekilen kâğıttan çok daha net okunur."],
      ["Kâğıt çekiyorsanız", "Düz tutun, gölge düşürmeyin, dik çekin. Eğik ve bulanık yazıda hata artar."],
      ["Rakamları kontrol edin", "IBAN, telefon ve tutarları özgün resimle karşılaştırın. El yazısı güvenilir okunmaz."],
    ],
  },
  "fotograflari-birlestirme-yan-yana-alt-alta": {
    hook: "Birkaç fotoğraf, tek görsel",
    slides: [
      ["Alt alta", "Ekran görüntülerini tek uzun görsele çevirir. Sohbet ve form adımları için uygun."],
      ["Yan yana", "Önce ve sonra karşılaştırması ya da iki ürünü aynı karede göstermek için."],
      ["Sırayı siz seçersiniz", "Her görselin yanındaki oklarla yukarı ya da aşağı taşıyın."],
      ["Yazılı görselde PNG", "Ekran görüntülerinde PNG seçerseniz yazılar net kalır. Fotoğrafta JPG yeter."],
      ["Paylaşmadan önce bakın", "Ekran görüntülerindeki isim ve numaraları birleştirmeden önce bulanıklaştırın."],
    ],
  },
  "fotograftan-konum-bilgisi-silme-exif": {
    hook: "Fotoğrafınız nerede çekildiğini söylüyor mu?",
    slides: [
      ["Görünmeyen bilgiler", "Fotoğraf; konum, telefon modeli ve çekim saatini taşıyabilir. Buna EXIF denir."],
      ["Paylaşınca silinir mi?", "Birçok platform siler ama her yerde değil. E-postada dosya olduğu gibi gider."],
      ["Önce bakın", "Araç silmeden önce fotoğrafta konum olup olmadığını gösterir."],
      ["Kalite kaybı yok", "JPG ve PNG'de görüntüye dokunulmaz. Yalnızca gönderdiğiniz kopya temizlenir."],
      ["Kaynakta kapatın", "Kamera ayarlarından konum etiketini kapatabilirsiniz. Menü adı telefona göre değişir."],
    ],
  },
  "baski-icin-fotograf-cozunurlugu-dpi": {
    hook: "300 DPI aslında ne demek?",
    slides: [
      ["DPI ile piksel farklı", "DPI'ı değiştirmek fotoğrafı netleştirmez. Net baskıyı yeterli piksel sağlar."],
      ["10×15 için", "300 DPI'da yaklaşık 1181×1772 piksel gerekir. A4 için yaklaşık 2480×3508."],
      ["Telefon fotoğrafı yeter mi?", "Çoğu modern telefonun tam boyutlu fotoğrafı A4'e yeter. Küçültülmüş kopyalar yetmeyebilir."],
      ["Baskıdan önce bakın", "Hangi boyutta net, iyi ya da bulanık çıkacağı tek tabloda görünür."],
      ["CMYK uyarısı", "Matbaa renkleri ekrandan farklı görünebilir. Hangi renk kipini istediklerini sorun."],
    ],
  },
  "kucuk-fotografi-buyutme-bulanik-olmasin": {
    hook: "Küçük fotoğraf büyütülünce neden bulanır?",
    slides: [
      ["Eksik pikseller", "Büyütürken olmayan pikseller tahminle eklenir. Gerçek ayrıntı geri gelmez."],
      ["Dürüst bir araç", "2, 3 ya da 4 kat büyütür, kenarları keskin tutar. Yapay zekâ değildir."],
      ["İşe yaradığı yer", "Formun yalnızca asgari ölçüsü gerekiyorsa ya da küçük bir logo için."],
      ["Önce aslını bulun", "Mesajlaşma uygulamasından gelen kopya küçültülmüştür. Telefondaki asıl dosya çok daha büyüktür."],
      ["Büyütmeyi sona bırakın", "Önce kırpma ve düzenleme, en son büyütme. Fotoğraf cihazınızdan çıkmaz."],
    ],
  },
};
