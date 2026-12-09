/** Tarayıcının kendisinin açtığı türler; HEIC/TIFF/SVG ayrı çeviriciden geçtiği için burada denetlenmez. */
const NATIVE = /^image\/(jpeg|jpg|png|webp|gif|bmp)$/i;

/**
 * Açılamayan (bozuk, yarım inmiş ya da aslında fotoğraf olmayan) dosyaları ayırır.
 * NEDEN: dosyayı olduğu gibi taşıyan araçlar bozuk dosyayı "başarılı" diye geri veriyor,
 * diğerleri ise yalnız "bir hata oluştu" diyordu.
 */
export async function splitDamaged(files: File[]): Promise<{ good: File[]; damaged: File[] }> {
  const good: File[] = [];
  const damaged: File[] = [];
  for (const file of files) {
    if (typeof createImageBitmap !== "function" || !NATIVE.test(file.type)) {
      good.push(file);
      continue;
    }
    try {
      (await createImageBitmap(file)).close?.();
      good.push(file);
    } catch {
      damaged.push(file);
    }
  }
  return { good, damaged };
}

export function damagedMessage(damaged: File[], tr: boolean): string {
  const names = damaged.map((f) => `«${f.name}»`).join(", ");
  return tr
    ? `${names} açılamadı. Dosya bozuk, yarım inmiş ya da aslında bir fotoğraf değil. Dosyayı yeniden indirip tekrar deneyin.`
    : `${names} could not be opened. The file is damaged, incomplete or not really a photo. Download it again and retry.`;
}
