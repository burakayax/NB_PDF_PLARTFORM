import { HelpCircle, Search } from "lucide-react";
import { useId, useState, type ReactNode, type SelectHTMLAttributes, type InputHTMLAttributes } from "react";
import type { Delta } from "./delta";

/** Panel v2 ortak parçaları: kart, kutu, rozet, avatar, süzgeç alanları, "?" bilgi düğmesi. Renkler panel-v2.css değişkenlerinden. */

export const PV_CARD = "rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]";

export function PvCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`${PV_CARD} ${className}`}>{children}</section>;
}

export function DeltaText({ d, suffix }: { d: Delta; suffix?: string }) {
  const color = d.tone === "up" ? "text-[var(--pv-yesil)]" : d.tone === "down" ? "text-[var(--pv-kirmizi)]" : "text-[var(--pv-soluk)]";
  const arrow = d.tone === "up" ? "▲ " : d.tone === "down" ? "▼ " : "";
  return (
    <span className="text-xs text-[var(--pv-soluk)]">
      <b className={color}>{arrow}{d.text}</b>{suffix ? ` ${suffix}` : ""}
    </span>
  );
}

export function PvKpi({ label, value, sub, delta, suffix }: { label: string; value: string; sub?: ReactNode; delta?: Delta; suffix?: string }) {
  return (
    <div className={`${PV_CARD} min-w-0 p-4 sm:p-5`}>
      <p className="truncate text-sm text-[var(--pv-soluk)]">{label}</p>
      <p className="mt-2 truncate text-2xl font-bold tabular-nums tracking-tight text-[var(--pv-yazi)] sm:text-3xl" title={value}>{value}</p>
      <div className="mt-2 min-h-[16px] text-xs text-[var(--pv-soluk)]">{delta ? <DeltaText d={delta} suffix={suffix} /> : sub}</div>
    </div>
  );
}

export type PillTone = "green" | "amber" | "red" | "gray" | "blue";
const PILL: Record<PillTone, string> = {
  green: "bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]",
  amber: "bg-[var(--pv-sari-z)] text-[var(--pv-sari)]",
  red: "bg-[var(--pv-kirmizi-z)] text-[var(--pv-kirmizi)]",
  gray: "bg-[var(--pv-yuzey2)] text-[var(--pv-soluk)]",
  blue: "bg-[var(--pv-ana-z)] text-[var(--pv-ana)]",
};
export function Pill({ tone, children, dot = true }: { tone: PillTone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${PILL[tone]}`}>
      {dot ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden /> : null}
      <span className="truncate">{children}</span>
    </span>
  );
}

export function Avatar({ name }: { name: string }) {
  const ini = (name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toLocaleUpperCase("tr")).join("") || "?";
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--pv-yuzey2)] text-xs font-bold text-[var(--pv-soluk)]">{ini}</span>;
}

const FIELD = "h-10 w-full rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 text-sm text-[var(--pv-yazi)] outline-none placeholder:text-[var(--pv-soluk)] focus:border-[var(--pv-ana)]";

export function PvSearch(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="relative block min-w-0 flex-1 basis-full sm:basis-[220px]">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pv-soluk)]" aria-hidden />
      <input {...props} className={`${FIELD} pl-9 ${props.className ?? ""}`} />
    </label>
  );
}

export function PvInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${FIELD} ${props.className ?? ""}`} />;
}

/** Koyu temada açılır liste beyaz kalmasın: [color-scheme:dark] + option bg-slate-900 (açıkta panel-v2.css açığa çevirir). */
export function PvSelect({ children, className = "", ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={`${FIELD} [color-scheme:dark] pr-8 ${className}`}>
      {children}
    </select>
  );
}

export function PvBtn({ tone = "ghost", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "ghost" | "primary" | "danger" }) {
  const cls =
    tone === "primary"
      ? "bg-[var(--pv-dugme)] text-white hover:opacity-90"
      : tone === "danger"
        ? "border border-[var(--pv-kirmizi)] text-[var(--pv-kirmizi)] hover:bg-[var(--pv-kirmizi-z)]"
        : "border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)]";
  return <button type="button" {...rest} className={`inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3.5 text-sm font-semibold transition disabled:opacity-50 ${cls} ${className}`} />;
}

export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] p-1">
      {options.map((o) => (
        <button key={String(o.id)} type="button" onClick={() => onChange(o.id)} aria-pressed={o.id === value}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${o.id === value ? "bg-[var(--pv-yuzey)] text-[var(--pv-yazi)] shadow-sm ring-1 ring-[var(--pv-cizgi)]" : "text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)]"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Sade "?" bilgi düğmesi: eski "Nasıl kullanılır" kutuları bunun içine alındı. */
export function InfoHint({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="inline-block max-w-full align-middle">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={id} aria-label={`${title}: bilgi`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--pv-cizgi)] text-[var(--pv-soluk)] hover:text-[var(--pv-ana)]">
        <HelpCircle className="h-4 w-4" aria-hidden />
      </button>
      {open ? (
        <div id={id} className="mt-2 max-w-2xl rounded-xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] px-4 py-3 text-sm text-[var(--pv-sari)]">
          <p className="font-semibold">{title}</p>
          <div className="mt-1 space-y-1 text-[13px]">{children}</div>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyBox({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
      <p className="text-sm font-bold text-[var(--pv-yazi)]">{title}</p>
      <p className="text-xs text-[var(--pv-soluk)]">{text}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function SkeletonRows({ n = 5 }: { n?: number }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Yükleniyor">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-5 animate-pulse rounded bg-[var(--pv-yuzey2)]" style={{ width: `${60 + ((i * 17) % 35)}%` }} />
      ))}
    </div>
  );
}

export function ErrorBox({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--pv-kirmizi)]/40 bg-[var(--pv-kirmizi-z)] px-4 py-8 text-center">
      <p className="text-sm font-bold text-[var(--pv-kirmizi)]">{title}</p>
      <p className="text-xs text-[var(--pv-yazi)]">{text}</p>
      {onRetry ? <PvBtn onClick={onRetry} className="mt-3">Yeniden dene</PvBtn> : null}
    </div>
  );
}
