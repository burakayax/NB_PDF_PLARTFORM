/** Hesap oluşturulunca / şifre yenilenince BİR KEZ gösterilen giriş bilgileri. */
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { DemoCredentials } from "../../api/demoAdmin";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pv-cizgi)] px-3 py-1.5 text-xs font-semibold text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]"
      onClick={() => {
        const done = navigator.clipboard?.writeText(text) ?? Promise.reject(new Error("pano yok"));
        done.then(() => setState("done")).catch(() => setState("failed"));
      }}
    >
      {state === "done" ? <Check className="h-3.5 w-3.5 text-[var(--pv-yesil)]" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {state === "done" ? "Kopyalandı" : state === "failed" ? "Kopyalanamadı" : label}
    </button>
  );
}

export function DemoCredentialsCard({ result }: { result: DemoCredentials }) {
  return (
    <div className="space-y-3" data-testid="demo-credentials">
      {result.email_status === "SENT" ? (
        <p className="rounded-xl border border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] px-3 py-2 text-sm text-emerald-100">
          Davet e-postası gönderildi. Not: bu, e-posta sunucusunun kabul ettiği anlamına gelir; gelen kutusuna ulaştığını göstermez.
        </p>
      ) : result.email_status === "FAILED" ? (
        <p className="rounded-xl border border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] px-3 py-2 text-sm text-red-100">
          E-posta GÖNDERİLEMEDİ{result.email_error ? `: ${result.email_error}` : "."} Hesap açıldı; bilgileri aşağıdan kopyalayıp kendiniz iletin.
        </p>
      ) : (
        <p className="rounded-xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-3 py-2 text-sm text-[var(--pv-sari)]">
          E-posta gönderilmedi. Bilgileri aşağıdan kopyalayıp kendiniz iletin.
        </p>
      )}
      <dl className="rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-4 text-sm">
        <dt className="text-xs text-[var(--pv-soluk)]">E-posta</dt>
        <dd className="break-all font-semibold text-[var(--pv-yazi)]">{result.email}</dd>
        <dt className="mt-3 text-xs text-[var(--pv-soluk)]">Şifre</dt>
        <dd className="mt-1 break-all rounded-lg border border-dashed border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 py-2 font-mono text-base text-[var(--pv-yazi)]">{result.password}</dd>
      </dl>
      <p className="rounded-xl border border-[var(--pv-sari-c)] bg-amber-500/[0.08] px-3 py-2 text-xs text-[var(--pv-sari)]">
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
