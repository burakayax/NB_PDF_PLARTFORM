/**
 * ARAÇ BULUCU — cümleden araca. Tamamı tarayıcıda çalışır; yazılan metin hiçbir yere gönderilmez.
 */
import { TOOLS } from "../toolCatalog";
import { normalizeSearch } from "../toolSearch";
import { NOT_OFFERED, PHRASES, STOP_WORDS, TOPICS, type NotOfferedId, type TopicId } from "./lexicon";
import { SITUATIONS } from "./situations";

export type FinderResult =
  | { kind: "tools"; ids: string[] }
  | { kind: "convert-ask"; ids: string[] }
  | { kind: "not-offered"; id: NotOfferedId; ids: string[] }
  | { kind: "advice"; id: string; ids: string[] }
  | { kind: "guess"; ids: string[] }
  | { kind: "topic"; id: TopicId }
  | { kind: "none" };

// ── Metni hazırlama ─────────────────────────────────────────────────────────

function prepare(text: string): string {
  return normalizeSearch(text)
    .replace(/i ?love ?pdf|small ?pdf|pdf ?24|adobe|acrobat|canva/g, " ")
    .replace(/[’'`´]/g, "") // "PDF'yi" → "pdfyi", "Word'e" → "worde"
    .replace(/\be[ -](imza|devlet|basvuru)/g, "e-$1")
    .replace(/[^a-z0-9\-/;]+/g, " ")
    .trim();
}

const tokenize = (text: string): string[] => prepare(text).split(" ").filter(Boolean);

/** Her aracın kendi adı (TR + EN) da bir ifadedir; yeni eklenen araç adıyla hemen bulunur. */
const ALL_PHRASES: Record<string, string[]> = Object.fromEntries(
  TOOLS.map((t) => [
    t.id,
    [...(PHRASES[t.id] ?? []), ...[t.tr.name, t.en.name].map((name) => tokenize(name).join(" "))],
  ]),
);

/** Sözlükte bilinen kökler: bunlardan biriyle başlayan kelime "yazım hatası" sayılmaz. */
const KNOWN_STEMS = [
  ...new Set(
    Object.values(PHRASES)
      .flat()
      .flatMap((p) => p.split(/[ |]/))
      .filter((w) => w.length >= 5 && !w.startsWith("=")),
  ),
];
const isKnownWord = (token: string): boolean => KNOWN_STEMS.some((stem) => token.startsWith(stem));

// ── Yazım hatası: tek harf eksik/fazla/yanlış ya da yan yana iki harf yer değiştirmiş ──
function oneEditApart(a: string, b: string): boolean {
  if (a === b) return true;
  const d = a.length - b.length;
  if (d > 1 || d < -1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (d === 0) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return d > 0 ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Kelimenin ifadedeki köke uyumu: 1 = tam kök, 0.7 = yazım hatasıyla, 0 = uymuyor. */
function wordFit(token: string, alt: string): number {
  if (alt.startsWith("=")) return token === alt.slice(1) ? 1 : 0;
  // 3 harf ve altı kökler başka kelimelerin içine kolay kaçar ("al" → "almanca").
  if (alt.length <= 2) return token === alt ? 1 : 0;
  if (token.startsWith(alt)) return 1;
  // Yazım hatası yalnız uzun köklerde ve ilk harf tutuyorsa hoş görülür.
  if (alt.length >= 5 && token[0] === alt[0] && !STOP_WORDS.has(token) && !isKnownWord(token)) {
    const n = alt.length;
    if ([n - 1, n, n + 1].some((len) => oneEditApart(token.slice(0, len), alt))) return 0.7;
  }
  return 0;
}

/** İfade cümlede geçiyorsa puanı; her kelime ayrı bir cümle kelimesine denk gelmelidir. */
function phraseScore(tokens: string[], phrase: string): number {
  const parts = phrase.split(" ");
  const used = new Set<number>();
  let score = 0;
  for (const part of parts) {
    let best = 0;
    let at = -1;
    for (const alt of part.split("|")) {
      for (let i = 0; i < tokens.length; i++) {
        if (used.has(i)) continue;
        const fit = wordFit(tokens[i]!, alt);
        // "pdf" her cümlede geçer; ayırt edici değildir.
        // Eşitlikte uzun kök kazanır: "imzalat", "imzala"dan belirgindir.
        const weighted = fit * (alt === "pdf" ? 0.4 : 1 + alt.length / 1000);
        if (weighted > best) {
          best = weighted;
          at = i;
        }
      }
    }
    if (at < 0) return 0;
    used.add(at);
    score += best;
  }
  // Çok kelimeli ifade daha belirgindir: "foto küçült", yalnız "küçült"ü geçer.
  return score + Math.max(0, parts.length - 1) * 0.75;
}

function bestScore(tokens: string[], phrases: string[]): number {
  let best = 0;
  let extra = 0;
  for (const p of phrases) {
    const s = phraseScore(tokens, p);
    if (s > best) {
      extra += best * 0.15;
      best = s;
    } else extra += s * 0.15;
  }
  return best + Math.min(extra, 0.6);
}

// ── Dönüştürme: yön önemlidir ("pdf'yi word yap" ≠ "word'ü pdf yap") ─────────

type Format = "pdf" | "word" | "excel" | "ppt" | "image" | "udf" | "html" | "text" | "markdown" | "rtf" | "odt" | "epub" | "tiff";

const FORMAT_STEMS: [Format, RegExp][] = [
  ["pdf", /^pdf/],
  ["word", /^(word|wort|docx|doc(?=$|ye|dan))/],
  ["excel", /^(excel|exel|xlsx?)/],
  ["ppt", /^(powerpoint|power|pptx?|sunum|slayt|slide)/],
  ["image", /^(jpe?g|jpg|png|resim|resm|foto|gorsel|image|picture|photo)/],
  ["udf", /^udf/],
  ["html", /^(html|website|webpage)/],
  ["text", /^(txt|metin|metn|text)/],
  ["markdown", /^(markdown|=md$|md$)/],
  ["rtf", /^rtf/],
  ["odt", /^odt/],
  ["epub", /^(epub|ekitap)/],
  ["tiff", /^tiff?/],
];

const CONVERSIONS: Record<string, string> = {
  "pdf>word": "pdf-to-word",
  "word>pdf": "word-to-pdf",
  "pdf>excel": "pdf-to-excel",
  "excel>pdf": "excel-to-pdf",
  "pdf>ppt": "pdf-to-ppt",
  "ppt>pdf": "ppt-to-pdf",
  "pdf>image": "pdf-to-image",
  "image>pdf": "image-to-pdf",
  "html>pdf": "html-to-pdf",
  "pdf>text": "pdf-to-text",
  "text>pdf": "txt-to-pdf",
  "markdown>pdf": "markdown-to-pdf",
  "pdf>markdown": "pdf-to-markdown",
  "rtf>pdf": "rtf-to-pdf",
  "odt>pdf": "odt-to-pdf",
  "epub>pdf": "epub-to-pdf",
  "pdf>epub": "pdf-to-epub",
  "tiff>pdf": "tiff-to-pdf",
  "udf>pdf": "udf-to-pdf",
  "pdf>udf": "pdf-to-udf",
  "word>udf": "word-to-udf",
  "udf>word": "udf-to-word",
  "image>udf": "image-to-udf",
  "tiff>udf": "image-to-udf",
};

const CONVERT_VERB = /^(cevir|ceviri|donustur|donusum|yap|kaydet|aktar|olustur|getir|convert|turn|save|make)/;
/** Bu fiiller varsa cümle dönüştürme değil, başka bir iş anlatır ("pdf'ten resim çıkar"). */
const OTHER_VERB = /^(extract|cikar|cikart|karsilastir|compare|highlight|mirror|watermark)/;

type Mention = { format: Format; at: number; role: "from" | "to" | null };

function formatMentions(tokens: string[]): Mention[] {
  const out: Mention[] = [];
  tokens.forEach((token, at) => {
    const hit = FORMAT_STEMS.find(([, re]) => re.test(token));
    if (!hit) return;
    const [format, re] = hit;
    if (out.some((m) => m.format === format)) return;
    const suffix = token.replace(re, "");
    let role: Mention["role"] = null;
    if (/(den|dan|ten|tan)$/.test(suffix)) role = "from"; // wordden, pdften, resimden
    else if (/^(e|a|ye|ya|i?ne|une|ine)$/.test(suffix) || /^(x|l)?[ea]$/.test(suffix)) role = "to"; // worde, pdfe, pdfye
    const prev = tokens[at - 1];
    const next = tokens[at + 1];
    if (next === "e" || next === "a" || next === "ye" || next === "ya") role = "to"; // "udf ye"
    if (prev === "to" || prev === "into") role = "to"; // "convert x to pdf"
    if (prev === "from" || next === "to" || next === "into") role = "from";
    out.push({ format, at, role });
  });
  return out;
}

function detectConversion(tokens: string[]): { id?: string; ask?: string[] } | null {
  if (tokens.some((t) => OTHER_VERB.test(t))) return null;
  const mentions = formatMentions(tokens);
  const hasVerb = tokens.some((t) => CONVERT_VERB.test(t) || t === "to");

  if (mentions.length >= 2) {
    let from = mentions.find((m) => m.role === "from");
    let to = mentions.find((m) => m.role === "to" && m !== from);
    // Ek yoksa Türkçe/İngilizce arama alışkanlığı: ilk yazılan kaynak, ikincisi hedef.
    if (!from) from = mentions.find((m) => m !== to);
    if (!to) to = mentions.find((m) => m !== from);
    if (!from || !to) return null;
    const id = CONVERSIONS[`${from.format}>${to.format}`];
    // Fiil de ek de yoksa yalnız çıplak "pdf word" gibi aramalar dönüştürme sayılır.
    const bare = tokens.every((t) => STOP_WORDS.has(t) || FORMAT_STEMS.some(([, re]) => re.test(t)));
    const marked = mentions.some((m) => m.role) || hasVerb || bare;
    return id && marked ? { id } : null;
  }

  if (mentions.length === 1 && hasVerb) {
    const only = mentions[0]!;
    // Tek biçim + "yap/çevir": "fotoğrafı pdf yap" iki biçimlidir; burada yalnız biri yazılmış.
    if (only.format === "pdf") {
      if (only.role === "to") return { ask: ["word-to-pdf", "image-to-pdf", "excel-to-pdf"] };
      const rest = tokens.filter((t) => !CONVERT_VERB.test(t) && !STOP_WORDS.has(t) && !t.startsWith("pdf"));
      if (rest.length === 0) return { ask: ["pdf-to-word", "pdf-to-excel", "pdf-to-image"] };
    }
  }
  return null;
}

// ── Tahmin: hiçbir ifade tutmadıysa araç adı/açıklamasıyla ortak kelime ara ──

const TOOL_WORDS = TOOLS.map((t) => ({
  id: t.id,
  words: tokenize(`${t.tr.name} ${t.tr.desc} ${t.en.name} ${t.en.desc}`).filter((w) => w.length >= 5 && !STOP_WORDS.has(w)),
}));

function guessTools(tokens: string[]): string[] {
  const useful = tokens.filter((t) => t.length >= 5 && !STOP_WORDS.has(t));
  return TOOL_WORDS.map(({ id, words }) => ({
    id,
    hits: useful.filter((t) => words.some((w) => w.slice(0, 5) === t.slice(0, 5))).length,
  }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3)
    .map((x) => x.id);
}

// ── Ana giriş ───────────────────────────────────────────────────────────────

const MIN_SCORE = 0.95;

// ── Panelden öğretilen kurallar: "bu cümle şu araca gitsin" ─────────────────
export type LearnedRule = { phrase: string; toolIds: string[] };
let learned: { phrase: string; ids: string[] }[] = [];

/** Sunucudan gelen kuralları hazırlar; silinmiş bir aracı gösteren kural atlanır. */
export function setLearnedRules(rules: LearnedRule[]): void {
  const known = new Set(TOOLS.map((t) => t.id));
  learned = rules
    .map((r) => ({ phrase: tokenize(r.phrase).join(" "), ids: r.toolIds.filter((id) => known.has(id)) }))
    .filter((r) => r.phrase && r.ids.length > 0);
}

export function findTools(text: string): FinderResult {
  const tokens = tokenize(text);
  if (tokens.length === 0) return { kind: "none" };

  // Patron'un öğrettiği kural her şeyden önce gelir.
  const taught = learned.map((r) => ({ r, score: phraseScore(tokens, r.phrase) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)[0];
  if (taught) return { kind: "tools", ids: taught.r.ids };

  for (const [id, entry] of Object.entries(NOT_OFFERED) as [NotOfferedId, (typeof NOT_OFFERED)[NotOfferedId]][]) {
    if (entry.phrases.some((p) => phraseScore(tokens, p) > 0)) return { kind: "not-offered", id, ids: entry.instead };
  }

  // Derdini anlatan cümle ("yazılar küçük") araç puanlamasından önce açıklamalı cevap alır.
  const situation = SITUATIONS.map((s) => ({ s, score: bestScore(tokens, s.phrases) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.s;
  if (situation) return { kind: "advice", id: situation.id, ids: situation.tools };

  const scores = new Map<string, number>();
  for (const [id, phrases] of Object.entries(ALL_PHRASES)) {
    const s = bestScore(tokens, phrases);
    if (s >= MIN_SCORE * 0.7) scores.set(id, s);
  }

  const conversion = detectConversion(tokens);
  if (conversion?.id) scores.set(conversion.id, (scores.get(conversion.id) ?? 0) + 3.2);

  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  const top = ranked[0]?.[1] ?? 0;

  if (conversion?.ask && top < 2) return { kind: "convert-ask", ids: conversion.ask };

  const topic = (Object.entries(TOPICS) as [TopicId, string[]][]).find(([, phrases]) =>
    phrases.some((p) => phraseScore(tokens, p) >= 1),
  )?.[0];
  // Araç anlatan cümle önceliklidir; yalnız gizlilik sorusu zayıf bir araç eşleşmesinin önüne geçer.
  if (topic && (top < MIN_SCORE || (topic === "privacy" && top < 2))) {
    return { kind: "topic", id: topic };
  }

  if (top < MIN_SCORE * 0.7) {
    const guess = guessTools(tokens);
    // Tek bir ortak kelime tesadüf olabilir; en az bir iş fiili/dosya sözcüğü de geçmeli.
    const aboutFiles = tokens.some((t) => /^(pdf|dosya|belge|evrak|sayfa|file|document|page)/.test(t));
    return guess.length && aboutFiles ? { kind: "guess", ids: guess } : { kind: "none" };
  }
  // En iyiye yakın olanlar "bunlar da olabilir" diye gösterilir; en çok 3.
  return { kind: "tools", ids: ranked.filter(([, s]) => s >= top * 0.6).slice(0, 3).map(([id]) => id) };
}
