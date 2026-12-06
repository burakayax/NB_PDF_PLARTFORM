import { useCallback, useEffect, useState } from "react";
import { Loader2, Undo2 } from "lucide-react";
import { fetchSocialExclusions, restoreSocialExclusion, type SocialExclusion } from "../../api/admin";

/**
 * "Bir daha önerilmeyenler": panelden kalıcı olarak dışlanan yazı ve araç videoları.
 * Buradaki içerik otomasyonun sırasına girmez; “Geri al” içeriği yeniden sıraya koyar.
 */
export function ExcludedPanel({ accessToken, reloadKey }: { accessToken: string; reloadKey: number }) {
  const [rows, setRows] = useState<SocialExclusion[] | null>(null);
  const [busyGuid, setBusyGuid] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRows(await fetchSocialExclusions(accessToken));
      setErr(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Liste yüklenemedi");
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  async function restore(guid: string) {
    setBusyGuid(guid);
    try {
      await restoreSocialExclusion(accessToken, guid);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Geri alınamadı");
    } finally {
      setBusyGuid(null);
    }
  }

  return (
    <div className="space-y-3" data-testid="excluded-panel">
      <p className="rounded-xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-4 py-3 text-xs leading-relaxed text-[var(--pv-sari)]">
        Buradaki içerik otomasyonun sırasına girmez: ne blog yazısı olarak ne de araç videosu olarak yeniden önerilir.
        Yayınlanmış gönderiler etkilenmez. “Geri al” dersen içerik yeniden sıraya girer.
      </p>
      {err ? <p className="text-xs text-[var(--pv-kirmizi)]">{err}</p> : null}
      {rows === null ? (
        <p className="flex items-center gap-2 text-xs text-[var(--pv-soluk)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Yükleniyor…
        </p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-[var(--pv-soluk)]">Henüz hiçbir içerik dışlanmadı.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li
              key={row.guid}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3.5 py-2.5"
            >
              <span className="rounded-md bg-[var(--pv-yuzey2)] px-2 py-0.5 text-[11px] text-[var(--pv-yazi)]">
                {row.kind === "tool-reel" ? "Araç videosu" : "Blog yazısı"}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-[var(--pv-yazi)]" title={row.title}>
                {row.title}
              </span>
              <span className="text-[11px] text-[var(--pv-soluk)]">{new Date(row.createdAt).toLocaleDateString("tr-TR")}</span>
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 text-xs font-medium text-[var(--pv-yazi)] transition hover:border-slate-500 disabled:opacity-40"
                disabled={busyGuid !== null}
                onClick={() => void restore(row.guid)}
              >
                {busyGuid === row.guid ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Undo2 className="h-3.5 w-3.5" />}
                Geri al
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
