/**
 * PDF → sayfa sayfa OKUNACAK metin (cihazda). Paragraflar, pdfToUdf'deki satır/paragraf gruplamasıyla kurulur;
 * her paragraf noktalamayla bitirilir ki ses motoru paragraf sonunda doğal bir duraksama yapsın.
 */
import { itemsToParagraphs, type TextItem } from "./pdfToUdf";

/** Bir paragrafı konuşma için bitirir: sonunda nokta/ünlem/soru yoksa nokta ekler. */
export function endParagraph(p: string): string {
  const t = p.trim();
  if (!t) return "";
  return /[.!?…:;]$/.test(t) ? t : `${t}.`;
}

/**
 * İki sütunlu sayfada satırlar sütunlar arasında atlayarak okunmasın diye metin parçalarını okuma sırasına
 * göre gruplar: önce sol sütun (yukarıdan aşağı), sonra sağ sütun. Sayfa genişliğince uzanan satırlar
 * (başlık, alt yazı) sütun gruplarını böler; her şerit kendi içinde sol-sağ okunur.
 *
 * Sütun saptanamazsa (tablo, form, tek sütun) tek grup döner ve davranış değişmez: ayırıcı boşluk, her iki
 * yanda da uzun metin satırları olan, hiçbir satırın üstünden geçmediği dikey bir bant olmalıdır.
 */
export function orderColumns(items: TextItem[]): TextItem[][] {
  const real = items.filter((i) => i.str.trim().length > 0);
  if (real.length < 10) return [real];
  const minX = Math.min(...real.map((i) => i.x));
  const maxX = Math.max(...real.map((i) => i.x + i.w));
  const span = maxX - minX;
  if (span <= 0) return [real];

  const wide = (i: TextItem) => i.w > span * 0.6;
  const narrow = real.filter((i) => !wide(i));
  if (narrow.length < 10) return [real];

  // Dar parçaların kapladığı aralıkları birleştir; aralarındaki boşluklar sütun ayırıcı adayıdır.
  const iv = narrow.map((i) => [i.x, i.x + i.w] as const).sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of iv) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  let gutter: [number, number] | null = null;
  for (let k = 1; k < merged.length; k++) {
    const g: [number, number] = [merged[k - 1]![1], merged[k]![0]];
    const centre = (g[0] + g[1]) / 2;
    const inMiddle = centre > minX + span * 0.25 && centre < minX + span * 0.75;
    if (inMiddle && g[1] - g[0] >= Math.max(8, span * 0.02) && (!gutter || g[1] - g[0] > gutter[1] - gutter[0])) gutter = g;
  }
  if (!gutter) return [real];
  const cut = (gutter[0] + gutter[1]) / 2;
  const left = narrow.filter((i) => i.x + i.w / 2 < cut);
  const right = narrow.filter((i) => i.x + i.w / 2 >= cut);
  const longLines = (arr: TextItem[]) => {
    const rows = new Set(arr.map((i) => Math.round(i.y / 3)));
    const chars = arr.reduce((n, i) => n + i.str.trim().length, 0);
    return rows.size >= 5 && chars / rows.size >= 25;
  };
  if (!longLines(left) || !longLines(right)) return [real];

  // Şeritler: sayfa genişliğindeki satırlar bölücüdür.
  const byTop = [...real].sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: TextItem[][] = [];
  let band: { l: TextItem[]; r: TextItem[] } = { l: [], r: [] };
  const flush = () => {
    if (band.l.length) groups.push(band.l);
    if (band.r.length) groups.push(band.r);
    band = { l: [], r: [] };
  };
  for (const it of byTop) {
    if (wide(it)) {
      flush();
      groups.push([it]);
    } else if (it.x + it.w / 2 < cut) band.l.push(it);
    else band.r.push(it);
  }
  flush();
  return groups;
}

/** Sayfanın metin parçalarından okunacak metin. */
export function pageSpeechText(items: TextItem[]): string {
  return orderColumns(items)
    .flatMap((g) => itemsToParagraphs(g))
    .map(endParagraph)
    .filter(Boolean)
    .join(" ");
}

export async function readPdfPageTexts(file: File): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  const worker = (await import("pdfjs-dist/build/pdf.worker.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const items: TextItem[] = [];
    for (const it of content.items) {
      const t = it as { str?: string; transform?: number[]; width?: number; height?: number };
      if (typeof t.str !== "string" || !t.transform) continue;
      items.push({ str: t.str, x: t.transform[4] ?? 0, y: t.transform[5] ?? 0, w: t.width ?? 0, h: t.height || Math.abs(t.transform[3] ?? 10) });
    }
    pages.push(pageSpeechText(items));
  }
  return pages;
}
