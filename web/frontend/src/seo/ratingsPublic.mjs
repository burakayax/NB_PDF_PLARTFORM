/**
 * Araç puanları HERKESE AÇIK mı? (Patron kararı, 2026-12-02: HAYIR.)
 *
 * false iken: sayfada ortalama/oy sayısı görünmez, Google'a yıldız (aggregateRating) gitmez.
 * Puan toplama ve yönetim paneli çalışmaya devam eder. Geri açmak için true yapın VE sunucuda
 * PUBLIC_TOOL_RATINGS=1 verin; ikisi birlikte açılmazsa yıldız görünmez (güvenli taraf).
 */
export const PUBLIC_RATINGS_ENABLED = false;
