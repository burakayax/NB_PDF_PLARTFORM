export type DeltaTone = "up" | "down" | "flat";
export type Delta = { tone: DeltaTone; text: string };

/** "Önceki döneme göre" değişim yazısı. Önceki dönem 0 ise yüzde hesaplanmaz. */
export function formatDelta(cur: number, prev: number, unit: "pct" | "abs" = "pct"): Delta {
  if (cur === prev) return { tone: "flat", text: "değişim yok" };
  const up = cur > prev;
  const diff = Math.abs(cur - prev);
  if (unit === "abs" || prev === 0) {
    return { tone: up ? "up" : "down", text: prev === 0 && unit === "pct" ? "yeni" : diff.toLocaleString("tr-TR") };
  }
  return { tone: up ? "up" : "down", text: `%${Math.round((diff / prev) * 100).toLocaleString("tr-TR")}` };
}

export const PERIOD_LABEL: Record<1 | 7 | 30, string> = { 1: "düne göre", 7: "önceki 7 güne göre", 30: "önceki 30 güne göre" };

/** Büyük sayıları kutuya sığdırmak için kısaltır (1,2 Mn). */
export function compactNumber(n: number): string {
  const a = Math.abs(n);
  if (a >= 1_000_000_000) return `${(n / 1_000_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} Mr`;
  if (a >= 1_000_000) return `${(n / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} Mn`;
  return Math.round(n).toLocaleString("tr-TR");
}
