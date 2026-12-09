/** Yazı editörü — küçük arayüz parçaları (düğme, seçim kutusu, renk seçici, tablo ızgarası). */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

export function Btn({ icon, label, active, disabled, onClick, title, wide }: { icon: ReactNode; label?: string; active?: boolean; disabled?: boolean; onClick: () => void; title?: string; wide?: boolean }) {
  return (
    <button
      type="button"
      data-tip={title ?? label}
      aria-label={title ?? label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${wide ? "min-w-[4.2rem] flex-col gap-1 px-2.5" : "h-9 min-w-9"} ${active ? "bg-violet-600 text-white" : "text-slate-200 hover:bg-white/10"}`}
    >
      {icon}
      {label && wide && <span className="text-xs leading-none">{label}</span>}
    </button>
  );
}



export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-col items-stretch border-r border-white/10 px-2 last:border-r-0">
      <div className="flex flex-1 flex-wrap items-center gap-0.5">{children}</div>
      <div className="pt-0.5 text-center text-[11px] font-medium uppercase tracking-wide text-slate-400">{title}</div>
    </div>
  );
}

export function Sel<T extends string | number>({ value, onChange, options, width, title }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; width?: string; title: string }) {
  return (
    <select
      data-tip={title}
      aria-label={title}
      value={String(value)}
      onChange={(e) => {
        const o = options.find((x) => String(x.value) === e.target.value);
        if (o) onChange(o.value);
      }}
      className={`h-9 rounded-md border border-white/10 bg-slate-800 px-2 text-sm text-white [color-scheme:dark] ${width ?? ""}`}
    >
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)} className="bg-slate-900">{o.label}</option>
      ))}
    </select>
  );
}

/** Açılır kutular şeridin kaydırma alanından taşabilsin diye ekrana sabitlenir. */
function popPos(el: HTMLElement | null): React.CSSProperties {
  const r = el?.getBoundingClientRect();
  return r ? { top: r.bottom + 4, left: Math.min(r.left, window.innerWidth - 220) } : {};
}

const SWATCHES = [
  "#000000", "#434343", "#666666", "#999999", "#cccccc", "#ffffff",
  "#dc2626", "#f97316", "#eab308", "#16a34a", "#0891b2", "#2563eb", "#7c3aed", "#db2777",
  "#fecaca", "#fed7aa", "#fef08a", "#bbf7d0", "#a5f3fc", "#bfdbfe", "#ddd6fe", "#fbcfe8",
];

/** Açılır renk paleti + özel renk. `none` verilirse "renk yok" seçeneği çıkar. */
export function ColorBtn({ icon, title, value, onPick, onClear, wide, label }: { icon: ReactNode; title: string; value?: string | null; onPick: (c: string) => void; onClear?: () => void; wide?: boolean; label?: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as globalThis.Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button type="button" data-tip={title} aria-label={title} onMouseDown={(e) => e.preventDefault()} onClick={() => { setPos(popPos(ref.current)); setOpen((o) => !o); }} className={`inline-flex items-center justify-center gap-1 rounded-md text-xs text-slate-200 hover:bg-white/10 ${wide ? "min-w-[4.2rem] flex-col gap-1 px-2.5 py-1.5" : "h-9 min-w-9 flex-col px-1.5"}`}>
        {icon}
        {label && wide ? <span className="text-xs leading-none">{label}</span> : <span className="h-[3px] w-4 rounded" style={{ background: value || "transparent", outline: value ? undefined : "1px solid #64748b" }} />}
      </button>
      {open && (
        <div style={pos} className="fixed z-[70] w-[190px] rounded-lg border border-white/10 bg-slate-900 p-2 shadow-xl">
          <div className="grid grid-cols-8 gap-1">
            {SWATCHES.map((c) => (
              <button key={c} type="button" aria-label={c} onClick={() => { onPick(c); setOpen(false); }} className="h-5 w-5 rounded border border-white/20" style={{ background: c }} />
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-200">
            Özel
            <input type="color" value={value && /^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onPick(e.target.value)} className="h-6 w-10 cursor-pointer border-0 bg-transparent p-0" />
          </label>
          {onClear && <button type="button" onClick={() => { onClear(); setOpen(false); }} className="mt-1 w-full rounded-md bg-white/10 py-1 text-[11px] text-slate-200 hover:bg-white/15">Rengi kaldır</button>}
        </div>
      )}
    </div>
  );
}

/** Açılır menü (Ekle sekmesindeki seçenekler için). */
export function Menu({ icon, label, children, wide = true }: { icon: ReactNode; label: string; children: (close: () => void) => ReactNode; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as globalThis.Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <Btn icon={icon} label={label} wide={wide} active={open} onClick={() => { setPos(popPos(ref.current)); setOpen((o) => !o); }} />
      {open && <div style={pos} className="fixed z-[70] min-w-[200px] rounded-lg border border-white/10 bg-slate-900 p-1.5 shadow-xl">{children(() => setOpen(false))}</div>}
    </div>
  );
}

export function MenuItem({ icon, children, onClick, checked }: { icon?: ReactNode; children: ReactNode; onClick: () => void; checked?: boolean }) {
  return (
    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onClick} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-100 hover:bg-white/10">
      <span className="w-4 shrink-0">{icon}</span>
      <span className="flex-1">{children}</span>
      {checked && <Check className="h-3.5 w-3.5 text-violet-300" />}
    </button>
  );
}

/** Word'deki gibi fareyle satır × sütun seçilen tablo ızgarası. */
export function TableGrid({ onPick }: { onPick: (rows: number, cols: number) => void }) {
  const [hover, setHover] = useState<[number, number]>([0, 0]);
  const R = 8;
  const C = 10;
  return (
    <div className="p-1">
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${C}, 1.25rem)` }} onMouseLeave={() => setHover([0, 0])}>
        {Array.from({ length: R * C }, (_, i) => {
          const r = Math.floor(i / C) + 1;
          const c = (i % C) + 1;
          const on = r <= hover[0] && c <= hover[1];
          return <button key={i} type="button" aria-label={`${r} × ${c}`} onMouseEnter={() => setHover([r, c])} onClick={() => onPick(r, c)} className={`h-5 w-5 rounded-sm border ${on ? "border-violet-300 bg-violet-500/60" : "border-white/20 bg-slate-800"}`} />;
        })}
      </div>
      <p className="mt-1.5 text-center text-xs text-slate-200">{hover[0] ? `${hover[0]} satır × ${hover[1]} sütun` : "Tablo boyutunu seçin"}</p>
    </div>
  );
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block text-xs text-slate-300">
    {label}
    <div className="mt-0.5">{children}</div>
  </label>
);

export const inputCls = "h-9 w-full rounded-md border border-white/10 bg-slate-800 px-2 text-sm text-white outline-none focus:border-violet-400 [color-scheme:dark]";

/** İmleç bir düğmenin üzerinde ~0,5 sn beklerse ne işe yaradığını anlatan kutucuk gösterir (data-tip özniteliği). */
export function useTooltips(tips: Record<string, string>) {
  const [tip, setTip] = useState<{ title: string; text: string; x: number; y: number } | null>(null);
  const timer = useRef<number | null>(null);
  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setTip(null);
  };
  const onMouseOver = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest?.("[data-tip]") as HTMLElement | null;
    if (!el) return;
    const raw = el.getAttribute("data-tip") ?? "";
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      const key = raw.replace(/\s*\(.*\)$/, "").trim();
      setTip({ title: raw, text: tips[raw] ?? tips[key] ?? "", x: Math.min(Math.max(8, r.left + r.width / 2), window.innerWidth - 8), y: r.bottom + 8 });
    }, 500);
  };
  const onMouseOut = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest?.("[data-tip]");
    if (el && !(el as HTMLElement).contains(e.relatedTarget as globalThis.Node | null)) clear();
  };
  const bubble = tip ? (
    <div className="pointer-events-none fixed z-[300] max-w-[240px] -translate-x-1/2 rounded-lg border border-white/15 bg-slate-950 px-3 py-2 shadow-xl" style={{ left: tip.x, top: tip.y }} role="tooltip">
      <div className="text-xs font-semibold text-white">{tip.title}</div>
      {tip.text && <div className="mt-0.5 text-xs leading-snug text-slate-300">{tip.text}</div>}
    </div>
  ) : null;
  return { handlers: { onMouseOver, onMouseOut, onMouseDown: clear, onWheel: clear }, bubble };
}
