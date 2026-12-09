/**
 * RAW (CR2, CR3, NEF, ARW, DNG, ORF, RW2, RAF…) dosyalarının İÇİNE GÖMÜLÜ tam boy JPEG önizlemesini çıkarır.
 * RAW'ı "geliştirmez": kameranın kendi işlediği JPEG'i alır. Gömülü JPEG genellikle tam çözünürlüğe yakındır.
 */

export const RAW_EXT = /\.(cr2|cr3|crw|nef|nrw|arw|srf|sr2|dng|orf|rw2|raf|pef|srw|3fr|erf|mrw|raw)$/i;

/** Başlangıçtan itibaren JPEG işaretlerini yürüyerek gerçek bitiş konumunu bulur (iç içe küçük resimleri atlar). */
function jpegEnd(b: Uint8Array, from: number): number {
  let p = from + 2;
  while (p + 4 <= b.length) {
    if (b[p] !== 0xff) return -1;
    const m = b[p + 1]!;
    if (m === 0xff) { p++; continue; }
    if (m === 0xd9) return p + 2;
    if (m === 0xda) {
      p += 2 + ((b[p + 2]! << 8) | b[p + 3]!);
      // Tarama verisi: FF 00 (dolgu) ve RSTn dışındaki ilk işarete kadar ilerle.
      while (p + 1 < b.length) {
        if (b[p] === 0xff) {
          const n = b[p + 1]!;
          if (n === 0x00 || (n >= 0xd0 && n <= 0xd7)) { p += 2; continue; }
          break;
        }
        p++;
      }
      continue;
    }
    if (m >= 0xd0 && m <= 0xd8) { p += 2; continue; }
    p += 2 + ((b[p + 2]! << 8) | b[p + 3]!);
  }
  return -1;
}

/** Dosya içindeki tüm JPEG adaylarını bulur, en büyüğünü döndürür (bulunamazsa null). */
export function extractLargestJpeg(bytes: Uint8Array): Uint8Array | null {
  let best: Uint8Array | null = null;
  let i = 0;
  while (i + 3 < bytes.length) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd8 && bytes[i + 2] === 0xff) {
      const end = jpegEnd(bytes, i);
      if (end > i) {
        if (end - i > 20_000 && (!best || end - i > best.length)) best = bytes.subarray(i, end);
        i = end;
        continue;
      }
    }
    i++;
  }
  return best ? best.slice() : null;
}
