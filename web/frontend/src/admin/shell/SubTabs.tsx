import { ChevronLeft } from "lucide-react";
import type { AdminTabId } from "./panelNav";

export function SubTabs({ tabs, active, onChange }: { tabs: { id: AdminTabId; label: string }[]; active: AdminTabId; onChange: (id: AdminTabId) => void }) {
  if (tabs.length < 2) return null;
  return (
    <div role="tablist" className="mx-4 mt-4 flex flex-wrap gap-x-5 border-b border-[var(--pv-cizgi)] md:mx-8">
      {tabs.map((t) => {
        const act = t.id === active;
        return (
          <button key={t.id} type="button" role="tab" aria-selected={act} onClick={() => onChange(t.id)}
            className={`-mb-px border-b-2 px-0.5 py-2.5 text-sm font-semibold transition ${act ? "border-[var(--pv-ana)] text-[var(--pv-yazi)]" : "border-transparent text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)]"}`}>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function BackToSettings({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <div className="mx-4 mt-4 md:mx-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--pv-ana)] hover:underline">
        <ChevronLeft className="h-4 w-4" aria-hidden />Ayarlar
        <span className="font-normal text-[var(--pv-soluk)]"> / {label}</span>
      </button>
    </div>
  );
}
