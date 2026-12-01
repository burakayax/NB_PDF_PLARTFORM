/** Sunucudaki uzun belge kuralının eşi (api: ai.service.ts). Değerler orayla aynı olmalı. */
export const AI_UNIT_CHARS = 60_000;
export const AI_MAX_DOC_CHARS = 360_000;
export const AI_MAX_COMPARE_CHARS = 180_000;
/** Soru üretimi yalnız belgenin ilk bölümünü kullanır. */
export const AI_QUIZ_CHARS = 60_000;
/** Çeviride 1 hakkın karşılığı ve tek seferlik üst sınır. */
export const TRANSLATE_CHARS_PER_CREDIT = 20_000;
export const MAX_TRANSLATE_CHARS = 300_000;

/** Soru üretiminin hak bedeli (sunucudaki quizCreditCost ile aynı): uzun belgede 2 kat. */
export function quizCreditUnits(count: number, docChars: number): number {
  return (count > 10 ? 2 : 1) * (docChars > AI_QUIZ_CHARS ? 2 : 1);
}

/** Belge uzunluğuna göre düşülecek hak (en az 1). */
export function docCreditUnits(chars: number): number {
  return Math.max(1, Math.ceil(Math.min(chars, AI_MAX_DOC_CHARS) / AI_UNIT_CHARS));
}
