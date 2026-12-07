/**
 * Foto araçlarında TOPLU İŞLEM kuralı (memory: project_batch_is_pro).
 * Tek dosya herkese ücretsiz; çok dosyayı tek seferde (ZIP) işlemek Pro'ya aittir. İstisna yok
 * (HEIC'teki 5 dosyalık ücretsiz hak 2026-12-07'de Patron kararıyla kaldırıldı).
 * Dosyaları BİRLİKTE tek çıktıya çeviren araçlar (kolaj, birleştir, GIF, kontak sayfası, yazı okuma) toplu
 * işlem sayılmaz.
 * Dönen `process` = ücretsizde işlenecek dosya sayısı. Engellemez: ücretsizde ilk dosya yine işlenir.
 */
export function batchAllowance(o: { toolId: string; files: File[]; paid: boolean; multiple?: boolean; combine?: boolean }): { process: number; limited: boolean } {
  const n = o.files.length;
  if (!o.multiple || o.combine || o.paid || n < 2) return { process: n, limited: false };
  return { process: 1, limited: true };
}
