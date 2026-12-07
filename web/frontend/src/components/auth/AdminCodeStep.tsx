import { useEffect, useState, type FormEvent } from "react";
import { saasFetch } from "../../api/saasHttp";

/**
 * Yönetici hesabına GİRİŞİN ikinci adımı: e-postaya gelen 6 haneli kod.
 * Kod doğrulanmadan oturum açılmaz; doğruysa sunucu oturumu (erişim belirteci + çerez) verir.
 */
type Props = {
  pendingToken: string;
  email: string;
  cooldownSeconds: number;
  onSuccess: (accessToken: string) => void | Promise<void>;
  onCancel: () => void;
};

async function post(path: string, body: unknown) {
  const res = await saasFetch(`/api/auth/admin-2fa/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data: { message?: string; accessToken?: string; cooldownSeconds?: number } = {};
  try {
    data = await res.json();
  } catch {
    /* gövde yok */
  }
  return { ok: res.ok, status: res.status, data };
}

export function AdminCodeStep({ pendingToken, email, cooldownSeconds, onSuccess, onCancel }: Props) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(cooldownSeconds);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const digits = code.replace(/\D/g, "");
    if (busy || digits.length !== 6) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await post("verify", { pendingToken, code: digits });
      if (r.ok && r.data.accessToken) {
        await onSuccess(r.data.accessToken);
        return;
      }
      setMsg(r.data.message ?? "Kod hatalı veya süresi dolmuş.");
    } catch {
      setMsg("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setMsg(null);
    try {
      const r = await post("resend", { pendingToken });
      if (r.ok) {
        setWait(r.data.cooldownSeconds ?? 60);
        setMsg("Yeni kod gönderildi.");
      } else {
        setMsg(r.data.message ?? "Kod gönderilemedi.");
      }
    } catch {
      setMsg("Bağlantı hatası. Lütfen tekrar deneyin.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-nb-accent">Yönetici doğrulaması</div>
      <h1 className="text-xl font-semibold text-nb-text">E-postanıza gelen kodu girin</h1>
      <p className="text-sm leading-relaxed text-nb-muted">
        Güvenliğiniz için <b className="text-nb-text">{email}</b> adresine 6 haneli bir kod gönderdik. Kod 10 dakika geçerlidir.
      </p>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        placeholder="000000"
        aria-label="Doğrulama kodu"
        className="w-full rounded-xl border border-white/10 bg-nb-bg px-4 py-3 text-center text-2xl tracking-[0.5em] text-nb-text outline-none focus:border-nb-primary"
      />
      {msg ? <p className="text-sm text-amber-300">{msg}</p> : null}
      <button
        type="submit"
        disabled={busy || code.length !== 6}
        className="w-full rounded-xl bg-nb-primary px-4 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Doğrulanıyor…" : "Doğrula ve gir"}
      </button>
      <div className="flex items-center justify-between text-sm">
        <button type="button" disabled={wait > 0} onClick={() => void resend()} className="text-nb-accent disabled:text-nb-muted">
          {wait > 0 ? `Yeni kod (${wait} sn)` : "Kodu yeniden gönder"}
        </button>
        <button type="button" onClick={onCancel} className="text-nb-muted hover:text-nb-text">
          Vazgeç
        </button>
      </div>
    </form>
  );
}
