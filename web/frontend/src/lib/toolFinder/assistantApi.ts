/**
 * Robotun sunucu bağlantısı: panelden öğretilmiş kuralları okur, anlayamadığı cümleyi deftere yazar.
 * İkisi de sessizdir — sunucu yanıt vermese bile robot kendi listesiyle çalışmaya devam eder.
 */
import { saasFetch } from "../../api/saasHttp";
import { setLearnedRules, type LearnedRule } from "./engine";

let loaded = false;

export async function loadLearnedRules(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const res = await saasFetch("/api/assistant/rules", { credentials: "omit" }, { timeoutMs: 6000 });
    if (!res.ok) return;
    const body = (await res.json()) as { rules?: LearnedRule[] };
    if (Array.isArray(body.rules)) setLearnedRules(body.rules);
  } catch {
    /* robot yerleşik listeyle çalışır */
  }
}

/** Yalnız anlaşılamayan cümle gider; kullanıcıyı tanıtan hiçbir şey eklenmez. */
export function reportMiss(text: string): void {
  void saasFetch(
    "/api/assistant/miss",
    { method: "POST", credentials: "omit", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) },
    { timeoutMs: 6000 },
  ).catch(() => undefined);
}
