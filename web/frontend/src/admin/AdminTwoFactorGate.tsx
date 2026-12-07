import { useEffect, useState, type ReactNode } from "react";
import { getSaasApiBase } from "../api/saasBase";

/**
 * Yönetim paneli önündeki güvenlik ağı.
 * Kod artık HESABA GİRİŞTE istenir (giriş ekranı). Buraya, doğrulanmamış bir oturumla gelinirse
 * (ör. kanıt süresi dolmuş) kod GÖNDERİLMEZ; kullanıcı çıkış yapıp yeniden girmeye yönlendirilir.
 */
type Props = { accessToken: string; userEmail: string; onLogout: () => void; children: ReactNode };
type Stage = "checking" | "needLogin" | "ok";

export function AdminTwoFactorGate({ accessToken, userEmail, onLogout, children }: Props) {
  const [stage, setStage] = useState<Stage>("checking");

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const res = await fetch(`${getSaasApiBase()}/api/auth/admin-2fa/status`, {
          credentials: "include",
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const data = (await res.json().catch(() => ({}))) as { verified?: boolean };
        if (!alive) return;
        // Durum alınamazsa panel kendi 403'ünü gösterir; kapıda takılmayız.
        setStage(!res.ok || data.verified ? "ok" : "needLogin");
      } catch {
        if (alive) setStage("ok");
      }
    })();
    return () => {
      alive = false;
    };
  }, [accessToken]);

  if (stage === "ok") return <>{children}</>;
  if (stage === "checking") return <div className="min-h-screen bg-slate-950" />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-xl">
        <h1 className="text-lg font-semibold">Yeniden giriş gerekli</h1>
        <p className="text-sm text-slate-400">
          Güvenliğiniz için <b className="text-slate-200">{userEmail}</b> hesabına kod doğrulamasıyla yeniden girmeniz gerekiyor.
        </p>
        <button type="button" onClick={onLogout} className="w-full rounded-xl bg-sky-500 px-4 py-3 font-semibold text-white">
          Çıkış yap ve yeniden gir
        </button>
      </div>
    </div>
  );
}
