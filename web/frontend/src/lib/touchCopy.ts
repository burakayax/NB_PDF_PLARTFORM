/** Dokunmatik (kaba işaretçi) cihaz mı? Orada sürükle-bırak yok; metin "seç" demeli. */
export function isCoarsePointer(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  } catch {
    return false;
  }
}

/** Telefon mu? Dokunmatik VE kısa kenarı dar ekran (tabletler dışarıda kalır). */
export function isPhone(): boolean {
  try {
    return isCoarsePointer() && Math.min(window.screen.width, window.screen.height) < 600;
  } catch {
    return false;
  }
}

/**
 * "…buraya sürükle" / "Drag … here" yükleme metnini dokunmatik cihazda "…seç" / "Choose …" yapar.
 * Masaüstünde metni olduğu gibi bırakır.
 */
export function touchifyDropText(text: string): string {
  if (!isCoarsePointer()) return text;
  return text
    .replace(/ buraya sürükle( veya seç)?/i, " seç")
    .replace(/^Drag (your |the )?(.+?) here( or browse)?$/i, (_m, _a, what) => `Choose your ${what}`);
}
