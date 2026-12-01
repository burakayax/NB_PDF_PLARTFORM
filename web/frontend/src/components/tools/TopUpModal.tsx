import { PRICES_HIDDEN, priceComingSoonLabel } from "../../lib/priceVisibility";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Loader2, Sparkles, X, Zap } from "lucide-react";
import type { Language } from "../../i18n/landing";
import { useSettings } from "../../hooks/useSettings";
import { fetchTopupPacks, topupGrant, type TopupPack } from "../../api/ai";
import { createTopupCheckout } from "../../api/payment";
import { launchIyzicoCheckout } from "../../lib/iyzicoLaunch";
import { estimateContractCredits } from "../../lib/aiCredits";
import { currentTeamPurchaseRole } from "../../lib/teamPurchase";
import { AiCreditHelp } from "./AiCreditBadge";
import { LegalDocumentBody, type LegalDocKey } from "../legal/LegalPage";
import { DISTANCE_SALES_DOCS_VERSION } from "../../content/legalVersion";

type Props = {
  language: Language;
  accessToken: string | null;
  /** Admin → test için kredi ekleyebilir (ödeme kapalıyken). */
  isAdmin?: boolean;
  /** Mevcut bonus kredi (gösterim). */
  bonus?: number;
  onClose: () => void;
  /** Kredi verildikten sonra (admin test) kotayı tazele. */
  onGranted?: () => void;
};

/** Tipik (≈50 sayfa) bir sözleşme denetiminin kredi bedeli — paket kartındaki "≈ N denetim" için. */
const TYPICAL_AUDIT = estimateContractCredits(125_000);

/** Paketin ne işe yaradığını anlatan örnek: küçük paketler AI işlemi; büyükler sözleşme denetimi + kalan AI işlemi. */
export function packExample(credits: number, tr: boolean): string {
  if (credits < TYPICAL_AUDIT) {
    return tr ? `≈ ${credits} AI işlemi (özet, sohbet, çeviri…)` : `≈ ${credits} AI operations (summary, chat, translation…)`;
  }
  const audits = Math.floor(credits / TYPICAL_AUDIT);
  const rest = credits - audits * TYPICAL_AUDIT;
  const restTr = rest > 0 ? ` + ${rest} AI işlemi` : "";
  const restEn = rest > 0 ? ` + ${rest} AI operations` : "";
  return tr
    ? `Örn. ${audits} detaylı sözleşme denetimi (50 sayfa)${restTr}`
    : `E.g. ${audits} detailed contract audit${audits > 1 ? "s" : ""} (50 pages)${restEn}`;
}

/** Ek AI kredisi (top-up) satın alma penceresi. Ödeme açılınca "Satın Al" aktif olur;
 * şimdilik "Yakında". Admin test için kredi ekleyebilir. */
export function TopUpModal({ language, accessToken, isAdmin, bonus, onClose, onGranted }: Props) {
  const tr = language === "tr";
  const { flags } = useSettings();
  const paymentsDisabled = flags?.featureFlags?.paymentsDisabled !== false;
  const teamRole = currentTeamPurchaseRole();
  const [packs, setPacks] = useState<TopupPack[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [noRefundAccepted, setNoRefundAccepted] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocKey | null>(null);
  const consented = termsAccepted && noRefundAccepted;
  const needsConsent = !paymentsDisabled && teamRole !== "employee";

  useEffect(() => { void fetchTopupPacks(accessToken).then(setPacks); }, [accessToken]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function adminAdd(p: TopupPack) {
    setBusy(p.id); setMsg(null);
    try {
      await topupGrant(p.id, accessToken);
      setMsg(tr ? `+${p.credits} kredi eklendi (test).` : `+${p.credits} credits added (test).`);
      onGranted?.();
    } catch { setMsg(tr ? "Eklenemedi." : "Failed."); }
    finally { setBusy(null); }
  }

  async function buy(p: TopupPack) {
    if (!accessToken || !consented) return;
    setBusy(p.id); setMsg(null);
    try {
      const session = await createTopupCheckout(accessToken, p.id, {
        termsAccepted,
        noRefundAccepted,
        documentVersion: DISTANCE_SALES_DOCS_VERSION,
      });
      launchIyzicoCheckout(session); // iyzico formuna/sayfasına yönlendirir
    } catch (e) {
      setMsg(e instanceof Error ? e.message : tr ? "Ödeme başlatılamadı." : "Couldn't start payment.");
      setBusy(null);
    }
  }

  // Para birimi: sunucunun gerçekte tahsil edeceği (fatura ülkesine göre). Gelmezse dile göre.
  const price = (p: TopupPack) => PRICES_HIDDEN ? priceComingSoonLabel(tr) : ((p.chargeCurrency ?? (tr ? "TRY" : "USD")) === "TRY" ? `${p.priceTRY.toLocaleString("tr-TR")} ₺` : `$${p.priceUSD}`);

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="relative max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.1] bg-[#0b1020] shadow-2xl">
        <button type="button" onClick={onClose} aria-label={tr ? "Kapat" : "Close"} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        <div className="border-b border-white/[0.06] bg-gradient-to-b from-fuchsia-500/[0.08] to-transparent px-6 py-5">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-indigo-600/25 text-fuchsia-200"><Zap className="h-5 w-5" /></span>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black text-white">{tr ? "Ek AI Kredisi" : "Extra AI Credits"}<AiCreditHelp language={language} /></h2>
              <p className="text-[12px] text-slate-400">{tr ? "Süresi dolmaz, ay sonunda sıfırlanmaz. Özet, sohbet, çeviri gibi araçlarda ve sözleşme hızlı taramasında aylık hakkın bitince kullanılır; detaylı sözleşme denetimi yalnızca krediyle çalışır." : "Never expires, never resets. Used by tools like summary, chat and translation and by the contract quick scan once your monthly allowance runs out; the detailed contract audit works only with credits."}</p>
            </div>
          </div>
          {typeof bonus === "number" && bonus > 0 && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[12px] font-semibold text-emerald-300"><Check className="h-3.5 w-3.5" />{tr ? `Mevcut bonus: ${bonus} kredi` : `Current bonus: ${bonus} credits`}</p>
          )}
        </div>

        <div className="space-y-2.5 p-5">
          {teamRole !== "self" && (
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-[13px] text-amber-300">
              {teamRole === "employee"
                ? tr
                  ? "Ekip üyeleri kredi satın alamaz. Krediyi paket sahibi ya da yönetici olarak belirlediği kişi alabilir."
                  : "Team members can't buy credits. Only the package owner or a manager they appoint can."
                : tr
                  ? "Aldığınız kredi ekibin ortak bakiyesine eklenir; fatura paket sahibine kesilir."
                  : "Credits you buy go to the team's shared balance; the invoice is issued to the package owner."}
            </p>
          )}
          {needsConsent && (
            <div className="space-y-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-[12.5px] leading-relaxed text-amber-200">
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-0.5" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
                <span>
                  {tr
                    ? "Ön Bilgilendirme Formu ile Mesafeli Satış Sözleşmesi'ni okudum, onaylıyorum. 18 yaşından büyüğüm ya da yasal temsilcimin iznine sahibim."
                    : "I have read and accept the Pre-Contract Information Form and the Distance Sales Agreement. I am over 18 or have my legal guardian's permission."}
                </span>
              </label>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-0.5" checked={noRefundAccepted} onChange={(e) => setNoRefundAccepted(e.target.checked)} />
                <span>
                  {tr
                    ? "Kredilerin hemen yüklenmesini istiyorum. Yüklendikten sonra cayma hakkımın sona ereceğini ve kredi paketinin iade edilmeyeceğini kabul ediyorum."
                    : "I want the credits added immediately. I accept that once they are added my right of withdrawal ends and the credit pack is not refundable."}
                </span>
              </label>
              <p className="flex flex-wrap gap-3 pl-6">
                {(["on-bilgilendirme", "mesafeli-satis"] as const).map((key) => (
                  <button key={key} type="button" className="font-semibold underline underline-offset-2" onClick={() => setLegalDoc(key)}>
                    {key === "on-bilgilendirme" ? (tr ? "Ön Bilgilendirme Formu" : "Pre-Contract Information Form") : tr ? "Mesafeli Satış Sözleşmesi" : "Distance Sales Agreement"}
                  </button>
                ))}
              </p>
              {!consented && <p className="pl-6 font-semibold">{tr ? "Satın almak için iki kutuyu da işaretleyin." : "Tick both boxes to buy."}</p>}
            </div>
          )}
          {teamRole !== "employee" && packs.map((p) => (
            <div key={p.id} className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${p.popular ? "border-fuchsia-400/40 bg-fuchsia-500/[0.06]" : "border-white/[0.08] bg-white/[0.02]"}`}>
              <div>
                <p className="flex items-center gap-2 text-[15px] font-bold text-white">
                  {p.credits} {tr ? "AI kredisi" : "AI credits"}
                  {p.popular && <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[11px] font-bold text-fuchsia-200">{tr ? "Popüler" : "Popular"}</span>}
                </p>
                <p className="text-[12px] text-slate-400">{price(p)}</p>
                <p className="mt-1 text-[12px] text-slate-300">{tr ? "Tüm AI araçlarında kullanılır" : "Works in every AI tool"}</p>
                <p className="mt-0.5 text-[12px] text-fuchsia-300/90">{packExample(p.credits, tr)}</p>
              </div>
              {paymentsDisabled ? (
                isAdmin ? (
                  <button type="button" onClick={() => void adminAdd(p)} disabled={busy === p.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-2 text-[13px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/20 disabled:opacity-50">
                    {busy === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{tr ? "Test için ekle" : "Add (test)"}
                  </button>
                ) : (
                  <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[13px] font-bold text-slate-400">{tr ? "Yakında" : "Coming soon"}</span>
                )
              ) : (
                <button type="button" onClick={() => void buy(p)} disabled={busy === p.id || !consented}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2 text-[13px] font-bold text-white transition hover:brightness-110 disabled:opacity-50">
                  {busy === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{tr ? "Satın Al" : "Buy"}
                </button>
              )}
            </div>
          ))}
          {msg && <p className="text-center text-[13px] font-semibold text-emerald-300">{msg}</p>}
          {paymentsDisabled && !isAdmin && (
            <p className="pt-1 text-center text-[12px] text-slate-400">{tr ? "Ödeme sistemi çok yakında açılıyor." : "Payments are coming very soon."}</p>
          )}
        </div>
      </div>
      {legalDoc && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0b1020] shadow-2xl">
            <div className="flex shrink-0 justify-end border-b border-white/[0.08] px-5 py-3">
              <button type="button" onClick={() => setLegalDoc(null)} className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-200">
                {tr ? "Metni kapat" : "Close text"}
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-left">
              <LegalDocumentBody language={language} documentKey={legalDoc} />
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
