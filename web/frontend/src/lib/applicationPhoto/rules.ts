/**
 * BAŞVURU FOTOĞRAFI — kurum kuralları (tek kaynak).
 *
 * KURAL: Bu dosyaya yalnızca DOĞRULANMIŞ bilgi yazılır. Üç güven düzeyi var:
 *  • "official"  — rakamlar kurumun kendi sayfasında yazıyor; `source` zorunlu.
 *  • "standard"  — yaygın fiziksel ölçü (mm); kurum ekranındaki/başvuru yerindeki
 *                  şart esastır. Kullanıcıya bu açıkça söylenir.
 *  • "screen"    — kurum piksel/KB sınırını yayımlamıyor (ya da biz okuyamadık).
 *                  Kullanıcı ekrandaki sınırı kendisi girer; BİZ RAKAM UYDURMAYIZ.
 *
 * Boyut birimi: 1 KB = 1000 bayt kabul edilir (üst sınırda güvenli taraf);
 * alt sınırda 1024. Böylece "240 KB" diyen bir portalın hangi tanımı kullandığı
 * fark etmez.
 */

export type Trust = "official" | "standard" | "screen";
export type RuleGroup = "visa" | "exam" | "public" | "career" | "school" | "custom";
export type PhotoFormat = "jpeg" | "png";
export type BgNeed = "light" | "white" | "any";

export type RuleSource = { url: string; label: string; checked: string };

export type AppPhotoRule = {
  id: string;
  group: RuleGroup;
  trust: Trust;
  tr: { name: string; desc: string; tips: string[] };
  en: { name: string; desc: string; tips: string[] };
  /** Kırpma oranı (en/boy). Serbest ekran modunda kullanıcı seçer. */
  aspect: number;
  /** Kesin çıktı pikseli — varsa araç tam bu ölçüyü üretir. */
  px?: { w: number; h: number };
  /** Piksel aralığı (kesin ölçü yoksa). */
  pxMin?: { w: number; h: number };
  pxMax?: { w: number; h: number };
  /** Fiziksel ölçü (mm) — bilgi ve 300 DPI hesabı için. */
  mm?: { w: number; h: number };
  /** Dosya boyutu sınırı (KB). */
  kb?: { min?: number; max?: number };
  format: PhotoFormat;
  /** Resmî kural ya da genel standart zemin şartı. */
  bg: BgNeed;
  /** Kuralda "kare olmalı" gibi açık bir ifade var mı. */
  mustBeSquare?: boolean;
  /** Baş boyu kılavuzu için yüksekliğin yüzdesi [min, max] — yalnızca kılavuz çizgisi. */
  headGuide?: [number, number];
  /** Kullanıcı ekrandaki sınırı girecek (trust === "screen"). */
  userLimits?: boolean;
  source?: RuleSource;
};

const CHECKED = "2026-11-23";
export const DPI = 300;
export const mmToPx = (mm: number): number => Math.round((mm / 25.4) * DPI);

export const RULES: AppPhotoRule[] = [
  // ── Vize ve pasaport (resmî, rakamlı) ───────────────────────────────────
  {
    // Değerler resmî sayfanın arama özetinden alındı; sayfa doğrudan okunamadı → "official" DEĞİL.
    id: "us-visa", group: "visa", trust: "standard", aspect: 1,
    px: { w: 600, h: 600 }, pxMin: { w: 600, h: 600 }, pxMax: { w: 1200, h: 1200 },
    kb: { max: 240 }, format: "jpeg", bg: "any", mustBeSquare: true, headGuide: [0.5, 0.69],
    tr: {
      name: "ABD vizesi (DS-160 dijital fotoğraf)",
      desc: "Kare, 600×600 piksel, JPEG, en çok 240 KB.",
      tips: [
        "Kare görüntü beklenir (yaygın bilgiye göre 600×600 ile 1200×1200 piksel arası); biz tam 600×600 üretiriz.",
        "Dosya JPEG olmalı ve 240 KB'ı aşmamalı; gerekirse sıkıştırırız.",
        "Bu değerleri resmî sayfayı doğrudan okuyarak teyit edemedik; başvurmadan önce resmî sayfadan kontrol edin.",
        "Zemin, poz ve gözlük kuralları için resmî sayfayı mutlaka okuyun.",
      ],
    },
    en: {
      name: "US visa (DS-160 digital photo)",
      desc: "Square, 600×600 pixels, JPEG, 240 KB or less.",
      tips: [
        "A square image is expected (commonly 600×600 to 1200×1200 pixels); we output exactly 600×600.",
        "The file must be JPEG and no larger than 240 KB; we compress as needed.",
        "We could not confirm these values by reading the official page directly; check the official page before you apply.",
        "Read the official page for background, pose and glasses rules.",
      ],
    },
    source: { url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html", label: "U.S. Department of State — Digital Image Requirements", checked: CHECKED },
  },
  {
    id: "uk-passport", group: "visa", trust: "official", aspect: 0.8,
    px: { w: 800, h: 1000 }, pxMin: { w: 600, h: 750 },
    kb: { min: 50, max: 10000 }, format: "jpeg", bg: "light", headGuide: [0.45, 0.62],
    tr: {
      name: "Birleşik Krallık pasaportu (dijital fotoğraf)",
      desc: "En az 600×750 piksel, 50 KB – 10 MB, düz açık zemin.",
      tips: [
        "Resmî sayfa: en az 600 piksel genişlik, 750 piksel yükseklik; dosya 50 KB ile 10 MB arasında.",
        "Düz, açık renkli bir zemin ve zeminle belirgin kontrast gerekir.",
        "Fotoğraf son 1 ay içinde çekilmiş olmalı; baş, omuzlar ve üst gövde görünsün (kırpmayı sistem yapar).",
      ],
    },
    en: {
      name: "UK passport (digital photo)",
      desc: "At least 600×750 pixels, 50 KB – 10 MB, plain light background.",
      tips: [
        "Official page: at least 600 pixels wide and 750 tall; file between 50 KB and 10 MB.",
        "A plain, light-coloured background in clear contrast with you.",
        "Taken within the last month; include head, shoulders and upper body (the system crops it).",
      ],
    },
    source: { url: "https://www.gov.uk/photos-for-passports", label: "GOV.UK — Get a passport photo: digital photos", checked: CHECKED },
  },
  {
    id: "in-evisa", group: "visa", trust: "official", aspect: 1,
    px: { w: 800, h: 800 }, kb: { min: 10, max: 1000 }, format: "jpeg", bg: "light", mustBeSquare: true, headGuide: [0.5, 0.7],
    tr: {
      name: "Hindistan e-vizesi",
      desc: "Kare, JPEG, 10 KB – 1 MB, düz açık veya beyaz zemin.",
      tips: [
        "Resmî sayfa: JPEG, en az 10 KB ve en çok 1 MB; yükseklik ile genişlik eşit olmalı.",
        "Saç tepesinden çene ucuna kadar tüm baş görünmeli ve çerçevenin ortasında olmalı.",
        "Zemin düz açık renk ya da beyaz; yüzde ve zeminde gölge olmamalı; kenarlık olmamalı.",
      ],
    },
    en: {
      name: "India e-Visa",
      desc: "Square, JPEG, 10 KB – 1 MB, plain light or white background.",
      tips: [
        "Official page: JPEG, 10 KB minimum and 1 MB maximum; height and width must be equal.",
        "The full head from top of hair to chin, centred in the frame.",
        "Plain light or white background, no shadows on face or background, no borders.",
      ],
    },
    source: { url: "https://indianvisaonline.gov.in/evisa/tvoa.html", label: "Indian e-Visa — photograph requirements", checked: CHECKED },
  },
  {
    // Değerler resmî sayfanın arama özetinden alındı; sayfa doğrudan okunamadı → "official" DEĞİL.
    id: "ca-pr-card", group: "visa", trust: "standard", aspect: 5 / 7,
    px: { w: 1000, h: 1400 }, pxMin: { w: 715, h: 1000 }, pxMax: { w: 2000, h: 2800 },
    kb: { max: 4000 }, format: "jpeg", bg: "any", headGuide: [0.45, 0.6],
    tr: {
      name: "Kanada daimi oturum kartı (çevrimiçi)",
      desc: "715×1000 – 2000×2800 piksel, JPEG, en çok 4 MB.",
      tips: [
        "IRCC sayfası çevrimiçi fotoğraf için 715×1000 ile 2000×2800 piksel arasını ve en çok 4 MB'ı belirtir.",
        "Bu ön ayar yalnızca daimi oturum kartı başvurusu içindir; Kanada'nın diğer başvurularının kuralları farklıdır.",
        "Bu değerleri resmî sayfayı doğrudan okuyarak teyit edemedik; başvurmadan önce resmî sayfadan kontrol edin.",
        "Poz, zemin ve ifade kuralları için resmî sayfaya bakın.",
      ],
    },
    en: {
      name: "Canada permanent resident card (online)",
      desc: "715×1000 – 2000×2800 pixels, JPEG, 4 MB or less.",
      tips: [
        "IRCC specifies 715×1000 to 2000×2800 pixels and 4 MB or less for the online photo.",
        "This preset is for the permanent resident card only; other Canadian applications use different rules.",
        "We could not confirm these values by reading the official page directly; check the official page before you apply.",
        "See the official page for pose, background and expression rules.",
      ],
    },
    source: { url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/permanent-residents/card/photos.html", label: "IRCC — Permanent resident photos", checked: CHECKED },
  },
  // ── Yaygın fiziksel ölçüler (kurum ekranı esas) ─────────────────────────
  {
    id: "tr-biyometrik", group: "public", trust: "standard", aspect: 50 / 60,
    mm: { w: 50, h: 60 }, px: { w: mmToPx(50), h: mmToPx(60) }, format: "jpeg", bg: "white", headGuide: [0.7, 0.8],
    tr: {
      name: "Biyometrik fotoğraf 50×60 mm (kimlik, pasaport, ehliyet)",
      desc: "Türkiye'de yaygın biyometrik vesikalık ölçüsü, 300 DPI.",
      tips: [
        "Ölçü yaygın standarttır; sistemlerin piksel veya KB sınırını yayımlamadığı durumlarda başvuru ekranındaki sınır esastır.",
        "Fotoğraf düz beyaz zeminli, renkli, nötr ifadeli ve rötuşsuz olmalıdır.",
        "Baskı için 300 DPI üzerinden hesaplanır; dijital yüklemede başvuru ekranındaki KB sınırını yukarıdaki «en fazla … KB» bölümüne girebilirsiniz.",
      ],
    },
    en: {
      name: "Biometric photo 50×60 mm (Turkish ID, passport, licence)",
      desc: "The common Turkish biometric size at 300 DPI.",
      tips: [
        "This is the common standard size; where a system does not publish pixel or KB limits, the limit on the application screen governs.",
        "Plain white background, colour, neutral expression, no retouching.",
        "Calculated at 300 DPI for print; for uploads, enter the KB limit shown on the application screen in the “max … KB” section above.",
      ],
    },
  },
  {
    id: "visa-35x45", group: "visa", trust: "standard", aspect: 35 / 45,
    mm: { w: 35, h: 45 }, px: { w: mmToPx(35), h: mmToPx(45) }, format: "jpeg", bg: "light", headGuide: [0.71, 0.8],
    tr: {
      name: "Vize ve pasaport 35×45 mm (Schengen ve birçok ülke)",
      desc: "Uluslararası yaygın 35×45 mm ölçü, 300 DPI.",
      tips: [
        "Birçok ülkede kullanılan yaygın ölçüdür; konsolosluğun veya başvuru merkezinin yükleme ekranındaki sınır esastır.",
        "Düz, açık renkli zemin ve nötr ifade beklenir.",
        "Yükleme boyutu sınırı varsa yukarıdaki «en fazla … KB» bölümüne girin; araç dosyayı o sınıra göre hazırlar.",
      ],
    },
    en: {
      name: "Visa and passport 35×45 mm (Schengen and many countries)",
      desc: "The widely used 35×45 mm size at 300 DPI.",
      tips: [
        "A common size in many countries; the limit on the consulate's or visa centre's upload screen governs.",
        "Plain light background and a neutral expression are expected.",
        "If there is an upload size limit, enter it in the “max … KB” section above.",
      ],
    },
  },
  {
    id: "classic-45x60", group: "school", trust: "standard", aspect: 45 / 60,
    mm: { w: 45, h: 60 }, px: { w: mmToPx(45), h: mmToPx(60) }, format: "jpeg", bg: "white", headGuide: [0.6, 0.74],
    tr: {
      name: "Klasik vesikalık 4,5×6 cm",
      desc: "Okul, kurum ve iş başvuru formlarında yaygın ölçü.",
      tips: [
        "Yaygın vesikalık ölçüsüdür; formu veren kurumun şartı esastır.",
        "Düz açık zemin, önden ve düz bakış önerilir.",
      ],
    },
    en: {
      name: "Classic ID photo 4.5×6 cm",
      desc: "A common size for school, institution and job forms.",
      tips: [
        "A common ID-photo size; the requirement of the institution issuing the form governs.",
        "Plain light background and a straight-on look are recommended.",
      ],
    },
  },
  {
    id: "cv-photo", group: "career", trust: "standard", aspect: 3 / 4,
    px: { w: 600, h: 800 }, format: "jpeg", bg: "any", headGuide: [0.42, 0.58],
    tr: {
      name: "CV fotoğrafı",
      desc: "CV'nizin fotoğraf alanı için dengeli ve hafif bir kadraj (3:4).",
      tips: [
        "Bu bir kurum şartı değil, CV için önerdiğimiz ölçüdür; 600×800 piksel çoğu şablonda net görünür.",
        "Yüz kadrajın üst üçte birine yakın, omuzlar görünür, düz bir zemin önerilir.",
      ],
    },
    en: {
      name: "CV photo",
      desc: "A balanced, light framing (3:4) for your CV's photo slot.",
      tips: [
        "This is our recommended size for a CV, not an institution rule; 600×800 px looks sharp in most templates.",
        "Keep the face near the upper third, shoulders visible, on a plain background.",
      ],
    },
  },
  // ── Başvuru ekranı sınırı kullanıcıdan (doğrulanamayan / yayımlanmayan) ──
  {
    id: "osym", group: "exam", trust: "screen", aspect: 3 / 4, userLimits: true, format: "jpeg", bg: "any", headGuide: [0.5, 0.7],
    tr: {
      name: "ÖSYM (YKS, KPSS, ALES, YDS, DGS…)",
      desc: "Boyut sınırını ÖSYM önceden yazmıyor; başvuru sayfasında yazıyorsa girebilirsiniz.",
      tips: [
        "ÖSYM başvuru kılavuzları fotoğrafın adayın fiziksel olarak tanınmasını sağlayacak nitelikte olmasını ister; kılavuzlarda piksel veya KB sınırı yazmaz.",
        "Yükleme sayfasında bir boyut sınırı görürseniz «Evet, sınırı biliyorum» deyip yazın; araç dosyayı ona göre hazırlar.",
        "Kimlik kartınızdaki fotoğrafı kullanma seçeneği varsa dosya yüklemenize gerek kalmayabilir.",
      ],
    },
    en: {
      name: "ÖSYM (YKS, KPSS, ALES, YDS, DGS…)",
      desc: "The limit is whatever the application screen states; enter it.",
      tips: [
        "ÖSYM application guides ask for a photo that allows the candidate to be recognised physically; they do not state pixel or KB limits.",
        "If you see a size limit on the upload page, choose «Yes, I know the limit» and type it; the tool prepares the file to match.",
        "If you can use the photo on your ID card, you may not need to upload a file at all.",
      ],
    },
    source: { url: "https://dokuman.osym.gov.tr/pdfdokuman/2026/GUY/bkilavuz14012026.pdf", label: "ÖSYM başvuru kılavuzu (2026)", checked: CHECKED },
  },
  {
    id: "kamu", group: "public", trust: "screen", aspect: 3 / 4, userLimits: true, format: "jpeg", bg: "any", headGuide: [0.5, 0.7],
    tr: {
      name: "e-Devlet ve kamu başvuruları (İŞKUR, SGK, personel alımı…)",
      desc: "Kurumdan kuruma değişir; başvuru sayfasında yazan sınırı girebilirsiniz.",
      tips: [
        "Her kurumun yükleme ekranı farklı olabilir; ekranda yazan KB ve piksel sınırını girin.",
        "Sınırı bulamazsanız yükleme hatası mesajı genellikle gerçek sınırı söyler.",
      ],
    },
    en: {
      name: "e-Government and public applications",
      desc: "The limit is whatever the application screen states.",
      tips: [
        "Each agency's upload screen may differ; enter the KB and pixel limit it shows.",
        "If you cannot find the limit, the upload error message usually states it.",
      ],
    },
  },
  {
    id: "okul", group: "school", trust: "screen", aspect: 3 / 4, userLimits: true, format: "jpeg", bg: "any", headGuide: [0.5, 0.7],
    tr: {
      name: "Üniversite, açık öğretim ve okul kayıtları",
      desc: "Okuldan okula değişir; kayıt sayfasında yazan sınırı girebilirsiniz.",
      tips: [
        "Okul ve üniversite sistemleri farklı sınırlar koyar; kayıt ekranında yazanı girin.",
        "Öğrenci kartı için çoğu okul vesikalık ölçü ister; bunun için «Klasik vesikalık» ön ayarını da deneyebilirsiniz.",
      ],
    },
    en: {
      name: "University, open education and school enrolment",
      desc: "The limit is whatever the enrolment screen states.",
      tips: [
        "Schools and universities set different limits; enter what the enrolment screen says.",
        "For student cards, many schools want an ID-photo size; you can also try the «Classic ID photo» preset.",
      ],
    },
  },
  {
    id: "vize-portali", group: "visa", trust: "screen", aspect: 35 / 45, userLimits: true, format: "jpeg", bg: "light", headGuide: [0.71, 0.8],
    tr: {
      name: "Vize portalları (VFS, iDATA, Çin çevrimiçi vizesi…)",
      desc: "Portaldan portala değişir; yükleme sayfasında yazan sınırı girebilirsiniz.",
      tips: [
        "Çoğu vize merkezi fotoğrafı kendi portalında ister; dosya sınırı ülkeye göre değişir.",
        "Portal ekranındaki KB ve piksel sınırını girin; ölçü için 35×45 oranı başlangıç olarak seçilidir.",
      ],
    },
    en: {
      name: "Visa portals (VFS, iDATA, China online visa…)",
      desc: "The limit is whatever the portal's upload screen states.",
      tips: [
        "Most visa centres want the photo on their own portal; file limits vary by country.",
        "Enter the KB and pixel limit from the portal screen; the 35×45 ratio is preselected as a starting point.",
      ],
    },
  },
  {
    id: "is-basvuru", group: "career", trust: "screen", aspect: 3 / 4, userLimits: true, format: "jpeg", bg: "any", headGuide: [0.42, 0.58],
    tr: {
      name: "İş başvurusu siteleri (Kariyer.net, Eleman.net, şirket formları…)",
      desc: "Siteden siteye değişir; yükleme sayfasında yazan sınırı girebilirsiniz.",
      tips: [
        "İş siteleri genellikle küçük, net bir portre ister; ekrandaki sınırı girin.",
        "CV'nize eklemek için fotoğrafı bitirince «CV'mde kullan» düğmesiyle CV Oluştur'a aktarabilirsiniz.",
      ],
    },
    en: {
      name: "Job sites (Kariyer.net, company forms…)",
      desc: "The limit is whatever the site's upload screen states.",
      tips: [
        "Job sites usually want a small, clear portrait; enter the limit shown.",
        "When finished, use «Use in my CV» to send the photo to the CV maker.",
      ],
    },
  },
  {
    id: "linkedin-cover", group: "career", trust: "official", aspect: 1584 / 396,
    px: { w: 1584, h: 396 }, kb: { max: 7999 }, format: "jpeg", bg: "any",
    tr: {
      name: "LinkedIn kapak görseli",
      desc: "1584×396 piksel, JPG veya PNG, 8 MB'dan küçük.",
      tips: [
        "LinkedIn yardım sayfası: JPG ya da PNG, 8 MB'dan küçük, 1584×396 piksel önerilir.",
        "Görsel bulanık görünürse daha büyük dosya boyutlu bir görsel seçin (LinkedIn'in önerisi).",
      ],
    },
    en: {
      name: "LinkedIn cover image",
      desc: "1584×396 pixels, JPG or PNG, under 8 MB.",
      tips: [
        "LinkedIn help: JPG or PNG, less than 8 MB, 1584×396 pixels recommended.",
        "If the image looks blurry, choose one with a larger file size (LinkedIn's advice).",
      ],
    },
    source: { url: "https://www.linkedin.com/help/linkedin/answer/a568217", label: "LinkedIn Yardım — kapak görseli", checked: CHECKED },
  },
  {
    id: "custom", group: "custom", trust: "screen", aspect: 3 / 4, userLimits: true, format: "jpeg", bg: "any",
    tr: {
      name: "Kendi sınırım (ekranda yazanı gireyim)",
      desc: "Herhangi bir site için boyut, oran ve KB sınırını kendiniz belirleyin.",
      tips: [
        "Başvuru ekranında yazan KB ve piksel değerlerini girin; araç dosyayı o sınıra göre hazırlar.",
        "Sınır bilinmiyorsa 100 KB ve 3:4 oranı çoğu form için iyi bir başlangıçtır; ama bu bir kural değil, denemedir.",
      ],
    },
    en: {
      name: "My own limit (I'll enter what the screen says)",
      desc: "Set size, ratio and KB limit yourself for any website.",
      tips: [
        "Enter the KB and pixel values shown on the application screen; the tool prepares the file to match.",
        "If you don't know the limit, 100 KB and a 3:4 ratio is a reasonable first try — but it is a try, not a rule.",
      ],
    },
  },
];

export const GROUP_LABEL: Record<RuleGroup, { tr: string; en: string }> = {
  exam: { tr: "Sınav başvuruları", en: "Exam applications" },
  public: { tr: "Kimlik ve kamu", en: "ID and public" },
  visa: { tr: "Vize ve pasaport", en: "Visa and passport" },
  school: { tr: "Okul ve üniversite", en: "School and university" },
  career: { tr: "İş ve kariyer", en: "Jobs and career" },
  custom: { tr: "Kendi sınırım", en: "My own limit" },
};

export const GROUP_ORDER: RuleGroup[] = ["exam", "public", "visa", "school", "career", "custom"];

/** Ekran-modu için hazır oran seçenekleri. */
export const ASPECT_CHOICES: { id: string; aspect: number; tr: string; en: string }[] = [
  { id: "3:4", aspect: 3 / 4, tr: "Dikey dikdörtgen (3:4)", en: "3:4 (portrait)" },
  { id: "4:5", aspect: 4 / 5, tr: "Dikey, biraz kısa (4:5)", en: "4:5 (portrait)" },
  { id: "1:1", aspect: 1, tr: "Kare", en: "1:1 (square)" },
  { id: "35:45", aspect: 35 / 45, tr: "Vize / Schengen boyu (35×45 mm)", en: "35×45 mm ratio" },
  { id: "50:60", aspect: 50 / 60, tr: "Biyometrik boy (50×60 mm)", en: "50×60 mm ratio" },
  { id: "45:60", aspect: 45 / 60, tr: "Vesikalık boy (45×60 mm)", en: "45×60 mm ratio" },
];

/** Ekran modunda hazır KB üst sınırı düğmeleri (rakamlar öneri değil, yaygın seçimler). */
export const KB_CHIPS = [20, 50, 100, 150, 200, 300, 500, 1000];

export function ruleById(id: string): AppPhotoRule | undefined {
  return RULES.find((r) => r.id === id);
}
