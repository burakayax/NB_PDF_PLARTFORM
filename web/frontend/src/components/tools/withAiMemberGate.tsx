import { useEffect, useRef, useState, type ComponentType } from "react";
import { Loader2, Lock } from "lucide-react";
import type { Language } from "../../i18n/landing";
import { fetchAiQuota, type AiQuota } from "../../api/ai";
import { TopUpModal } from "./TopUpModal";
import { AiHoldNote } from "./AiHoldNote";

type GateProps = { language: Language; accessToken: string | null; onLogin: () => void; onUpgrade: () => void; comingSoon?: boolean };

export const hasNoAiRight = (q: AiQuota | null): boolean => !!q && !q.unlimited && (q.remaining ?? 0) <= 0;

const CARD = "mx-auto w-full max-w-2xl rounded-3xl border border-fuchsia-400/25 bg-fuchsia-500/[0.06] p-8 text-center";
const PRIMARY = "rounded-2xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white";

function LockIcon() {
  return (
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-200 ring-1 ring-fuchsia-400/30">
      <Lock className="h-6 w-6" />
    </div>
  );
}

/**
 * YAPAY ZEKÂ KAPISI
 *  • Misafir: araç hiç açılmaz, üyelik kartı çıkar.
 *  • Hakkı bitmiş üye: araç (cihazda çalışan adımları dahil) açılmaz, hak kartı çıkar.
 * Hak yalnız araç AÇILIRKEN sorulur: kullanım sırasında son hak harcanırsa ekrandaki sonuç kaybolmaz.
 * Asıl koruma sunucudadır. `checkRight: false` → kendi kredi kuralı olan araç (Sözleşme Denetçisi:
 * daha önce ödenmiş incelemenin sonucuna dönülebilmeli).
 */
export function withAiMemberGate<P extends GateProps>(Tool: ComponentType<P>, { checkRight = true }: { checkRight?: boolean } = {}) {
  return function AiMemberGate(props: P) {
    const { language, accessToken, comingSoon, onLogin, onUpgrade } = props;
    const tr = language === "tr";
    const signedIn = !!accessToken;
    const [access, setAccess] = useState<"checking" | "open" | "empty">(checkRight ? "checking" : "open");
    const [topUpOpen, setTopUpOpen] = useState(false);
    /** Hak "ilk 7 gün sınırı" yüzünden bittiyse açıklaması ve "Tamamını şimdi aç" kartta durur. */
    const [hold, setHold] = useState<AiQuota["hold"]>(null);
    /** Demo hesabında ek kredi satılmaz ve önerilmez. */
    const [isDemo, setIsDemo] = useState(false);
    const token = useRef(accessToken);
    token.current = accessToken;

    useEffect(() => {
      if (!signedIn || comingSoon || !checkRight) return;
      let alive = true;
      // Sorgu başarısız olursa araç açılır: sunucu her işlemde hakkı ayrıca denetler.
      void fetchAiQuota(token.current).then((q) => {
        if (!alive) return;
        setHold(q?.hold ?? null);
        setIsDemo(Boolean(q?.demo));
        setAccess(hasNoAiRight(q) ? "empty" : "open");
      });
      return () => { alive = false; };
    }, [signedIn, comingSoon]);

    if (comingSoon) return <Tool {...props} />;

    if (!signedIn) {
      return (
        <div data-ai-member-gate className={CARD}>
          <LockIcon />
          <p className="mt-4 text-lg font-bold text-white">{tr ? "Yapay zekâ araçları üyelere açık" : "AI tools are for members"}</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-300">
            {tr
              ? "Dosyanızı yüklemek için giriş yapın. Araca göre ücretli plan ya da yapay zekâ hakkı gerekir."
              : "Sign in to upload your file. Depending on the tool, a paid plan or an AI allowance is required."}
          </p>
          <button type="button" data-auth-cta onClick={onLogin} className={`mt-5 ${PRIMARY}`}>
            {tr ? "Giriş yap / ücretsiz üye ol" : "Log in / sign up free"}
          </button>
        </div>
      );
    }

    if (access === "checking") {
      return (
        <div className="flex justify-center py-16 text-fuchsia-300" role="status" aria-label={tr ? "Yükleniyor" : "Loading"}>
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      );
    }

    if (access === "empty") {
      return (
        <div data-ai-no-right className={CARD}>
          <LockIcon />
          <p className="mt-4 text-lg font-bold text-white">{tr ? "Yapay zekâ hakkınız bitti" : "You have no AI allowance left"}</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-300">
            {isDemo
              ? tr
                ? "Demo hesabınızdaki yapay zekâ hakkı bitti. Paketleri inceleyebilir ya da bizimle iletişime geçebilirsiniz."
                : "Your demo AI allowance is used up. You can look at the plans or contact us."
              : tr ? "Yapay zekâ araçlarını kullanmak için ek kredi alın ya da planınızı yükseltin." : "Buy extra credits or upgrade your plan to use the AI tools."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={onUpgrade} className={PRIMARY}>{tr ? "Planları gör" : "See plans"}</button>
            {isDemo ? null : (
              <button type="button" onClick={() => setTopUpOpen(true)} className="rounded-2xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-white/[0.06]">
                {tr ? "Ek kredi al" : "Buy credits"}
              </button>
            )}
          </div>
          {hold ? (
            <div className="mt-5 flex justify-center text-left">
              <AiHoldNote hold={hold} language={language} accessToken={accessToken} onUnlocked={(q) => { setHold(q.hold ?? null); if (!hasNoAiRight(q)) setAccess("open"); }} />
            </div>
          ) : null}
          {topUpOpen && (
            <TopUpModal
              language={language}
              accessToken={accessToken}
              bonus={0}
              onClose={() => setTopUpOpen(false)}
              onGranted={() => { void fetchAiQuota(token.current).then((q) => !hasNoAiRight(q) && setAccess("open")); }}
            />
          )}
        </div>
      );
    }

    return <Tool {...props} />;
  };
}
