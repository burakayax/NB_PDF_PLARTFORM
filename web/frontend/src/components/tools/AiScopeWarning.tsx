import { ToolText } from "../common/ToolName";
import { TriangleAlert } from "lucide-react";
import type { Language } from "../../i18n/landing";

/** Uzun belgede ücreti ve sınırı İŞLEMDEN ÖNCE söyleyen sarı uyarı. */
export type AiScopeKind =
  /** Belgenin tamamı okunur; birden çok hak düşer. */
  | "cost"
  /** Sohbette uzun belge: soru başına ücret. */
  | "chatCost"
  /** Belge üst sınırı aşıyor: işlem yapılamaz. */
  | "tooLong"
  | "compareTooLong"
  /** Gizlemede yapay zekâ taraması sınırı aşan kısmı kapsamaz. */
  | "redactTooLong"
  /** Soru üretimi yalnız ilk bölümden yapılır. */
  | "quizFirstPart"
  /** Taranmış belgede yalnız ilk sayfalar okunabildi. */
  | "scannedPages";

export function AiScopeWarning({ language, kind, units = 1 }: { language: Language; kind: AiScopeKind; units?: number }) {
  const tr = language === "tr";
  const text: Record<AiScopeKind, string> = {
    cost: tr
      ? `Uzun belge: tamamı okunur ve bu işlem ${units} hak harcar (her 60 bin karakter 1 hak).`
      : `Long document: it is read in full and this operation uses ${units} credits (1 per 60,000 characters).`,
    chatCost: tr
      ? `Uzun belge: tamamı okunur. İlk soru ${units} hak harcar; hemen ardından (yaklaşık 5 dakika içinde) sorulan sorular genellikle 1 hak harcar.`
      : `Long document: it is read in full. The first question uses ${units} credits; follow-ups asked within about 5 minutes usually use 1.`,
    tooLong: tr
      ? "Bu belge tek işlemde okunabilecek sınırı aşıyor (360 bin karakter, yaklaşık 120 sayfa). «PDF Böl» aracıyla parçalayıp parça parça işleyin."
      : "This document exceeds the single-operation limit (360,000 characters, about 120 pages). Split it and process each part.",
    compareTooLong: tr
      ? "Karşılaştırmada her belge en çok 180 bin karakter (yaklaşık 60 sayfa) olabilir. Belgeleri aynı bölümlerden bölüp parça parça karşılaştırın."
      : "Each document can be up to 180,000 characters (about 60 pages). Split both at the same sections and compare part by part.",
    redactTooLong: tr
      ? "Bu belge çok uzun: yapay zekâ taraması 360 bin karakteri aşan kısmı kapsamaz. Belgeyi bölün ya da kalan sayfaları kendiniz kontrol edin."
      : "This document is very long: the AI scan does not cover text beyond 360,000 characters. Split it or check the remaining pages yourself.",
    quizFirstPart: tr
      ? "Soru üretimi yalnız belgenin ilk 60 bin karakterinden (yaklaşık 20 sayfa) yapılır ve uzun belgede 2 kat hak harcar. Daha az hak için ya da başka bölümden soru için o bölümü ayırıp yükleyin."
      : "Questions are generated only from the first 60,000 characters (about 20 pages), and long documents cost double credits. To pay less, or to quiz another section, split it out first.",
    scannedPages: tr
      ? "Taranmış belgelerde en çok 120 sayfa okunur. Sonraki sayfalar işleme dahil değildir; belgeyi bölün."
      : "For scanned documents at most 120 pages are read. Later pages are not included; split the document.",
  };
  return (
    <p
      role="alert"
      className="mb-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-left text-[12px] leading-relaxed text-amber-300"
    >
      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      <span><ToolText text={text[kind]} /></span>
    </p>
  );
}
