import { useState } from "react";
import { unlockAiRefundHold, type AiQuota } from "../../api/ai";
import type { Language } from "../../i18n/landing";

/** İlk 7 gün yapay zekâ sınırı: ne zaman açılacağı ve (onayla) hemen açma. */
export function AiHoldNote({
  hold,
  language,
  accessToken,
  onUnlocked,
}: {
  hold: NonNullable<AiQuota["hold"]>;
  language: Language;
  accessToken: string | null;
  onUnlocked?: (quota: AiQuota) => void;
}) {
  const tr = language === "tr";
  const [asking, setAsking] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = new Date(hold.unlocksAt).toLocaleDateString(tr ? "tr-TR" : "en-US", { day: "numeric", month: "long" });

  async function unlock() {
    setBusy(true);
    setError("");
    try {
      const quota = await unlockAiRefundHold(accessToken);
      onUnlocked?.(quota);
    } catch (e) {
      setError(e instanceof Error ? e.message : tr ? "İşlem tamamlanamadı." : "Could not complete.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span role="note" className="block w-full basis-full rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-left text-[12px] leading-relaxed text-amber-200">
      <span className="block">
        {tr
          ? `İlk 7 gün aylık hakkınızın bir kısmı açık. Kalan ${hold.lockedUnits} hak ${date} tarihinde kendiliğinden açılır.`
          : `Part of your monthly allowance is open for the first 7 days. The other ${hold.lockedUnits} unlock automatically on ${date}.`}
      </span>
      {onUnlocked && !asking && (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[12px] font-bold text-amber-100 hover:bg-amber-500/25"
        >
          {tr ? "Tamamını şimdi aç" : "Unlock all now"}
        </button>
      )}
      {asking && (
        <span className="mt-2 block">
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-500" />
            <span>
              {tr
                ? "Yapay zekâ hakkımın tamamının hemen açılmasını istiyorum; bu paket ödemesi için 7 günlük iade garantisinden vazgeçtiğimi kabul ediyorum."
                : "I want my full AI allowance now, and I accept that I give up the 7-day refund guarantee for this plan payment."}
            </span>
          </label>
          <span className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!accepted || busy}
              onClick={() => void unlock()}
              className="rounded-lg bg-amber-500 px-3 py-1 text-[12px] font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? (tr ? "Açılıyor…" : "Unlocking…") : tr ? "Onayla ve aç" : "Confirm and unlock"}
            </button>
            <button
              type="button"
              onClick={() => { setAsking(false); setAccepted(false); setError(""); }}
              className="rounded-lg border border-white/15 px-3 py-1 text-[12px] text-slate-200"
            >
              {tr ? "Vazgeç" : "Cancel"}
            </button>
          </span>
        </span>
      )}
      {error && <span role="alert" className="mt-1.5 block text-red-300">{error}</span>}
    </span>
  );
}
