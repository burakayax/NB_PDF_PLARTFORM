/**
 * ÜRETİLMİŞ SENARYOLAR — dosya türü × çekim eki × cümle kalıbı × yazım biçimi.
 * Dönüştürme araçlarında DOĞRU YÖN (ilk öneri) ve uzantı yazılınca ilgili araç şart.
 */
import { describe, expect, it } from "vitest";
import { findTools } from "../lib/toolFinder/engine";

type Form = { names: string[]; acc: string[]; dat: string[]; abl: string[]; en: string };
const FORMS: Record<string, Form> = {
  pdf: { names: ["pdf", "PDF dosyası"], acc: ["pdf'yi", "pdf'i", "pdf dosyasını"], dat: ["pdf'e", "pdfe", "pdf'ye", "pdf formatına"], abl: ["pdf'den", "pdften", "pdf'ten"], en: "pdf" },
  word: { names: ["word", "docx", "word dosyası", "word belgesi"], acc: ["word'ü", "docx'i", "word dosyasını", "word belgesini"], dat: ["word'e", "worde", "docx'e", "word formatına"], abl: ["word'den", "docx'ten", "word dosyasından"], en: "word" },
  excel: { names: ["excel", "xlsx", "excel dosyası"], acc: ["excel'i", "xlsx'i", "excel dosyasını"], dat: ["excel'e", "excele", "xlsx'e"], abl: ["excel'den", "xlsx'ten", "excel dosyasından"], en: "excel" },
  ppt: { names: ["powerpoint", "pptx", "sunum"], acc: ["powerpoint'i", "pptx'i", "sunumu"], dat: ["powerpoint'e", "pptx'e", "sunuma"], abl: ["powerpoint'ten", "pptx'ten", "sunumdan"], en: "powerpoint" },
  image: { names: ["jpg", "png", "resim", "fotoğraf"], acc: ["jpg'yi", "png'yi", "resmi", "fotoğrafı"], dat: ["jpg'ye", "png'ye", "resme", "fotoğrafa"], abl: ["jpg'den", "png'den", "resimden", "fotoğraftan"], en: "jpg" },
  udf: { names: ["udf", "uyap", "udf dosyası", "uyap dosyası"], acc: ["udf'yi", "uyap dosyasını", "udf dosyasını"], dat: ["udf'ye", "udfye", "udf formatına"], abl: ["udf'den", "uyap dosyasından", "udf dosyasından"], en: "udf" },
  html: { names: ["html", "html dosyası"], acc: ["html'i", "html dosyasını"], dat: ["html'e"], abl: ["html'den", "html dosyasından"], en: "html" },
  text: { names: ["txt", "txt dosyası"], acc: ["txt'yi", "txt dosyasını"], dat: ["txt'ye"], abl: ["txt'den", "txt dosyasından"], en: "txt" },
  markdown: { names: ["markdown", "md"], acc: ["markdown'ı", "md dosyasını"], dat: ["markdown'a"], abl: ["markdown'dan", "md'den"], en: "markdown" },
  rtf: { names: ["rtf", "rtf dosyası"], acc: ["rtf'yi", "rtf dosyasını"], dat: ["rtf'ye"], abl: ["rtf'den", "rtf dosyasından"], en: "rtf" },
  odt: { names: ["odt", "odt dosyası"], acc: ["odt'yi", "odt dosyasını"], dat: ["odt'ye"], abl: ["odt'den", "odt dosyasından"], en: "odt" },
  epub: { names: ["epub", "e-kitap"], acc: ["epub'ı", "e-kitabı"], dat: ["epub'a", "e-kitaba"], abl: ["epub'tan", "e-kitaptan"], en: "epub" },
  tiff: { names: ["tiff", "tif"], acc: ["tiff'i", "tif dosyasını"], dat: ["tiff'e"], abl: ["tiff'ten", "tif dosyasından"], en: "tiff" },
};

const PAIRS: [string, string, string][] = [
  ["pdf", "word", "pdf-to-word"], ["word", "pdf", "word-to-pdf"], ["pdf", "excel", "pdf-to-excel"], ["excel", "pdf", "excel-to-pdf"],
  ["pdf", "ppt", "pdf-to-ppt"], ["ppt", "pdf", "ppt-to-pdf"], ["pdf", "image", "pdf-to-image"], ["image", "pdf", "image-to-pdf"],
  ["html", "pdf", "html-to-pdf"], ["pdf", "text", "pdf-to-text"], ["text", "pdf", "txt-to-pdf"], ["markdown", "pdf", "markdown-to-pdf"],
  ["pdf", "markdown", "pdf-to-markdown"], ["rtf", "pdf", "rtf-to-pdf"], ["odt", "pdf", "odt-to-pdf"], ["epub", "pdf", "epub-to-pdf"],
  ["pdf", "epub", "pdf-to-epub"], ["tiff", "pdf", "tiff-to-pdf"], ["udf", "pdf", "udf-to-pdf"], ["pdf", "udf", "pdf-to-udf"],
  ["word", "udf", "word-to-udf"], ["udf", "word", "udf-to-word"], ["image", "udf", "image-to-udf"], ["tiff", "udf", "image-to-udf"],
];

const pick = <T,>(list: T[], i: number): T => list[i % list.length]!;

function sentences(from: string, to: string): string[] {
  const F = FORMS[from]!;
  const T = FORMS[to]!;
  return [
    `${pick(F.acc, 0)} ${pick(T.dat, 0)} çevirmek istiyorum`,
    `${pick(F.abl, 0)} ${pick(T.dat, 1)} dönüştürmem lazım`,
    `${pick(F.names, 2)} var ${pick(T.dat, 2)} çevirmem gerekiyor`,
    `${pick(F.names, 1)} dosyasını ${pick(T.names, 0)} yapmak istiyorum`,
    `${pick(F.names, 0)} ${pick(T.names, 1)} çevirme`,
    `elimde ${pick(F.names, 3)} var ${pick(T.names, 0)} olarak kaydetmek istiyorum`,
    `${pick(F.acc, 1)} ${pick(T.dat, 3)} nasıl çeviririm`,
    `${pick(F.abl, 2)} ${pick(T.dat, 0)} çevirici`,
    `${pick(F.names, 0)} ${pick(T.names, 0)} dönüştür`,
    `convert ${F.en} to ${T.en}`,
    `${F.en} to ${T.en}`,
    `i want to turn my ${F.en} file into ${T.en}`,
    `${pick(F.acc, 2)} ${pick(T.dat, 1)} çevir`,
    `${pick(F.abl, 1)} ${pick(T.dat, 2)} dönüştürmek`,
  ];
}

const cases = PAIRS.flatMap(([f, t, id]) => sentences(f, t).map((s) => [id, s] as const));

describe("dönüştürme yönü — üretilmiş cümleler", () => {
  it.each(cases)("%s ← %s", (id, text) => {
    const r = findTools(text);
    const ids = "ids" in r ? r.ids : [];
    // image>udf ve tiff>udf aynı araç; diğerlerinde DOĞRU YÖN ilk öneri olmalı.
    expect(ids[0], JSON.stringify(r)).toBe(id);
  });
});

const EXT: Record<string, string[]> = {
  udf: ["udf-to-pdf", "udf-viewer"], docx: ["word-to-pdf", "pdf-to-word"], doc: ["word-to-pdf", "pdf-to-word"], xlsx: ["excel-to-pdf", "pdf-to-excel"],
  xls: ["excel-to-pdf", "pdf-to-excel"], pptx: ["ppt-to-pdf", "pdf-to-ppt"], ppt: ["ppt-to-pdf", "pdf-to-ppt"], jpg: ["image-to-pdf", "pdf-to-image"],
  jpeg: ["image-to-pdf", "pdf-to-image"], png: ["image-to-pdf", "pdf-to-image"], tiff: ["tiff-to-pdf"], tif: ["tiff-to-pdf"], html: ["html-to-pdf"],
  txt: ["txt-to-pdf", "pdf-to-text"], md: ["markdown-to-pdf"], rtf: ["rtf-to-pdf"], odt: ["odt-to-pdf"], epub: ["epub-to-pdf", "pdf-to-epub"],
  uyap: ["udf-to-pdf", "udf-viewer"], word: ["word-to-pdf", "pdf-to-word"], excel: ["excel-to-pdf", "pdf-to-excel"], powerpoint: ["ppt-to-pdf", "pdf-to-ppt"],
};
const EXT_FORMS = (e: string) => [e, e.toUpperCase(), `.${e}`, `${e} dosyası`, `${e} dosyası nedir`, `${e} formatı`, `${e} uzantılı dosya`, `${e} dosyam var`, `${e} dosyasıyla ne yapabilirim`];
const extCases = Object.entries(EXT).flatMap(([e, ids]) => EXT_FORMS(e).map((s) => [ids, s] as const));

describe("uzantı yazılınca ilgili araçlar önerilir", () => {
  it.each(extCases)("%j ← %s", (ids, text) => {
    const r = findTools(text);
    const got = "ids" in r ? r.ids : [];
    expect(got, JSON.stringify(r)).toEqual(expect.arrayContaining([...ids]));
  });
});

describe("yazım varyasyonları", () => {
  const base: [string, string][] = [["udf-to-pdf", "uyap dosyasını pdfe çevirmem lazım"], ["pdf-to-word", "pdfyi wordee cevirmek istiyorum"], ["merge", "pdf leri birlestirmek istiyorm"], ["compress", "pdf boyutunu kucultmek istiyorum"], ["split", "pdf yi bolmek istiyorum"]];
  it.each(base)("%s ← %s", (id, text) => {
    const r = findTools(text);
    expect("ids" in r ? r.ids : []).toContain(id);
    expect(findTools(text.toUpperCase()).kind).toBe(r.kind);
    expect(findTools("   " + text + "  !!!  ").kind).toBe(r.kind);
  });
});

// ── İş ifadesi × konuşma kalıbı × Türkçe harfsiz yazım ───────────────────────────
const ACTIONS: Record<string, string[]> = {
  merge: ["pdf dosyalarını birleştirmek", "belgeleri tek dosya yapmak", "birkaç pdf'i bir araya getirmek"],
  split: ["pdf'i parçalara ayırmak", "sayfaları ayrı ayrı almak", "belgeden belli sayfaları çıkarıp ayırmak"],
  compress: ["pdf boyutunu küçültmek", "dosyayı sıkıştırmak", "pdf'in mb'ını düşürmek"],
  "delete-pages": ["pdf'ten sayfa silmek", "belgeden gereksiz sayfaları kaldırmak"],
  "rotate-pdf": ["pdf sayfalarını döndürmek", "ters duran sayfaları düzeltmek"],
  "organize-pdf": ["sayfa sırasını değiştirmek", "pdf sayfalarını yeniden sıralamak"],
  encrypt: ["pdf'e şifre koymak", "belgeyi parolayla korumak"],
  "unlock-pdf": ["pdf'in şifresini kaldırmak", "şifreli pdf'i açmak"],
  watermark: ["pdf'e filigran eklemek", "belgeye logo basmak"],
  "page-numbers": ["pdf'e sayfa numarası eklemek", "sayfaları numaralandırmak"],
  "pdf-imzala": ["pdf'i imzalamak", "belgeye imza eklemek"],
  "pdf-duzenle": ["pdf içindeki yazıyı değiştirmek", "pdf'te metni düzenlemek"],
  "extract-images": ["pdf içindeki resimleri çıkarmak", "belgedeki fotoğrafları almak"],
  "taranmis-pdf-ocr": ["taranmış pdf'teki yazıyı okutmak", "taranan belgeden metin çıkarmak"],
  "belge-tara": ["telefonla belge taramak", "kamerayla evrak taramak"],
  "pdf-ozetle": ["pdf'in özetini çıkarmak", "uzun belgeyi özetlemek"],
  "pdf-ceviri": ["pdf'i ingilizceye çevirmek", "belgeyi başka dile çevirmek"],
  "grayscale-pdf": ["pdf'i siyah beyaz yapmak", "belgeyi gri tonlamaya çevirmek"],
  "form-doldur": ["pdf formunu doldurmak", "başvuru formunu bilgisayarda doldurmak"],
  "pdf-sesli-oku": ["pdf'i sesli dinlemek", "belgeyi sese çevirmek"],
  "repair-pdf": ["bozuk pdf'i onarmak", "açılmayan pdf'i kurtarmak"],
  "cv-olustur": ["özgeçmiş hazırlamak", "cv oluşturmak"],
  "pdf-karsilastir": ["iki pdf'i karşılaştırmak", "iki sürüm arasındaki farkı görmek"],
  "resize-pdf": ["pdf sayfa boyutunu değiştirmek", "sayfaları a4 yapmak"],
  "pdf-yorumla": ["pdf'te metni vurgulamak", "belgeye not eklemek"],
  "hassas-veri-gizle": ["pdf'te kimlik numarasını karartmak", "belgedeki iban'ı gizlemek"],
  "kimlik-karti-tek-sayfa": ["kimliğin ön ve arka yüzünü tek sayfaya koymak", "kimlik fotokopisi çıkarmak"],
  "gorsel-sikistir": ["resmi sıkıştırmak", "fotoğrafın boyutunu küçültmek"],
  "e-basvuru-uyumluluk": ["pdf'in başvuru sistemine uygun olup olmadığını kontrol etmek"],
  "dilekce-sablonlari": ["dilekçe yazmak", "hazır dilekçe şablonu kullanmak"],
};
const TEMPLATES = [(a: string) => `${a} istiyorum`, (a: string) => `${a} lazım`, (a: string) => `${a} nasıl yapılır`, (a: string) => `${a} yapabilir miyim`, (a: string) => `bana ${a} için bir araç lazım`, (a: string) => a, (a: string) => `merhaba, ${a} istiyorum, yardımcı olur musunuz`];
const ascii = (t: string) => t.replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u");
const actionCases = Object.entries(ACTIONS).flatMap(([id, list]) =>
  list.flatMap((a) => TEMPLATES.flatMap((t, i) => (i % 2 === 0 ? [[id, t(a)], [id, ascii(t(a))]] : [[id, t(a)]]) as [string, string][])),
);

describe("iş ifadeleri × konuşma kalıpları × harfsiz yazım", () => {
  it.each(actionCases)("%s ← %s", (id, text) => {
    const r = findTools(text);
    expect("ids" in r ? r.ids : [], JSON.stringify(r)).toContain(id);
  });
});
