import { useEffect, useState } from "react";
import { fetchServiceStatus, type ComponentStatus, type ServiceStatus } from "../api/serviceStatus";
import { BosDurum, Katlanir } from "./analytics/AdminAnalytics";

const KEYS = ["api", "pdf", "gotenberg", "db"] as const;
const NAMES: Record<(typeof KEYS)[number], string> = { api: "Auth API", db: "Veritabanı", pdf: "PDF API", gotenberg: "Office dönüştürücü (Gotenberg)" };
const ts = (iso: string) => iso.slice(0, 16).replace("T", " ");

function pctClass(c: ComponentStatus) {
  if (c.uptimePct === null) return "text-[var(--pv-soluk)]";
  return c.uptimePct >= 99.5 ? "text-[var(--pv-yesil)]" : c.uptimePct >= 98 ? "text-[var(--pv-sari)]" : "text-[var(--pv-kirmizi)]";
}

/**
 * Kendi hizmet sağlık kaydımız: dış izleyiciden (UptimeRobot) bağımsız. "Servis kesildi" iddialarında
 * ilk bakılacak yer. Kayıt yazımı yalnız sistem ayaktayken mümkündür; uzun boşluk "sinyal yok" olarak görünür.
 */
export function ServiceStatusSection({ accessToken }: { accessToken: string }) {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<ServiceStatus | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setErr(null);
    void fetchServiceStatus(accessToken, days)
      .then((d) => alive && setData(d))
      .catch((e: unknown) => alive && setErr(e instanceof Error ? e.message : "Yüklenemedi."));
    return () => {
      alive = false;
    };
  }, [accessToken, days]);

  const btn = (d: number) =>
    `rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${days === d ? "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-ana)]" : "border-[var(--pv-cizgi)] text-[var(--pv-yazi)] hover:border-[var(--pv-ana)]"}`;

  return (
    <Katlanir baslik="Hizmet durumu (kendi kaydımız)" aciklama="Çalışma oranı, kesinti ve sinyal-yok dönemleri, 5xx hataları — dış izleyiciden bağımsız">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {[1, 7, 30, 90].map((d) => (
          <button key={d} type="button" onClick={() => setDays(d)} className={btn(d)}>
            Son {d} gün
          </button>
        ))}
      </div>
      {err ? <p className="text-[12px] text-[var(--pv-kirmizi)]">{err}</p> : null}
      {!data && !err ? <BosDurum metin="Yükleniyor…" /> : null}
      {data ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[var(--pv-cizgi)] text-[11px] uppercase tracking-wide text-[var(--pv-soluk)]">
                  <th className="py-2 pr-3 font-semibold">Bileşen</th>
                  <th className="py-2 pr-3 font-semibold">Çalışma</th>
                  <th className="py-2 pr-3 font-semibold">Kapalı (dk)</th>
                  <th className="py-2 pr-3 font-semibold">Sinyal yok (dk)</th>
                  <th className="py-2 font-semibold">Dönem</th>
                </tr>
              </thead>
              <tbody>
                {KEYS.map((k) => {
                  const c = data.components[k];
                  return (
                    <tr key={k} className="border-b border-[var(--pv-cizgi)]">
                      <td className="py-2 pr-3 text-[var(--pv-yazi)]">{NAMES[k]}</td>
                      <td className={`py-2 pr-3 font-semibold ${pctClass(c)}`}>{c.uptimePct === null ? "veri yok" : `%${c.uptimePct}`}</td>
                      <td className="py-2 pr-3 text-[var(--pv-yazi)]">{c.downMinutes}</td>
                      <td className="py-2 pr-3 text-[var(--pv-yazi)]">{c.noSignalMinutes}</td>
                      <td className="py-2 text-[var(--pv-yazi)]">{c.incidents.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {(data.restarts ?? []).length > 0 ? (
            <div className="mt-4">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--pv-soluk)]">Yeniden başlatmalar (UTC)</p>
              <ul className="space-y-1 text-[12px] text-[var(--pv-yazi)]">
                {(data.restarts ?? []).slice(0, 20).map((r, idx) => (
                  <li key={`${r.at}-${idx}`}>
                    <span className="text-[var(--pv-sari)]">YENİDEN BAŞLADI</span> · {ts(r.at)} · {r.detail ?? ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {KEYS.some((k) => data.components[k].incidents.length > 0) ? (
            <div className="mt-4">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--pv-soluk)]">Dönemler (UTC)</p>
              <ul className="space-y-1 text-[12px] text-[var(--pv-yazi)]">
                {KEYS.flatMap((k) =>
                  data.components[k].incidents.slice(0, 15).map((i, idx) => (
                    <li key={`${k}-${idx}`}>
                      <span className={i.type === "down" ? "text-[var(--pv-kirmizi)]" : "text-[var(--pv-sari)]"}>{i.type === "down" ? "KESİNTİ" : "SİNYAL YOK"}</span>{" "}
                      · {NAMES[k]} · {ts(i.start)} → {ts(i.end)} ({i.minutes} dk)
                    </li>
                  )),
                )}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-[12px] text-[var(--pv-soluk)]">Bu aralıkta kesinti veya sinyal kaybı kaydı yok.</p>
          )}

          {data.failures.length > 0 ? (
            <div className="mt-4">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--pv-soluk)]">5xx hataları (PDF API)</p>
              <ul className="space-y-1 text-[12px] text-[var(--pv-yazi)]">
                {data.failures.slice(0, 15).map((f) => (
                  <li key={`${f.path}-${f.status}`}>
                    {f.status} · {f.path} · {f.count} kez · {ts(f.first)} … {ts(f.last)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="mt-4 text-[11px] leading-relaxed text-[var(--pv-soluk)]">
            Not: Bir dakikadan kısa kesintiler (ör. bellek aşımıyla yeniden başlama) çalışma oranını belirgin düşürmez; “Yeniden başlatmalar” listesinde görünür.
            Bu kayıt sistem ayaktayken yazılır. Auth API tamamen kapalıysa kayıt yazılamaz; o dönem “sinyal yok” görünür. Bağımsız doğrulama için dış izleyici
            (UptimeRobot) geçmişiyle birlikte okuyun.
          </p>
        </>
      ) : null}
    </Katlanir>
  );
}
