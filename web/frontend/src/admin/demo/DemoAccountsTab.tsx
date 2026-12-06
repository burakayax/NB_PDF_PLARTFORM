/** Yönetim paneli → Demo hesapları: süzülebilir liste. */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Trash2, Undo2 } from "lucide-react";
import { demoAdminApi, type DemoDetail, type DemoMeta, type DemoRow } from "../../api/demoAdmin";
import type { DemoPlanName } from "../../api/demo";
import { adminInputClass, ConfirmModal } from "../mosaic/adminPrimitives";
import { EmptyState } from "../mosaic/EmptyState";
import { DemoCreatePanel } from "./DemoCreatePanel";
import { DemoDetailPanel } from "./DemoDetailPanel";
import {
  adminDate,
  canRemoveFromList,
  emptyForm,
  filterDemos,
  matchesStatus,
  PLAN_LABELS,
  rowTone,
  STATUS_BADGE,
  STATUS_FILTERS,
  TONE_STYLE,
  type DemoForm,
  type ListQuery,
} from "./demoAdminModel";
import { optionClass, selectClass } from "./DemoSettingsSections";

const INITIAL_QUERY: ListQuery = { status: "all", search: "", plan: "", marketing: "", sort: "newest" };
/** Sayfada durulduğu sürece liste bu aralıkla kendiliğinden yenilenir (yenile düğmesine basmak gerekmez). */
const REFRESH_MS = 20_000;

function cloneForm(meta: DemoMeta, source: DemoDetail): DemoForm {
  const base = emptyForm(meta);
  return {
    ...base,
    plan: source.plan,
    config: structuredClone(source.config),
    company: source.company ?? "",
    startMode: source.startMode === "SCHEDULED" ? "FIRST_LOGIN" : source.startMode,
    ...(source.durationHours
      ? source.durationHours % 24 === 0
        ? { duration: source.durationHours / 24, unit: "day" as const }
        : { duration: source.durationHours, unit: "hour" as const }
      : {}),
  };
}

function periodText(row: DemoRow): string {
  if (row.status === "CONVERTED") return `Müşteri oldu: ${adminDate(row.convertedAt)}`;
  if (row.status === "AWAITING_LOGIN") return row.durationHours ? `Girişten sonra ${Math.round((row.durationHours / 24) * 10) / 10} gün` : "İlk girişte başlar";
  if (row.status === "SCHEDULED") return `Başlar: ${adminDate(row.startsAt)}`;
  return row.endsAt ? `Biter: ${adminDate(row.endsAt)}` : "—";
}

export function DemoAccountsTab({ accessToken }: { accessToken: string }) {
  const [rows, setRows] = useState<DemoRow[] | null>(null);
  const [meta, setMeta] = useState<DemoMeta | null>(null);
  const [query, setQuery] = useState<ListQuery>(INITIAL_QUERY);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState<DemoForm | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [keepEdit, setKeepEdit] = useState<string | null>(null);
  const [keepNote, setKeepNote] = useState("");
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [hiddenRows, setHiddenRows] = useState<DemoRow[] | null>(null);

  /** `quiet`: arka plan yenilemesi; hata olursa eldeki liste kalır, ekranda hata yanıp sönmez. */
  const load = useCallback(
    async (quiet = false) => {
      try {
        const [list, info, hidden] = await Promise.all([
          demoAdminApi.list(accessToken),
          demoAdminApi.meta(accessToken),
          showHidden ? demoAdminApi.list(accessToken, true) : Promise.resolve(null),
        ]);
        setRows(list);
        setMeta(info);
        if (hidden) setHiddenRows(hidden);
        setRefreshedAt(Date.now());
        setError("");
      } catch (e) {
        if (!quiet) setError(e instanceof Error ? e.message : "Demo hesapları alınamadı.");
      }
    },
    [accessToken, showHidden],
  );

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  // Sayfada durulurken kendiliğinden yenile; sekme arka plandayken bekler, öne gelince hemen yeniler.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void load(true);
    };
    const timer = window.setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  async function removeRecord(id: string) {
    setBusyId(id);
    try {
      await demoAdminApi.hideRecord(accessToken, id);
      setRemoving(null);
      await load(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kayıt listeden kaldırılamadı.");
    } finally {
      setBusyId(null);
    }
  }

  async function restoreRecord(id: string) {
    setBusyId(id);
    try {
      await demoAdminApi.restoreRecord(accessToken, id);
      setError("");
      await load(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kayıt listeye geri alınamadı.");
    } finally {
      setBusyId(null);
    }
  }

  async function saveKeep() {
    setKeepNote("");
    const n = Number(keepEdit ?? meta?.finishedKeep);
    if (!Number.isInteger(n) || n < 5 || n > 1000) {
      setKeepNote("5 ile 1000 arasında bir sayı yazın.");
      return;
    }
    try {
      const saved = await demoAdminApi.setFinishedKeep(accessToken, n);
      setKeepEdit(null);
      setKeepNote(`Kaydedildi (${saved.finishedKeep}).`);
      await load(true);
    } catch (e) {
      setKeepNote(e instanceof Error ? e.message : "Kaydedilemedi.");
    }
  }

  const source = showHidden ? hiddenRows : rows;
  const visible = useMemo(() => filterDemos(source ?? [], showHidden ? { ...query, status: "all" } : query), [source, query, showHidden]);
  const patch = (next: Partial<ListQuery>) => setQuery((q) => ({ ...q, ...next }));
  const filtered = query.status !== "all" || query.search || query.plan || query.marketing;
  const iysWaiting = (rows ?? []).filter((r) => r.marketing.iys === "pending").length;

  return (
    <div className="max-w-6xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--pv-soluk)]">Müşterilerinize süreli, sınırlarını sizin belirlediğiniz hesaplar açın.</p>
          <p className="mt-0.5 text-xs text-[var(--pv-soluk)]" data-testid="demo-refreshed">
            Liste kendiliğinden yenilenir{refreshedAt ? ` · son güncelleme ${new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(refreshedAt))}` : ""}.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} aria-label="Listeyi yenile" className="rounded-xl border border-[var(--pv-cizgi)] p-2.5 text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]">
            <RefreshCw className="h-4 w-4" />
          </button>
          <button type="button" disabled={!meta} onClick={() => meta && setCreating(emptyForm(meta))} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--pv-dugme)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--pv-dugme)] disabled:opacity-60">
            <Plus className="h-4 w-4" aria-hidden /> Yeni demo hesabı
          </button>
        </div>
      </div>

      {error ? <p role="alert" className="rounded-lg border border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] px-3 py-2 text-sm text-red-100">{error}</p> : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Duruma göre süz">
        {STATUS_FILTERS.map((f) => {
          const count = (rows ?? []).filter((r) => matchesStatus(r, f.key)).length;
          const on = query.status === f.key;
          return (
            <button key={f.key} type="button" role="tab" aria-selected={on} onClick={() => patch({ status: f.key })} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${on ? "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-yazi)]" : "border-[var(--pv-cizgi)] text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]"}`}>
              {f.label} <span className={on ? "text-[var(--pv-ana)]" : "text-[var(--pv-soluk)]"}>{count}</span>
            </button>
          );
        })}
        <button type="button" role="tab" aria-selected={showHidden} onClick={() => { if (!showHidden) setHiddenRows(null); setShowHidden((v) => !v); }} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${showHidden ? "border-[var(--pv-ana)] bg-[var(--pv-ana-z)] text-[var(--pv-yazi)]" : "border-dashed border-[var(--pv-cizgi)] text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]"}`}>
          Kaldırılanlar
        </button>
      </div>
      {showHidden ? <p className="text-xs text-[var(--pv-soluk)]">Listeden kaldırılan kayıtlar. Kayda tıklayıp dökümünü (JSON) indirebilir ya da geri alma simgesiyle ana listeye döndürebilirsiniz.</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        <input className={`${adminInputClass} sm:max-w-xs`} placeholder="Ad, e-posta ya da şirket ara…" aria-label="Demo ara" value={query.search} onChange={(e) => patch({ search: e.target.value })} />
        <select className={`${selectClass} sm:max-w-[11rem]`} aria-label="Paket süzgeci" value={query.plan} onChange={(e) => patch({ plan: e.target.value as DemoPlanName | "" })}>
          <option value="" className={optionClass}>Tüm paketler</option>
          {(meta?.plans ?? []).map((p) => <option key={p} value={p} className={optionClass}>{PLAN_LABELS[p]}</option>)}
        </select>
        <select className={`${selectClass} sm:max-w-[13rem]`} aria-label="Sıralama" value={query.sort} onChange={(e) => patch({ sort: e.target.value as ListQuery["sort"] })}>
          <option value="newest" className={optionClass}>En yeni önce</option>
          <option value="ending" className={optionClass}>Bitişi en yakın önce</option>
        </select>
        <select className={`${selectClass} sm:max-w-[15rem]`} aria-label="Ticari ileti izni süzgeci" value={query.marketing} onChange={(e) => patch({ marketing: e.target.value as ListQuery["marketing"] })}>
          <option value="" className={optionClass}>İzin: tümü</option>
          <option value="granted" className={optionClass}>Ticari ileti izni verenler</option>
          <option value="iys" className={optionClass}>İYS'ye yüklenecekler</option>
        </select>
        {filtered ? <button type="button" className="text-sm font-semibold text-[var(--pv-ana)] hover:text-[var(--pv-ana)]" onClick={() => setQuery(INITIAL_QUERY)}>Süzgeci temizle</button> : null}
      </div>

      {iysWaiting > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--pv-sari-c)] bg-amber-500/[0.08] px-3 py-2 text-sm text-[var(--pv-sari)]">
          <span>{iysWaiting} demo kullanıcısının izin kaydı İYS'ye yüklenmeyi bekliyor. Yükleme dosyası "Onay kayıtları" ekranındadır.</span>
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => patch({ marketing: "iys" })}>Bunları göster</button>
        </div>
      ) : null}

      {source === null ? (
        error ? null : <p className="text-sm text-[var(--pv-soluk)]">Yükleniyor…</p>
      ) : visible.length === 0 ? (
        <EmptyState
          title={showHidden ? "Listeden kaldırılmış kayıt yok" : source.length === 0 ? "Henüz demo hesabı yok" : "Bu süzgece uyan hesap yok"}
          description={!showHidden && source.length === 0 ? "İlk demo hesabını oluşturduğunuzda burada listelenir." : undefined}
          ctaLabel={!showHidden && source.length === 0 && meta ? "Yeni demo hesabı" : undefined}
          onCta={!showHidden && source.length === 0 && meta ? () => setCreating(emptyForm(meta)) : undefined}
        />
      ) : (
        <>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--pv-soluk)]" data-testid="demo-legend">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden /> Süresi bitti</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-orange-400" aria-hidden /> 24 saatten az kaldı</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden /> 48 saatten az kaldı</span>
        </p>
        <ul className="space-y-2" data-testid="demo-list">
          {visible.map((row) => {
            const badge = STATUS_BADGE[row.status];
            const tone = rowTone(row);
            const toneStyle = tone ? TONE_STYLE[tone] : null;
            const removable = !showHidden && canRemoveFromList(row);
            const restorable = showHidden;
            return (
              <li key={row.id} className="relative">
                <button type="button" onClick={() => setOpenId(row.id)} className={`grid w-full gap-x-4 gap-y-2 rounded-2xl border px-4 py-3 text-left transition md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,1.2fr)] md:items-center ${removable || restorable ? "pr-14 md:pr-16" : ""} ${toneStyle ? toneStyle.card : "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] hover:border-[var(--pv-cizgi)] hover:bg-[var(--pv-yuzey)]"}`} data-tone={tone ?? "none"}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[var(--pv-yazi)]">{row.name || row.email}</span>
                    <span className="block truncate text-xs text-[var(--pv-soluk)]">{row.email}{row.company ? ` · ${row.company}` : ""}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>{badge.label}</span>
                    {tone === "urgent" || tone === "soon" ? <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${TONE_STYLE[tone].badge}`}>{TONE_STYLE[tone].label}</span> : null}
                    {row.releasedAt && row.status !== "CONVERTED" ? <span className="rounded-full border border-slate-500/45 bg-slate-500/12 px-2.5 py-0.5 text-[11px] font-bold text-[var(--pv-yazi)]">Ücretsiz hesapta</span> : null}
                    {row.marketing.permission === "granted" ? <span className="rounded-full border border-[var(--pv-yesil)] bg-[var(--pv-yesil-z)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pv-yesil)]">İleti izni var</span> : null}
                    {row.marketing.iys === "pending" ? <span className="rounded-full border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pv-sari)]">İYS bekliyor</span> : null}
                    {row.emailStatus === "FAILED" ? <span className="rounded-full border border-[var(--pv-kirmizi)] bg-[var(--pv-kirmizi-z)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pv-kirmizi)]">E-posta gitmedi</span> : null}
                  </span>
                  <span className="text-xs text-[var(--pv-yazi)]">
                    <span className={`block ${toneStyle ? toneStyle.text : ""}`}>{PLAN_LABELS[row.plan]} · {periodText(row)}</span>
                    <span className="block text-[var(--pv-soluk)]">Son giriş: {row.lastLoginAt ? adminDate(row.lastLoginAt) : "hiç"}</span>
                  </span>
                  <span className="text-xs text-[var(--pv-yazi)] md:text-right">
                    <span className="block">İşlem {row.usage.ops} / {row.usage.opsTotal ?? "∞"}</span>
                    <span className="block text-[var(--pv-soluk)]">Yapay zekâ {row.usage.ai} / {row.usage.aiTotal}</span>
                  </span>
                </button>
                {removable ? (
                  <button
                    type="button"
                    aria-label={`${row.email} kaydını listeden kaldır`}
                    title="Listeden kaldır (hesap ve demo geçmişi silinmez)"
                    onClick={() => setRemoving(row.id)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-[var(--pv-cizgi)] p-2 text-[var(--pv-yazi)] hover:border-[var(--pv-kirmizi)] hover:bg-[var(--pv-kirmizi-z)] hover:text-[var(--pv-kirmizi)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                ) : null}
                {restorable ? (
                  <button
                    type="button"
                    aria-label={`${row.email} kaydını listeye geri al`}
                    title="Ana listeye geri al"
                    disabled={busyId === row.id}
                    onClick={() => void restoreRecord(row.id)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-[var(--pv-cizgi)] p-2 text-[var(--pv-yazi)] hover:border-[var(--pv-ana)] hover:bg-[var(--pv-ana-z)] hover:text-[var(--pv-ana)] disabled:opacity-60"
                  >
                    <Undo2 className="h-4 w-4" aria-hidden />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
        </>
      )}

      {meta ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 py-2 text-xs text-[var(--pv-soluk)]" data-testid="demo-keep">
          <label htmlFor="demo-keep-input">Biten kayıtlardan en yeni</label>
          <input id="demo-keep-input" type="number" min={5} max={1000} inputMode="numeric" className={`${adminInputClass} !w-20 !py-1`} value={keepEdit ?? String(meta.finishedKeep)} onChange={(e) => setKeepEdit(e.target.value)} />
          <span>tanesi listede tutulur; yenisi bitince en eskisi listeden kalkar. Hesaplar ve demo geçmişi silinmez.</span>
          <button type="button" className="rounded-lg border border-[var(--pv-cizgi)] px-2.5 py-1 font-semibold text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]" onClick={() => void saveKeep()}>Kaydet</button>
          {keepNote ? <span role="status" className={keepNote.startsWith("Kaydedildi") ? "text-[var(--pv-yesil)]" : "text-[var(--pv-sari)]"}>{keepNote}</span> : null}
        </div>
      ) : null}

      <ConfirmModal
        open={removing !== null}
        title="Kayıt listeden kaldırılsın mı?"
        message={`${rows?.find((r) => r.id === removing)?.email ?? "Bu kayıt"} yönetici listesinden kalkar. Hesap, demo geçmişi ve kullanıcının indirdiği veri dosyasındaki demo bilgisi silinmez; yalnız bu listede görünmez.`}
        confirmLabel="Listeden kaldır"
        variant="danger"
        busy={busyId !== null}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (removing) await removeRecord(removing);
        }}
      />

      {creating && meta ? <DemoCreatePanel accessToken={accessToken} meta={meta} initialForm={creating} onClose={() => setCreating(null)} onCreated={() => void load()} /> : null}
      {openId && meta ? (
        <DemoDetailPanel
          key={openId}
          accessToken={accessToken}
          meta={meta}
          id={openId}
          onClose={() => setOpenId(null)}
          onChanged={() => void load()}
          onClone={(source) => {
            setOpenId(null);
            setCreating(cloneForm(meta, source));
          }}
        />
      ) : null}
    </div>
  );
}
