import { ChevronRight, CreditCard, Globe, History, Image as ImageIcon, Search, ShieldCheck, Activity, Wrench, AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import { SETTINGS_ENTRIES, type AdminTabId, type SettingsEntry } from "./panelNav";

const ICONS = { globe: Globe, image: ImageIcon, wrench: Wrench, card: CreditCard, shield: ShieldCheck, pulse: Activity, history: History } as const;

export function SettingsHub({ onOpen }: { onOpen: (tab: AdminTabId) => void }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr");
    return s ? SETTINGS_ENTRIES.filter((e) => `${e.label} ${e.desc}`.toLocaleLowerCase("tr").includes(s)) : SETTINGS_ENTRIES;
  }, [q]);
  const groups = useMemo(() => {
    const m = new Map<string, SettingsEntry[]>();
    for (const e of list) m.set(e.group, [...(m.get(e.group) ?? []), e]);
    return [...m.entries()];
  }, [list]);

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-[var(--pv-soluk)]" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ayar ara: bakım, fatura, logo..." aria-label="Ayar ara"
          className="w-full bg-transparent text-sm text-[var(--pv-yazi)] outline-none placeholder:text-[var(--pv-soluk)]" />
      </label>
      <div className="flex items-start gap-2 rounded-xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-4 py-3 text-sm font-medium text-[var(--pv-sari)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Buradaki değişikliklerin çoğu sitede hemen görünür. Önemli olanlar önce onay ister.
      </div>
      {groups.length === 0 ? <p className="py-8 text-center text-sm text-[var(--pv-soluk)]">Eşleşen ayar yok. Aramayı değiştirin.</p> : null}
      {groups.map(([g, items]) => (
        <section key={g}>
          <h2 className="mb-2 px-1 text-[11px] font-bold uppercase tracking-widest text-[var(--pv-soluk)]">{g}</h2>
          <div className="grid overflow-hidden rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] md:grid-cols-2">
            {items.map((e) => {
              const Ic = ICONS[e.icon];
              return (
                <button key={e.id} type="button" onClick={() => onOpen(e.target)}
                  className="flex items-center gap-3 border-b border-[var(--pv-cizgi)] px-4 py-4 text-left transition last:border-b-0 hover:bg-[var(--pv-yuzey2)] md:[&:nth-child(odd)]:border-r">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--pv-yuzey2)] text-[var(--pv-ana)]"><Ic className="h-5 w-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[var(--pv-yazi)]">{e.label}</span>
                    <span className="block text-xs text-[var(--pv-soluk)]">{e.desc}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--pv-soluk)]" aria-hidden />
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
