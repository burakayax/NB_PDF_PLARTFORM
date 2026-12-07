import { useEffect, useState } from "react";
import type { AuthUser } from "../../api/auth";
import { AdminCodeStep } from "./AdminCodeStep";

type Phase = "loading" | "redirecting" | "error" | "adminCode";
type Pending = { token: string; email: string; cooldown: number };

type LoginSuccessPageProps = {
  completeOAuthLogin: (token: string) => Promise<AuthUser>;
  clearSession: () => void;
  onNavigateToDashboard: (user: AuthUser) => void;
};

/**
 * Google OAuth callback sonrası: ?token= JWT okunur, localStorage'a yazılır (hook üzerinden), dashboard'a gidilir.
 */
export function LoginSuccessPage({
  completeOAuthLogin,
  clearSession,
  onNavigateToDashboard,
}: LoginSuccessPageProps) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token")?.trim();
    // Yönetici hesabı: oturum henüz açılmadı; e-posta kodu istenir.
    const pendingToken = params.get("pending")?.trim();
    if (pendingToken) {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        /* adres temizlenemezse akış yine sürer */
      }
      setPending({
        token: pendingToken,
        email: params.get("email")?.trim() || "e-posta adresiniz",
        cooldown: Number(params.get("cd")) || 60,
      });
      setPhase("adminCode");
      return;
    }

    // ANAHTARI ADRES ÇUBUĞUNDAN HEMEN SİL.
    //
    // Google girişi kullanıcıyı `/login-success?token=<erişim anahtarı>`
    // adresine düşürüyor. Adres orada kaldığı sürece: tarayıcı geçmişine ve
    // senkronize cihazlara yazılır, dışarıya verilen bağlantılarda referans
    // başlığıyla sızabilir, kullanıcı adresi kopyalayıp paylaşırsa hesabını
    // paylaşmış olur. Anahtar okunduğu anda adresten temizlenir; oturum zaten
    // bellekte/depolamada kurulmuş olur.
    if (token && typeof window.history?.replaceState === "function") {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // Adres temizlenemezse giriş yine tamamlanır; akışı bozma.
      }
    }

    if (!token) {
      if (import.meta.env.DEV) {
        console.warn("[LoginSuccessPage] missing ?token= in URL");
      }
      setErrorMessage(
        "No sign-in token was provided. Please try Google sign-in again.",
      );
      setPhase("error");
      return;
    }

    if (import.meta.env.DEV) {
      console.info(
        "[LoginSuccessPage] validating token and persisting session",
      );
    }

    let cancelled = false;

    void completeOAuthLogin(token)
      .then((user) => {
        if (cancelled) {
          return;
        }
        if (import.meta.env.DEV) {
          console.info(
            "[LoginSuccessPage] session stored in localStorage, redirecting",
            { userId: user.id },
          );
        }
        setPhase("redirecting");
        onNavigateToDashboard(user);
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        console.error("[LoginSuccessPage] token validation failed:", error);
        clearSession();
        setErrorMessage(
          "Google sign-in failed. The link may have expired or the token is invalid.",
        );
        setPhase("error");
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession, completeOAuthLogin, onNavigateToDashboard]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-nb-bg px-6 py-16 text-nb-text">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-nb-panel/80 p-8 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.45)] backdrop-blur-sm">
        {phase === "adminCode" && pending ? (
          <AdminCodeStep
            pendingToken={pending.token}
            email={pending.email}
            cooldownSeconds={pending.cooldown}
            onCancel={() => window.location.replace("/login")}
            onSuccess={async (accessToken) => {
              setPhase("loading");
              try {
                const user = await completeOAuthLogin(accessToken);
                setPhase("redirecting");
                onNavigateToDashboard(user);
              } catch {
                clearSession();
                setErrorMessage("Giriş tamamlanamadı. Lütfen yeniden deneyin.");
                setPhase("error");
              }
            }}
          />
        ) : phase === "loading" || phase === "redirecting" ? (
          <>
            <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-nb-accent">
              PDF Platform
            </div>
            <h1 className="text-xl font-semibold text-nb-text">
              {phase === "redirecting"
                ? "Opening workspace…"
                : "Signing you in…"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-nb-muted">
              {phase === "redirecting"
                ? "Redirecting to your dashboard."
                : "Verifying your account and saving your session."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span
                className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-nb-primary border-t-transparent"
                aria-hidden
              />
              <span className="text-sm text-nb-muted">Please wait</span>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-rose-300">
              Error
            </div>
            <h1 className="text-xl font-semibold text-nb-text">
              Sign-in could not complete
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-nb-muted">
              {errorMessage}
            </p>
            <a
              href="/login"
              className="mt-8 inline-flex items-center justify-center rounded-xl border border-white/[0.1] bg-nb-panel px-4 py-3 text-sm font-semibold text-nb-text transition duration-200 hover:border-nb-primary/35 hover:bg-nb-bg-elevated"
            >
              Back to login
            </a>
          </>
        )}
      </div>
    </div>
  );
}
