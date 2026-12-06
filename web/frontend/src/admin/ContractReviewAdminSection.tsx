import { useEffect, useRef, useState } from "react";
import {
  downloadAdminContractReviewProof,
  fetchAdminContractReviews,
  verifyAdminContractReviewPdf,
  type AdminContractReviewRow,
  type AdminContractVerifyResult,
} from "../api/admin";
import { BosDurum, Katlanir } from "./analytics/AdminAnalytics";

const STATUS: Record<string, { label: string; cls: string }> = {
  DONE: { label: "Tamamlandı", cls: "bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]" },
  RUNNING: { label: "Sürüyor", cls: "bg-[var(--pv-ana-z)] text-[var(--pv-ana)]" },
  FAILED: { label: "Başarısız (iade)", cls: "bg-[var(--pv-kirmizi-z)] text-[var(--pv-kirmizi)]" },
};
const CHARGE: Record<string, string> = { admin_exempt: "Yönetici (düşüm yok)", credit: "Kredi", monthly_then_credit: "Aylık hak → kredi" };
const KIND: Record<string, string> = { annotated: "boyalı PDF", report: "rapor PDF" };

const ts = (iso: string) => iso.slice(0, 19).replace("T", " ");

/**
 * Sözleşme Denetçisi kayıtları — anlaşmazlıkta "kim, ne zaman, neyi onayladı, ne düşüldü, ne indirdi?"
 * sorusunun cevabı. Delil çıktısı (düz metin) ve kullanıcının elindeki PDF'in doğrulaması buradan yapılır.
 */
export function ContractReviewAdminSection({ accessToken }: { accessToken: string }) {
  const [rows, setRows] = useState<AdminContractReviewRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [verify, setVerify] = useState<AdminContractVerifyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void (async () => {
      try {
        const r = await fetchAdminContractReviews(accessToken, 100);
        setRows(r.items);
        setTotal(r.total);
      } catch {
        setRows([]);
      }
    })();
  }, [accessToken]);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setErr(null);
    setVerify(null);
    try {
      setVerify(await verifyAdminContractReviewPdf(accessToken, f));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Doğrulama yapılamadı.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Katlanir baslik="Sözleşme Denetçisi kayıtları" aciklama="Onay, düşülen hak/kredi, iade, indirme ve PDF doğrulama (anlaşmazlık için delil)">
      <div className="mb-4 rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] p-4">
        <p className="text-[12px] font-bold text-[var(--pv-yazi)]">Kullanıcının elindeki PDF’i doğrula</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--pv-soluk)]">
          Kullanıcı “bu rapor yanlıştı” derse dosyayı buraya yükleyin. Dosyaya gömülü imzalı kayıt bizim ürettiğimiz rapor mu, içeriği
          değiştirilmiş mi ve ne zaman/kim için üretildi sorusu yanıtlanır. Kayıt yoksa dosya bizim çıktımız olarak doğrulanamaz.
        </p>
        <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="mt-2 rounded-lg border border-[var(--pv-cizgi)] px-3 py-1.5 text-[12px] font-semibold text-[var(--pv-yazi)] transition hover:border-[var(--pv-ana)] hover:text-[var(--pv-ana)] disabled:opacity-50"
        >
          {busy ? "Doğrulanıyor…" : "PDF seç ve doğrula"}
        </button>
        {err && <p className="mt-2 text-[12px] text-[var(--pv-kirmizi)]">{err}</p>}
        {verify && (
          <div className="mt-3 space-y-2 text-[12px]">
            <p className={`font-bold ${verify.verified ? "text-[var(--pv-yesil)]" : "text-[var(--pv-kirmizi)]"}`}>
              {verify.verified ? "DOĞRULANDI — gömülü rapor PDF PLATFORM tarafından üretilmiş ve değiştirilmemiş." : "DOĞRULANAMADI"}
            </p>
            {verify.reason && <p className="text-[var(--pv-yazi)]">{verify.reason}</p>}
            {verify.checks?.map((c) => (
              <p key={c.name} className={c.ok ? "text-[var(--pv-yesil)]" : "text-[var(--pv-kirmizi)]"}>
                {c.ok ? "✓" : "✕"} {c.name}
              </p>
            ))}
            {verify.log && (
              <p className="text-[var(--pv-yazi)]">
                İşlem {verify.log.id} · {verify.log.userEmail} · {verify.log.mode === "quick" ? "hızlı tarama" : "detaylı denetim"} · {verify.log.units} · onay{" "}
                {ts(verify.log.consentAt)} UTC · durum {verify.log.status}
                {verify.log.downloads.length > 0 &&
                  ` · indirmeler: ${verify.log.downloads.map((d) => `${KIND[d.kind] ?? d.kind} ${ts(d.at)}`).join(", ")}`}
              </p>
            )}
            {verify.original && (
              <details className="rounded-lg border border-[var(--pv-cizgi)] p-2">
                <summary className="cursor-pointer font-semibold text-[var(--pv-yazi)]">Orijinal rapor (gömülü kayıttan)</summary>
                <p className="mt-1 text-[var(--pv-yazi)]">{verify.original.headline}</p>
                <p className="mt-1 text-[var(--pv-soluk)]">{verify.original.summary}</p>
                <ul className="mt-1 list-disc pl-4 text-[var(--pv-yazi)]">
                  {verify.original.findings.map((f, i) => (
                    <li key={i}>
                      [{f.severity}] {f.title} — {f.clause}
                      {f.page ? `, sayfa ${f.page}` : ""}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {verify.note && <p className="text-[11px] text-[var(--pv-soluk)]">{verify.note}</p>}
          </div>
        )}
      </div>

      {rows === null ? (
        <BosDurum metin="Yükleniyor…" />
      ) : rows.length === 0 ? (
        <BosDurum metin="Henüz Sözleşme Denetçisi kaydı yok." />
      ) : (
        <div className="overflow-x-auto">
          <p className="mb-2 text-[11px] text-[var(--pv-soluk)]">
            Son {rows.length} kayıt (toplam {total}).
          </p>
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[var(--pv-cizgi)] text-[11px] uppercase tracking-wide text-[var(--pv-soluk)]">
                <th className="py-2 pr-3 font-semibold">Onay zamanı</th>
                <th className="py-2 pr-3 font-semibold">Kullanıcı</th>
                <th className="py-2 pr-3 font-semibold">İşlem</th>
                <th className="py-2 pr-3 font-semibold">Düşülen</th>
                <th className="py-2 pr-3 font-semibold">Durum</th>
                <th className="py-2 pr-3 font-semibold">İndirme</th>
                <th className="py-2 font-semibold">Delil</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[var(--pv-cizgi)] align-top hover:bg-[var(--pv-yuzey)]">
                  <td className="py-2 pr-3 font-mono text-[11px] text-[var(--pv-soluk)]">{ts(r.consentAt)}</td>
                  <td className="max-w-[190px] truncate py-2 pr-3 text-[var(--pv-yazi)]">{r.userEmail}</td>
                  <td className="py-2 pr-3 text-[var(--pv-yazi)]">{r.mode === "quick" ? "Hızlı tarama" : "Detaylı denetim"}</td>
                  <td className="py-2 pr-3 text-[var(--pv-yazi)]">
                    {r.units} <span className="text-[var(--pv-soluk)]">({CHARGE[r.chargeSource] ?? r.chargeSource})</span>
                  </td>
                  <td className="py-2 pr-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS[r.status]?.cls ?? ""}`}>{STATUS[r.status]?.label ?? r.status}</span>
                    {r.refundedAt && <p className="mt-0.5 max-w-[200px] text-[10.5px] text-[var(--pv-soluk)]">{r.failReason}</p>}
                  </td>
                  <td className="py-2 pr-3 text-[var(--pv-yazi)]">
                    {r.downloads.length === 0 ? (
                      <span className="text-[var(--pv-soluk)]">yok</span>
                    ) : (
                      r.downloads.map((d, i) => (
                        <div key={i}>
                          {KIND[d.kind] ?? d.kind} · {ts(d.at)}
                        </div>
                      ))
                    )}
                  </td>
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => void downloadAdminContractReviewProof(accessToken, r.id)}
                      className="rounded-lg border border-[var(--pv-cizgi)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pv-yazi)] transition hover:border-[var(--pv-ana)] hover:text-[var(--pv-ana)]"
                    >
                      İndir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Katlanir>
  );
}
