// ────────────────────────────────────────────────────────────────────────
// FOTOĞRAF ARAÇLARI REHBERLERİ — Resim Dönüştürücü, Resimden Yazıya Çevirme,
// Fotoğrafları Birleştirme, EXIF ve Konum Bilgisi Silme, Resim Baskı Kalitesi Kontrolü, Resim Büyütme.
// Yalnızca aracın GERÇEK özelliklerine ve yaygın olarak bilinen biçim bilgisine dayanır;
// EN metinler blogContentFotoEn.mjs içinde, TR'den bağımsız ve özgün yazılmıştır (çeviri değil). Kurum/platform sınırı için
// kesin rakam verilmez: bunlar değişir, kullanıcı kendi ekranındaki şartı esas almalıdır.
// ────────────────────────────────────────────────────────────────────────

import { FOTO_EN } from "./blogContentFotoEn.mjs";
import { fotoPosts } from "./fotoAracPostKit.mjs";
import { FOTO_ARAC_1 } from "./blogContentFotoAraclari1.mjs";
import { FOTO_ARAC_2 } from "./blogContentFotoAraclari2.mjs";
import { FOTO_ARAC_3 } from "./blogContentFotoAraclari3.mjs";

// Her foto aracı için kendi rehberi: 30 yazı (TR + özgün EN); önceki 7 yazı ilk altı aracı zaten karşılıyor.
const ARAC = fotoPosts([...FOTO_ARAC_1, ...FOTO_ARAC_2, ...FOTO_ARAC_3]);

const post = (meta, tr, en) => ({ ...meta, tr, en });

export const FOTO_EN_SLUGS = {
  ...ARAC.enSlugs,
  "jpg-png-webp-avif-heic-farki-hangisi-secilmeli": "jpg-png-webp-avif-heic-which-to-choose",
  "heic-dosyasi-nasil-acilir-jpg-yapma": "how-to-open-heic-files-and-convert-to-jpg",
  "resimden-yazi-cikarma-ocr-nasil-yapilir": "extract-text-from-an-image-ocr",
  "fotograflari-birlestirme-yan-yana-alt-alta": "combine-photos-side-by-side-or-stacked",
  "fotograftan-konum-bilgisi-silme-exif": "remove-location-from-a-photo-exif",
  "baski-icin-fotograf-cozunurlugu-dpi": "photo-resolution-and-dpi-for-printing",
  "kucuk-fotografi-buyutme-bulanik-olmasin": "enlarge-a-small-photo-without-expecting-miracles",
};

export const FOTO_POSTS = [
  ...ARAC.posts,
  // ── 1. Biçim karşılaştırması ───────────────────────────────────────────
  post(
    {
      slug: "jpg-png-webp-avif-heic-farki-hangisi-secilmeli",
      date: "2026-12-06",
      updated: "2026-12-06",
      readMinutes: 6,
      tags: { tr: ["Fotoğraf", "Dosya Türü", "JPG"], en: ["Photos", "File Types", "JPG"] },
      accent: "sky",
      tool: "/tools/resim-donusturucu",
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
        { t: "cta", title: "Resim Dönüştürücü", x: "Fotoğrafı JPG, PNG, WebP, AVIF, GIF, BMP, TIFF ya da ICO olarak kaydedin. Birden çok dosya ZIP olarak iner; işlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/resim-donusturucu" },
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
        { q: "Dosyam sunucuya yükleniyor mu?", a: "Hayır. Resim Dönüştürücü aracı dönüştürmeyi tarayıcınızda, cihazınızda yapar; fotoğraf internete gönderilmez." },
      ],
    },
    FOTO_EN["jpg-png-webp-avif-heic-farki-hangisi-secilmeli"],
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
      tool: "/tools/resim-donusturucu",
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
        { t: "cta", title: "Resim Dönüştürücü", x: "HEIC dosyasını tarayıcıda açıp JPG olarak kaydeder; fotoğraf cihazınızdan çıkmaz.", btn: "Aracı aç", tool: "/tools/resim-donusturucu" },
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
        { t: "tip", x: "Fotoğrafın nerede çekildiğini paylaşmak istemiyorsanız göndermeden önce «EXIF Görüntüleyici» aracıyla içinde konum olup olmadığına bakın; varsa «EXIF ve Konum Bilgisi Silme» ile temizleyin." },
      ],
      faq: [
        { q: "HEIC dosyası ne demek?", a: "iPhone'ların varsayılan fotoğraf türüdür. JPG'ye göre daha küçük dosya üretir ama her program ve form tanımaz." },
        { q: "HEIC'i JPG'ye çevirince kalite düşer mi?", a: "JPG kayıplı bir türdür; çok az ayrıntı atılır, normal kullanımda gözle fark edilmez. Araç görüntüyü her zaman en yüksek kalitede kaydeder." },
        { q: "Windows'ta HEIC neden açılmıyor?", a: "Windows bu türü kendiliğinden her sürümde açmayabilir; ek bileşen gerekebilir. JPG'ye çevirmek bu sorunu ortadan kaldırır." },
        { q: "iPhone'da fotoğraflar JPG olarak nasıl çekilir?", a: "Ayarlar > Kamera > Formatlar bölümünde «En Uyumlu» seçeneğini işaretleyin." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. Dönüştürme tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    FOTO_EN["heic-dosyasi-nasil-acilir-jpg-yapma"],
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
      tool: "/tools/resimden-yaziya-cevir",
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
        { t: "cta", title: "Resimden Yazıya Çevirme", x: "Resmin içindeki yazıyı okur, kopyalanabilir metne çevirir. Okuma cihazınızda yapılır; görsel sunucuya gönderilmez.", btn: "Aracı aç", tool: "/tools/resimden-yaziya-cevir" },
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
        { t: "p", x: "Resimden Yazıya Çevirme aracı okumayı tarayıcınızda yapar; görseliniz internete gönderilmez. Yalnızca ilk kullanımda dil dosyası indirilir." },
        { t: "h2", x: "Resim değil, PDF ise?" },
        { t: "p", x: "Taranmış bir PDF'in tamamını aranabilir ve seçilebilir hâle getirmek istiyorsanız resim aracı yerine PDF'in OCR aracı daha uygundur; sayfaların tamamını tek seferde işler." },
      ],
      faq: [
        { q: "Resimdeki yazı nasıl kopyalanır?", a: "Resmi Resimden Yazıya Çevirme aracına ekleyin, «Yazıyı oku»ya basın, sonra «Yazıyı kopyala»yı kullanın ya da TXT olarak indirin." },
        { q: "Hangi diller okunur?", a: "Türkçe ve İngilizce. Yazı net ve yeterince büyükse sonuç en iyisi olur; el yazısı güvenilir okunmaz." },
        { q: "Çıkan metinde hatalar olur mu?", a: "Olabilir; özellikle bulanık ya da küçük yazıda. Önemli metinlerde ve rakamlarda sonucu özgün resimle karşılaştırın." },
        { q: "Resmim sunucuya yükleniyor mu?", a: "Hayır. Okuma tarayıcınızda yapılır. İlk kullanımda yalnızca dil dosyası indirilir." },
        { q: "Ücretsiz mi?", a: "Evet, üyelik gerektirmez; telefon, tablet ve bilgisayarda tarayıcıda çalışır." },
      ],
    },
    FOTO_EN["resimden-yazi-cikarma-ocr-nasil-yapilir"],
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
      tool: "/tools/fotograflari-birlestirme",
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
        { t: "cta", title: "Fotoğrafları Birleştirme", x: "Birden çok fotoğrafı yan yana ya da alt alta tek görselde toplayın. Sırayı siz seçersiniz; işlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/fotograflari-birlestirme" },
        { t: "h2", x: "Boşluk ve dosya türü" },
        { t: "p", x: "Varsayılan hâliyle görseller bitişik birleşir. İsterseniz aralarına az ya da orta boşluk koyup boşluğun rengini seçebilirsiniz. Fotoğraflarda JPG dosyayı küçük tutar; yazı içeren ekran görüntülerinde PNG kayıpsızdır ve yazılar daha net kalır." },
        { t: "h2", x: "Farklı boyutlu fotoğraflar" },
        { t: "p", x: "Görseller aynı boyutta değilse araç onları ortak bir ölçüye getirir. Birbirine yakın boyutlarda kalite düşmez; çok farklı boyutlarda en küçüğün ölçüsüne indirmek yerine ortanca ölçü kullanılır, yani çok büyük görseller küçülür, çok küçük olanlar büyür. En iyi sonuç için baştan benzer boyutlu görseller kullanın." },
        { t: "h2", x: "Kolaj, PDF ya da birleştirme: hangisi?" },
        { t: "ul", items: [
          "Birkaç fotoğrafı sade bir şekilde tek görselde istiyorsanız: Fotoğrafları Birleştirme.",
          "Hazır yerleşim, köşe yuvarlatma ya da zemin rengiyle bir kolaj istiyorsanız: Fotoğraf Kolajı Yapma.",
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
    FOTO_EN["fotograflari-birlestirme-yan-yana-alt-alta"],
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
      tool: "/tools/exif-silme",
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
        { t: "cta", title: "EXIF ve Konum Bilgisi Silme", x: "Fotoğraftaki konum, cihaz ve zaman bilgisini paylaşmadan önce silin. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/exif-silme" },
        { t: "h2", x: "Bir daha olmasın: kaynakta kapatın" },
        { t: "p", x: "Telefonun kamera ayarlarından konum etiketlemesini kapatabilirsiniz; menünün adı ve yeri telefon modeline göre değişir. iPhone'da fotoğrafı paylaşırken paylaşım ekranındaki «Seçenekler» bölümünde konumu o paylaşım için kapatmak da mümkündür." },
        { t: "tip", x: "Silme işlemi yalnızca gönderdiğiniz kopyayı temizler. Özgün fotoğraf telefonda bilgisiyle birlikte kalır; bu bilgi arama ya da albüm düzenleme için işinize yarayabilir." },
        { t: "h2", x: "Kendi fotoğrafınızda bakmak için" },
        { t: "p", x: "Yalnızca görmek, silmek istemiyorsanız «EXIF Görüntüleyici» aracı bilgileri listeler ve rapor olarak indirmenizi sağlar. Birinden gelen bir fotoğrafın nerede çekildiğini merak ediyorsanız da buradan bakabilirsiniz; ancak bilgi her zaman bulunmaz." },
      ],
      faq: [
        { q: "Fotoğrafı paylaşınca konumum görünür mü?", a: "Birçok platform paylaşımda bu bilgiyi siler, ama her yerde böyle olmayabilir; e-posta ve bazı sitelerde dosya olduğu gibi gider. Emin olmak için önce silin." },
        { q: "EXIF silince fotoğrafın kalitesi düşer mi?", a: "JPG ve PNG'de piksel verisine dokunulmaz; kalite kaybı olmaz." },
        { q: "Ekran görüntüsünde konum olur mu?", a: "Genellikle olmaz. Yine de aracın gösterdiği bilgilere bakarak emin olabilirsiniz." },
        { q: "Eski fotoğraflarımdaki konum bilgisi geri gelir mi?", a: "Hayır. Temizlenmiş kopyada bilgi yoktur; özgün dosya ise telefonunuzda kalır." },
        { q: "Fotoğrafım sunucuya yükleniyor mu?", a: "Hayır. İşlem tarayıcınızda, cihazınızda yapılır; fotoğraf internete gönderilmez." },
      ],
    },
    FOTO_EN["fotograftan-konum-bilgisi-silme-exif"],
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
      tool: "/tools/resim-baski-kalitesi-kontrol",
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
          { title: "Fotoğrafı ekleyin", x: "Basılacak dosyayı «Resim Baskı Kalitesi Kontrolü» aracına bırakın." },
          { title: "Tabloya bakın", x: "10×15'ten 30×40'a hangi boyutta çok net, iyi, orta ya da bulanık çıkacağı gösterilir; dosyanın piksel ölçüsü, DPI'ı ve renk kipi de yazılır." },
          { title: "İsterseniz raporu indirin", x: "Metin dosyası olarak kaydedip baskı servisine ya da kendinize not olarak saklayın." },
        ] },
        { t: "cta", title: "Resim Baskı Kalitesi Kontrolü", x: "Fotoğrafın piksel sayısına göre hangi boyutta net basılacağını baskıdan önce görün. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/resim-baski-kalitesi-kontrol" },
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
    FOTO_EN["baski-icin-fotograf-cozunurlugu-dpi"],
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
      tool: "/tools/resim-buyutme",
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
        { t: "cta", title: "Resim Büyütme", x: "Küçük bir fotoğrafı 2, 3 ya da 4 kat büyütün; kenarlar keskin kalır. Yapay zekâ değildir, olmayan ayrıntıyı eklemez. İşlem cihazınızda yapılır.", btn: "Aracı aç", tool: "/tools/resim-buyutme" },
        { t: "h2", x: "Daha iyi sonuç için alternatifler" },
        { t: "ul", items: [
          "Özgün dosyayı bulun. Mesajlaşma uygulamasından gelen kopya küçültülmüştür; telefondaki ya da gönderenin elindeki asıl fotoğraf çok daha büyüktür.",
          "Mümkünse yeniden çekin ya da yeniden indirin; daha büyük bir sürümü olabilir.",
          "Baskı için önce «Resim Baskı Kalitesi Kontrolü» aracıyla fotoğrafın hangi boyutta kabul edilebilir çıkacağına bakın.",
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
    FOTO_EN["kucuk-fotografi-buyutme-bulanik-olmasin"],
  ),
];

/** Elle yazılmış Instagram slaytları (carouselCopy.mjs'e katılır). */
export const FOTO_CAROUSELS = {
  ...ARAC.carousels,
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
