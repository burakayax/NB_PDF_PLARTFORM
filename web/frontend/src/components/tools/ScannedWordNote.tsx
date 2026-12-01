import type { Language } from "../../i18n/landing";

/** Aslına benzeyen Word bu sayfa sayısına kadar verilir (sunucudaki sınırla aynı: src/pdf_hybrid_scan.py). */
export const SCANNED_LOOK_MAX_PAGES = 50;

/** Taranmış PDF'ten Word'e: kullanıcı hangi çıktıyı alacağını dönüştürmeden önce bilsin. */
export function ScannedWordNote({ language, pages }: { language: Language; pages: number }) {
  const tr = language === "tr";
  const long = pages > SCANNED_LOOK_MAX_PAGES;
  const text = long
    ? tr
      ? `Taranmış belgeniz ${pages} sayfa. Sayfanın aslına benzeyen görünümü en fazla ${SCANNED_LOOK_MAX_PAGES} sayfalık belgelerde korunur; bu belgede yazılar düzenlenebilir metin olarak, sade bir yerleşimle verilir. Aslına benzer görünüm istiyorsanız PDF'i en fazla ${SCANNED_LOOK_MAX_PAGES} sayfalık parçalara bölüp her birini ayrı dönüştürün. Uzun belgelerde işlem birkaç dakikadan uzun sürebilir.`
      : `Your scanned document has ${pages} pages. The original-like layout is kept for documents of up to ${SCANNED_LOOK_MAX_PAGES} pages; for this one you get editable text with a simple layout. For the original-like layout, split the PDF into parts of at most ${SCANNED_LOOK_MAX_PAGES} pages and convert each one. Long documents can take more than a few minutes.`
    : tr
      ? `Taranmış belgelerde (en fazla ${SCANNED_LOOK_MAX_PAGES} sayfa, bütün sayfalar aynı boyutta) sayfanın aslına benzeyen görünümü korumaya çalışırız. Sayfa sayısı arttıkça işlem birkaç dakika sürebilir.`
      : `For scanned documents (up to ${SCANNED_LOOK_MAX_PAGES} pages, all the same size) we try to keep the original-like layout. With more pages the conversion can take a few minutes.`;
  return (
    <div role="note" className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-200">
      {text}
    </div>
  );
}
