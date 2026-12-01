/** Yönetim paneli → Demo hesapları: süzülebilir liste. */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { demoAdminApi, type DemoDetail, type DemoMeta, type DemoRow } from "../../api/demoAdmin";
import type { DemoPlanName } from "../../api/demo";
import { adminInputClass } from "../mosaic/adminPrimitives";
import { EmptyState } from "../mosaic/EmptyState";
import { DemoCreatePanel } from "./DemoCreatePanel";
import { DemoDetailPanel } from "./DemoDetailPanel";
import {
  adminDate,
  emptyForm,
  filterDemos,
  matchesStatus,
  PLAN_LABELS,
  STATUS_BADGE,
  STATUS_FILTERS,
  type DemoForm,
  type ListQuery,
} from "./demoAdminModel";
import { optionClass, selectClass } from "./DemoSettingsSections";

const INITIAL_QUERY: ListQuery = { status: "all", search: "", plan: "", onlyMailFailed: false, marketing: "", sort: "newest" };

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

  const load = useCallback(async () => {
    try {
      const [list, info] = await Promise.all([demoAdminApi.list(accessToken), demoAdminApi.meta(accessToken)]);
      setRows(list);
      setMeta(info);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Demo hesapları alınamadı.");
    }
  }, [accessToken]);

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  const visible = useMemo(() => filterDemos(rows ?? [], query), [rows, query]);
  const patch = (next: Partial<ListQuery>) => setQuery((q) => ({ ...q, ...next }));
  const filtered = query.status !== "all" || query.search || query.plan || query.onlyMailFailed || query.marketing;
  const iysWaiting = (rows ?? []).filter((r) => r.marketing.iys === "pending").length;

  return (
    <div className="max-w-6xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">Müşterilerinize süreli, sınırlarını sizin belirlediğiniz hesaplar açın.</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} aria-label="Listeyi yenile" className="rounded-xl border border-slate-600/60 p-2.5 text-slate-300 hover:bg-slate-800">
            <RefreshCw className="h-4 w-4" />
          </button>
          <button type="button" disabled={!meta} onClick={() => meta && setCreating(emptyForm(meta))} className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-cyan-500 disabled:opacity-60">
            <Plus className="h-4 w-4" aria-hidden /> Yeni demo hesabı
          </button>
        </div>
      </div>

      {error ? <p role="alert" className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-sm text-red-100">{error}</p> : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Duruma göre süz">
        {STATUS_FILTERS.map((f) => {
          const count = (rows ?? []).filter((r) => matchesStatus(r, f.key)).length;
          const on = query.status === f.key;
          return (
            <button key={f.key} type="button" role="tab" aria-selected={on} onClick={() => patch({ status: f.key })} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${on ? "border-cyan-400/60 bg-cyan-500/20 text-white" : "border-slate-700 text-slate-300 hover:bg-slate-800"}`}>
              {f.label} <span className={on ? "text-cyan-200" : "text-slate-400"}>{count}</span>
            </button>
          );
        })}
      </div>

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
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" className="h-4 w-4 accent-cyan-500" checked={query.onlyMailFailed} onChange={(e) => patch({ onlyMailFailed: e.target.checked })} />
          E-postası gönderilemeyenler
        </label>
        {filtered ? <button type="button" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200" onClick={() => setQuery(INITIAL_QUERY)}>Süzgeci temizle</button> : null}
      </div>

      {iysWaiting > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3 py-2 text-sm text-amber-100">
          <span>{iysWaiting} demo kullanıcısının izin kaydı İYS'ye yüklenmeyi bekliyor. Yükleme dosyası "Onay kayıtları" ekranındadır.</span>
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => patch({ marketing: "iys" })}>Bunları göster</button>
        </div>
      ) : null}

      {rows === null ? (
        error ? null : <p className="text-sm text-slate-400">Yükleniyor…</p>
      ) : visible.length === 0 ? (
        <EmptyState
          title={rows.length === 0 ? "Henüz demo hesabı yok" : "Bu süzgece uyan hesap yok"}
          description={rows.length === 0 ? "İlk demo hesabını oluşturduğunuzda burada listelenir." : undefined}
          ctaLabel={rows.length === 0 && meta ? "Yeni demo hesabı" : undefined}
          onCta={rows.length === 0 && meta ? () => setCreating(emptyForm(meta)) : undefined}
        />
      ) : (
        <ul className="space-y-2" data-testid="demo-list">
          {visible.map((row) => {
            const badge = STATUS_BADGE[row.status];
            return (
              <li key={row.id}>
                <button type="button" onClick={() => setOpenId(row.id)} className="grid w-full gap-x-4 gap-y-2 rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-left transition hover:border-slate-600 hover:bg-slate-900 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,1.2fr)] md:items-center">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">{row.name || row.email}</span>
                    <span className="block truncate text-xs text-slate-400">{row.email}{row.company ? ` · ${row.company}` : ""}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>{badge.label}</span>
                    {row.endingSoon ? <span className="rounded-full border border-amber-400/40 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">Yakında bitiyor</span> : null}
                    {row.releasedAt && row.status !== "CONVERTED" ? <span className="rounded-full border border-slate-500/45 bg-slate-500/12 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">Ücretsiz hesapta</span> : null}
                    {row.marketing.permission === "granted" ? <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">İleti izni var</span> : null}
                    {row.marketing.iys === "pending" ? <span className="rounded-full border border-amber-400/40 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">İYS bekliyor</span> : null}
                    {row.emailStatus === "FAILED" ? <span className="rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-200">E-posta gitmedi</span> : null}
                  </span>
                  <span className="text-xs text-slate-300">
                    <span className="block">{PLAN_LABELS[row.plan]} · {periodText(row)}</span>
                    <span className="block text-slate-400">Son giriş: {row.lastLoginAt ? adminDate(row.lastLoginAt) : "hiç"}</span>
                  </span>
                  <span className="text-xs text-slate-300 md:text-right">
                    <span className="block">İşlem {row.usage.ops} / {row.usage.opsTotal ?? "∞"}</span>
                    <span className="block text-slate-400">Yapay zekâ {row.usage.ai} / {row.usage.aiTotal}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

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
