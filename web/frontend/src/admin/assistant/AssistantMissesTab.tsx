import { useCallback, useEffect, useMemo, useState } from "react";
import { Bot, Loader2, RefreshCw } from "lucide-react";

import { saasFetch } from "../../api/saasHttp";
import { TOOLS } from "../../lib/toolCatalog";

/**
 * Robot soruları — robotun anlayamadığı cümleler ve "bu soru şu araca gitsin" kuralları.
 *
 * AKIŞ: Ziyaretçi robota bir şey yazar, robot anlayamaz → cümle buraya düşer (en çok sorulan üstte).
 * Burada bir araç seçip "Öğret" denir; o andan itibaren robot o cümleyi (ve benzerlerini) o araca yönlendirir.
 * Kimse tanınmaz: yalnız isimsiz cümle ve kaç kez sorulduğu tutulur.
 */

type Row = { id: string; text: string; count: number; phrase: string; toolIds: string[]; lastAt: string };
type Payload = { open: Row[]; mapped: Row[]; ignoredCount: number };

const TOOL_OPTIONS = [...TOOLS].sort((a, b) => a.tr.name.localeCompare(b.tr.name, "tr"));
const toolName = (id: string) => TOOLS.find((t) => t.id === id)?.tr.name ?? id;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

function ToolSelect({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-0 flex-1 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-2 py-1.5 text-[12px] text-[var(--pv-yazi)] [color-scheme:dark] focus:border-[var(--pv-ana)] focus:outline-none"
    >
      <option value="">{placeholder}</option>
      {TOOL_OPTIONS.map((t) => (
        <option key={t.id} value={t.id} className="bg-slate-900">
          {t.tr.name}
        </option>
      ))}
    </select>
  );
}

function OpenRow({ row, accessToken, onChanged }: { row: Row; accessToken: string; onChanged: () => void }) {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [phrase, setPhrase] = useState(row.text);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const call = async (path: string, init: RequestInit) => {
    setBusy(true);
    setErr(null);
    try {
      const res = await saasFetch(`/api/admin/assistant/${encodeURIComponent(row.id)}${path}`, {
        ...init,
        headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "İşlem yapılamadı.");
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "İşlem yapılamadı.");
      setBusy(false);
    }
  };

  const teach = () =>
    call("/map", { method: "POST", body: JSON.stringify({ toolIds: [first, second].filter(Boolean), phrase: phrase.trim() }) });

  return (
    <li className="rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-[14px] font-semibold text-[var(--pv-yazi)]">“{row.text}”</p>
        <span className="shrink-0 rounded-full bg-[var(--pv-ana-z)] px-2 py-0.5 text-[11px] font-bold text-[var(--pv-ana)]">
          {row.count} kez · {formatDate(row.lastAt)}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <ToolSelect value={first} onChange={setFirst} placeholder="Hangi araca gitsin?" />
        <ToolSelect value={second} onChange={setSecond} placeholder="İkinci araç (isteğe bağlı)" />
      </div>
      <label className="mt-2 block text-[11px] text-[var(--pv-soluk)]">
        Robot bu sözleri duyunca yönlendirsin (kısaltabilirsiniz; benzer cümleler de yakalanır):
        <input
          value={phrase}
          onChange={(e) => setPhrase(e.target.value)}
          maxLength={160}
          className="mt-1 w-full rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-2.5 py-1.5 text-[13px] text-[var(--pv-yazi)] focus:border-[var(--pv-ana)] focus:outline-none"
        />
      </label>
      {err ? <p className="mt-2 text-[12px] text-[var(--pv-kirmizi)]">{err}</p> : null}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!first || phrase.trim().length < 3 || busy}
          onClick={() => void teach()}
          className="rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-40"
        >
          Robota öğret
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void call("/ignore", { method: "POST" })}
          className="rounded-lg border border-[var(--pv-cizgi)] px-3 py-1.5 text-[12px] font-semibold text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)] disabled:opacity-40"
          title="Anlamsız ya da alakasız bir soru; listeden kalkar."
        >
          Yok say
        </button>
      </div>
    </li>
  );
}

export function AssistantMissesTab({ accessToken }: { accessToken: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await saasFetch("/api/admin/assistant", { headers: { authorization: `Bearer ${accessToken}` } });
      if (!res.ok) throw new Error("Liste okunamadı.");
      setData((await res.json()) as Payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Liste okunamadı.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const undo = async (id: string) => {
    await saasFetch(`/api/admin/assistant/${encodeURIComponent(id)}/reopen`, {
      method: "POST",
      headers: { authorization: `Bearer ${accessToken}` },
    });
    void load();
  };

  const totalAsked = useMemo(() => data?.open.reduce((n, r) => n + r.count, 0) ?? 0, [data]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[18px] font-bold text-[var(--pv-yazi)]">
            <Bot className="h-5 w-5 text-[var(--pv-ana)]" aria-hidden /> Robot soruları
          </h2>
          <p className="mt-1 max-w-2xl text-[13px] text-[var(--pv-soluk)]">
            Robotun anlayamadığı sorular burada birikir; en çok sorulan en üstte. Bir araç seçip “Robota öğret” derseniz robot
            o soruyu (ve benzerlerini) o araca yönlendirir. Kimse tanınmaz; yalnız isimsiz cümle saklanır, karar verilmeyenler 90 gün sonra silinir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pv-cizgi)] px-3 py-1.5 text-[12px] font-semibold text-[var(--pv-yazi)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden /> Yenile
        </button>
      </header>

      {error ? <p className="text-[13px] text-[var(--pv-kirmizi)]">{error}</p> : null}
      {!data && loading ? <Loader2 className="h-5 w-5 animate-spin text-[var(--pv-soluk)]" aria-hidden /> : null}

      {data ? (
        <>
          <section>
            <h3 className="mb-2 text-[14px] font-bold text-[var(--pv-yazi)]">
              Karar bekleyen sorular <span className="font-normal text-[var(--pv-soluk)]">({data.open.length} cümle, toplam {totalAsked} soru)</span>
            </h3>
            {data.open.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--pv-cizgi)] p-4 text-[13px] text-[var(--pv-soluk)]">
                Şu an bekleyen soru yok; robot gelen her cümleyi anlıyor.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {data.open.map((row) => (
                  <OpenRow key={row.id} row={row} accessToken={accessToken} onChanged={() => void load()} />
                ))}
              </ul>
            )}
            {data.ignoredCount > 0 ? (
              <p className="mt-2 text-[11px] text-[var(--pv-soluk)]">{data.ignoredCount} soru “yok say” ile gizlendi; 90 gün sonra silinir.</p>
            ) : null}
          </section>

          <section>
            <h3 className="mb-2 text-[14px] font-bold text-[var(--pv-yazi)]">
              Robota öğretilenler <span className="font-normal text-[var(--pv-soluk)]">({data.mapped.length})</span>
            </h3>
            {data.mapped.length === 0 ? (
              <p className="text-[13px] text-[var(--pv-soluk)]">Henüz öğretilmiş bir kural yok.</p>
            ) : (
              <ul className="divide-y divide-[var(--pv-cizgi)] rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]">
                {data.mapped.map((row) => (
                  <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-[13px]">
                    <span className="min-w-0 break-words text-[var(--pv-yazi)]">
                      “{row.phrase || row.text}” <span className="text-[var(--pv-soluk)]">→</span>{" "}
                      <span className="font-semibold text-[var(--pv-ana)]">{row.toolIds.map(toolName).join(", ")}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void undo(row.id)}
                      className="shrink-0 rounded-lg border border-[var(--pv-cizgi)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)]"
                    >
                      Geri al
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
