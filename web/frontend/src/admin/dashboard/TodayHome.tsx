import { AlertTriangle, ChevronRight, CreditCard, Receipt } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  fetchAdminAppSettings,
  fetchAdminPayments,
  fetchAdminPaymentsSummary,
  type AdminOverview,
  type AdminPaymentRow,
  type AdminPaymentsSummary,
  type AppSettingsPayload,
} from "../../api/admin";
import { pdfToolLabelTr } from "../lib/pdfToolLabels";
import type { AdminTabId } from "../shell/panelNav";

const tl = (n: number) => `${Math.round(n).toLocaleString("tr-TR")} TL`;
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function Card({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-base font-bold text-[var(--pv-yazi)]">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-5">
      <p className="text-sm text-[var(--pv-soluk)]">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-[var(--pv-yazi)]">{value}</p>
      <p className="mt-2 text-xs text-[var(--pv-soluk)]">{sub}</p>
    </div>
  );
}

function Pill({ on, children }: { on: boolean | null; children: React.ReactNode }) {
  const cls =
    on === null
      ? "bg-[var(--pv-yuzey2)] text-[var(--pv-soluk)]"
      : on
        ? "bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]"
        : "bg-[var(--pv-sari-z)] text-[var(--pv-sari)]";
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}

function Row({ title, sub, right }: { title: string; sub: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-[var(--pv-cizgi)] py-3 first:border-t-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--pv-yazi)]">{title}</p>
        <p className="truncate text-xs text-[var(--pv-soluk)]">{sub}</p>
      </div>
      {right}
    </div>
  );
}

export function TodayHome({
  overview,
  accessToken,
  onGo,
  legacy,
}: {
  overview: AdminOverview;
  accessToken: string;
  onGo: (tab: AdminTabId) => void;
  legacy: React.ReactNode;
}) {
  const [summary, setSummary] = useState<AdminPaymentsSummary | null>(null);
  const [recent, setRecent] = useState<AdminPaymentRow[] | null>(null);
  const [app, setApp] = useState<AppSettingsPayload | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    let dead = false;
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 13);
    void Promise.allSettled([
      fetchAdminPaymentsSummary(accessToken, { from: ymd(from), to: ymd(to), group: "day" }),
      fetchAdminPayments(accessToken, { limit: "5", status: "completed" }),
      fetchAdminAppSettings(accessToken),
    ]).then(([s, p, a]) => {
      if (dead) return;
      if (s.status === "fulfilled") setSummary(s.value);
      if (p.status === "fulfilled") setRecent(p.value.rows);
      if (a.status === "fulfilled") setApp(a.value);
      if ([s, p, a].some((x) => x.status === "rejected")) setWarn("Satış ve durum bilgilerinin bir kısmı yüklenemedi. Sayfayı yenileyip tekrar deneyin.");
    });
    return () => {
      dead = true;
    };
  }, [accessToken]);

  const days = useMemo(() => {
    const map = new Map((summary?.rows ?? []).map((r) => [r.period, r.paidTotal - r.refundedTotal]));
    const out: { label: string; v: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      out.push({ label: i === 0 ? "Bugün" : `${d.getDate()}.${d.getMonth() + 1}`, v: map.get(ymd(d)) ?? 0 });
    }
    return out;
  }, [summary]);
  const max = Math.max(1, ...days.map((d) => d.v));
  const todaySales = days[days.length - 1]?.v ?? 0;

  const todayKey = overview.usageDateUtc;
  const regToday = overview.registrationsByDay?.find((d) => d.date === todayKey)?.count ?? 0;
  const visitorsToday = overview.anonymousSessionsToday + overview.registeredSessionsToday;
  const topTools = overview.mostUsedTOOLS.slice(0, 4);
  const maxTool = Math.max(1, ...topTools.map((t) => t.operationsAttributed));

  const pending = [
    overview.checkoutsPending > 0
      ? { icon: <CreditCard className="h-5 w-5" aria-hidden />, title: `${overview.checkoutsPending} ödeme bekliyor`, sub: "Satışlar", go: "payments" as AdminTabId }
      : null,
  ].filter(Boolean) as { icon: React.ReactNode; title: string; sub: string; go: AdminTabId }[];

  return (
    <div className="space-y-4">
      {warn ? (
        <div className="flex items-start gap-2 rounded-xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-4 py-3 text-sm font-medium text-[var(--pv-sari)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {warn}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Satış" value={summary ? tl(todaySales) : "…"} sub="bugün, iadeler düşülmüş" />
        <Kpi label="Yeni üye" value={String(regToday)} sub={`toplam ${overview.totalUsers.toLocaleString("tr-TR")} üye`} />
        <Kpi label="Ziyaretçi" value={visitorsToday.toLocaleString("tr-TR")} sub={`${overview.anonymousPageViewsToday.toLocaleString("tr-TR")} sayfa gösterimi`} />
        <Kpi label="Şu an sitede" value={String(overview.distinctSessionsActiveNow)} sub={`${overview.registeredUsersActiveNow} üye, ${overview.anonymousSessionsActiveNow} misafir`} />
      </div>

      <Card title="Bekleyen işler">
        {pending.length === 0 ? (
          <p className="text-sm text-[var(--pv-soluk)]">Şu an sizi bekleyen bir iş yok.</p>
        ) : (
          pending.map((p) => (
            <button key={p.title} type="button" onClick={() => onGo(p.go)} className="flex w-full items-center gap-3 rounded-xl text-left hover:bg-[var(--pv-yuzey2)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--pv-sari-z)] text-[var(--pv-sari)]">{p.icon}</span>
              <span className="flex-1">
                <span className="block text-sm font-bold text-[var(--pv-yazi)]">{p.title}</span>
                <span className="block text-xs text-[var(--pv-soluk)]">{p.sub}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--pv-soluk)]" aria-hidden />
            </button>
          ))
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card
            title="Satış"
            aside={
              <button type="button" onClick={() => onGo("payments")} className="text-sm font-semibold text-[var(--pv-ana)] hover:underline">
                Satışlara git
              </button>
            }
          >
            <p className="mb-3 -mt-2 text-xs text-[var(--pv-soluk)]">son 14 gün, TL</p>
            <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Son 14 günün satış tutarları">
              {days.map((d, i) => (
                <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[10px] font-semibold tabular-nums text-[var(--pv-soluk)]">{d.v > 0 ? Math.round(d.v) : ""}</span>
                  <div
                    className={`w-full rounded-t ${i === days.length - 1 ? "bg-[var(--pv-ana)]" : "bg-[var(--pv-ana)] opacity-45"}`}
                    style={{ height: `${Math.max(d.v > 0 ? 4 : 1, (d.v / max) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-[var(--pv-soluk)]">
              <span>{days[0]?.label}</span>
              <span>{days[7]?.label}</span>
              <span>Bugün</span>
            </div>
          </Card>
        </div>
        <Card
          title="Son satışlar"
          aside={
            <button type="button" onClick={() => onGo("payments")} className="text-sm font-semibold text-[var(--pv-ana)] hover:underline">
              Tümü
            </button>
          }
        >
          {recent === null ? <p className="text-sm text-[var(--pv-soluk)]">Yükleniyor…</p> : null}
          {recent && recent.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-6 text-center">
              <Receipt className="h-6 w-6 text-[var(--pv-soluk)]" aria-hidden />
              <p className="text-sm font-semibold text-[var(--pv-yazi)]">Henüz satış yok</p>
              <p className="text-xs text-[var(--pv-soluk)]">İlk ödeme geldiğinde burada görünür.</p>
            </div>
          ) : null}
          {recent?.map((p) => (
            <Row
              key={p.conversationId}
              title={p.user.name || p.user.email}
              sub={`${p.plan}${p.billingCycle ? `, ${p.billingCycle}` : ""} · ${new Date(p.completedAt ?? p.createdAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`}
              right={<span className="shrink-0 text-sm font-bold tabular-nums text-[var(--pv-yazi)]">{tl(p.amount)}</span>}
            />
          ))}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Sistem durumu"
          aside={
            <button type="button" onClick={() => onGo("autoheal")} className="text-sm font-semibold text-[var(--pv-ana)] hover:underline">
              Ayrıntı
            </button>
          }
        >
          <Row title="Bakım modu" sub={app?.globalMaintenanceMode ? "Ziyaretçiler siteyi göremiyor" : "Ziyaretçiler siteyi görüyor"} right={<Pill on={app ? !app.globalMaintenanceMode : null}>{app ? (app.globalMaintenanceMode ? "Açık" : "Kapalı") : "…"}</Pill>} />
          <Row title="Bekleyen ödeme" sub="Tamamlanmamış ödeme sayfaları" right={<Pill on={overview.checkoutsPending === 0}>{overview.checkoutsPending}</Pill>} />
        </Card>
        <Card
          title="En çok kullanılan araçlar"
          aside={
            <button type="button" onClick={() => onGo("analytics")} className="text-sm font-semibold text-[var(--pv-ana)] hover:underline">
              Tümü
            </button>
          }
        >
          {topTools.length === 0 ? <p className="text-sm text-[var(--pv-soluk)]">Henüz veri yok</p> : null}
          <ul className="space-y-3">
            {topTools.map((t) => (
              <li key={t.featureKey}>
                <div className="flex justify-between text-sm">
                  <span className="truncate text-[var(--pv-yazi)]">{pdfToolLabelTr(t.featureKey)}</span>
                  <span className="font-bold tabular-nums text-[var(--pv-yazi)]">{t.operationsAttributed}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--pv-yuzey2)]">
                  <div className="h-full rounded-full bg-[var(--pv-ana)]" style={{ width: `${Math.max(3, (t.operationsAttributed / maxTool) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
          className="rounded-lg border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-4 py-2.5 text-sm font-semibold text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]"
        >
          {showMore ? "Ayrıntılı genel bakışı gizle" : "Ayrıntılı genel bakışı göster"}
        </button>
        {showMore ? <div className="mt-4">{legacy}</div> : null}
      </div>
    </div>
  );
}
