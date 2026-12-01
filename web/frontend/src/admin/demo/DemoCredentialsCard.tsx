/** Hesap oluşturulunca / şifre yenilenince BİR KEZ gösterilen giriş bilgileri. */
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { DemoCredentials } from "../../api/demoAdmin";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/60 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
      onClick={() => {
        const done = navigator.clipboard?.writeText(text) ?? Promise.reject(new Error("pano yok"));
        done.then(() => setState("done")).catch(() => setState("failed"));
      }}
    >
      {state === "done" ? <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {state === "done" ? "Kopyalandı" : state === "failed" ? "Kopyalanamadı" : label}
    </button>
  );
}

export function DemoCredentialsCard({ result }: { result: DemoCredentials }) {
  return (
    <div className="space-y-3" data-testid="demo-credentials">
      {result.email_status === "SENT" ? (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Davet e-postası gönderildi. Not: bu, e-posta sunucusunun kabul ettiği anlamına gelir; gelen kutusuna ulaştığını göstermez.
        </p>
      ) : result.email_status === "FAILED" ? (
        <p className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          E-posta GÖNDERİLEMEDİ{result.email_error ? `: ${result.email_error}` : "."} Hesap açıldı; bilgileri aşağıdan kopyalayıp kendiniz iletin.
        </p>
      ) : (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
          E-posta gönderilmedi. Bilgileri aşağıdan kopyalayıp kendiniz iletin.
        </p>
      )}
      <dl className="rounded-xl border border-slate-700/60 bg-slate-950/50 p-4 text-sm">
        <dt className="text-xs text-slate-400">E-posta</dt>
        <dd className="break-all font-semibold text-slate-100">{result.email}</dd>
        <dt className="mt-3 text-xs text-slate-400">Şifre</dt>
        <dd className="mt-1 break-all rounded-lg border border-dashed border-slate-600 bg-slate-900 px-3 py-2 font-mono text-base text-white">{result.password}</dd>
      </dl>
      <p className="rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3 py-2 text-xs text-amber-100">
        Şifre yalnız şimdi gösterilir. Kaybolursa "Yeni şifre" ile yenisini üretebilirsiniz.
      </p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={result.password} label="Şifreyi kopyala" />
        <CopyButton text={`E-posta: ${result.email}\nŞifre: ${result.password}`} label="Giriş bilgilerini kopyala" />
        <CopyButton text={result.inviteText} label="Davet metnini kopyala" />
      </div>
    </div>
  );
}
