import { isHeic } from "./imageEdit";

/** HEIC → JPG ücretsiz dosya sayısı (Patron kararı, 2026-11-23). */
export const FREE_HEIC_BATCH = 5;

/**
 * Foto araçlarında TOPLU İŞLEM kuralı (memory: project_batch_is_pro).
 * Tek dosya herkese ücretsiz; çok dosyayı tek seferde (ZIP) işlemek Pro'ya aittir.
 * Dosyaları BİRLİKTE tek çıktıya çeviren araçlar (kolaj, birleştir, GIF, kontak sayfası, yazı okuma) toplu
 * işlem sayılmaz. İstisna: Uzantı Değiştir'de yalnız HEIC dosyaları en fazla 5 adede kadar ücretsiz.
 * Dönen sayı = işlenecek dosya sayısı. Engellemez: ücretsizde ilk dosya yine işlenir.
 */
export function batchAllowance(o: { toolId: string; files: File[]; paid: boolean; multiple?: boolean; combine?: boolean }): { process: number; limited: boolean } {
  const n = o.files.length;
  if (!o.multiple || o.combine || o.paid || n < 2) return { process: n, limited: false };
  if (o.toolId === "gorsel-cevir" && n <= FREE_HEIC_BATCH && o.files.every(isHeic)) return { process: n, limited: false };
  return { process: 1, limited: true };
}
