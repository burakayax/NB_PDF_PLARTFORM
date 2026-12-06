import { useEffect, useState, type ReactNode } from "react";
import { InfoHint } from "../shell/ui";

/**
 * Ziyaretçiler ve satışlar ekranının ortak yapı taşları: bölüm kutusu, süzgeçler ve tablo.
 * Hepsi sade ve tutarlı: her bölüm bir başlık, tek cümlelik açıklama, kendi süzgeçleri ve bir tablo içerir.
 */

export const CARD = "rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]";
const FIELD =
  "h-10 rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 text-sm text-[var(--pv-yazi)] outline-none transition focus:border-[var(--pv-ana)] [color-scheme:dark]";

export function Section({
  id,
  title,
  help,
  filters,
  children,
}: {
  id?: string;
  title: string;
  help: string;
  filters?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${CARD} scroll-mt-24`}>
      <div className="border-b border-[var(--pv-cizgi)] px-5 py-4">
        <div className="flex items-center gap-2">
          <h3 className="min-w-0 text-base font-bold tracking-tight text-[var(--pv-yazi)]">{title}</h3>
          <InfoHint title={title}><p>{help}</p></InfoHint>
        </div>
        {filters ? <div className="mt-3 flex flex-wrap items-center gap-2">{filters}</div> : null}
      </div>
      <div className="p-0">{children}</div>
    </section>
  );
}

export function SelectFilter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-[var(--pv-soluk)]">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-slate-900 text-slate-100">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SearchFilter({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${FIELD} w-52 max-w-full placeholder:text-[var(--pv-soluk)]`}
    />
  );
}

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  /** Sayı sütunları sağa yaslanır. */
  numeric?: boolean;
  className?: string;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  pageSize = 15,
  onRowClick,
  expanded,
  renderExpanded,
}: {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  empty: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  expanded?: string | null;
  renderExpanded?: (row: T) => ReactNode;
}) {
  const [shown, setShown] = useState(pageSize);
  // Süzgeç değişince liste yeniden başa döner.
  useEffect(() => {
    setShown(pageSize);
  }, [rows.length, pageSize]);

  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-[var(--pv-soluk)]">{empty}</p>;
  }
  const visible = rows.slice(0, shown);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] text-xs text-[var(--pv-soluk)]">
              {columns.map((c) => (
                <th key={c.header} className={`px-4 py-2.5 font-semibold ${c.numeric ? "text-right" : ""}`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--pv-cizgi)]">
            {visible.map((row) => {
              const key = rowKey(row);
              const isOpen = expanded === key;
              return (
                <RowGroup key={key} open={isOpen} colSpan={columns.length} extra={isOpen && renderExpanded ? renderExpanded(row) : null}>
                  <tr
                    className={`align-top text-[var(--pv-yazi)] ${onRowClick ? "cursor-pointer hover:bg-[var(--pv-yuzey2)]" : ""} ${isOpen ? "bg-[var(--pv-yuzey2)]" : ""}`}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {columns.map((c) => (
                      <td key={c.header} className={`px-4 py-2.5 ${c.numeric ? "text-right tabular-nums" : ""} ${c.className ?? ""}`}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                </RowGroup>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pv-cizgi)] px-4 py-3 text-sm text-[var(--pv-soluk)]">
        <span>
          {rows.length} kayıttan {Math.min(shown, rows.length)} tanesi gösteriliyor
        </span>
        {shown < rows.length ? (
          <button
            type="button"
            onClick={() => setShown((n) => n + pageSize)}
            className="h-9 rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 font-semibold text-[var(--pv-yazi)] transition hover:bg-[var(--pv-yuzey2)]"
          >
            Daha fazla göster
          </button>
        ) : null}
      </div>
    </div>
  );
}

function RowGroup({ children, open, colSpan, extra }: { children: ReactNode; open: boolean; colSpan: number; extra: ReactNode }) {
  return (
    <>
      {children}
      {open && extra ? (
        <tr>
          <td colSpan={colSpan} className="bg-[var(--pv-yuzey2)] px-4 py-3">
            {extra}
          </td>
        </tr>
      ) : null}
    </>
  );
}

export function Pill({ tone = "neutral", children }: { tone?: "neutral" | "good" | "warn" | "bad" | "info"; children: ReactNode }) {
  const cls = {
    neutral: "border-transparent bg-[var(--pv-yuzey2)] text-[var(--pv-soluk)]",
    good: "border-transparent bg-[var(--pv-yesil-z)] text-[var(--pv-yesil)]",
    warn: "border-transparent bg-[var(--pv-sari-z)] text-[var(--pv-sari)]",
    bad: "border-transparent bg-[var(--pv-kirmizi-z)] text-[var(--pv-kirmizi)]",
    info: "border-transparent bg-[var(--pv-ana-z)] text-[var(--pv-ana)]",
  }[tone];
  return <span className={`inline-block max-w-full rounded-full border px-2.5 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  return (
    <div className="inline-flex rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
            value === o.value ? "bg-[var(--pv-yuzey)] text-[var(--pv-yazi)] shadow-sm ring-1 ring-[var(--pv-cizgi)]" : "text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  hint: string;
  tone?: "neutral" | "good" | "bad";
}) {
  const valueCls = tone === "good" ? "text-[var(--pv-yesil)]" : tone === "bad" ? "text-[var(--pv-kirmizi)]" : "text-[var(--pv-yazi)]";
  return (
    <div className={`${CARD} min-w-0 p-4 sm:p-5`}>
      <p className="truncate text-sm text-[var(--pv-soluk)]">{label}</p>
      <p className={`mt-2 truncate text-2xl font-bold leading-none tabular-nums sm:text-3xl ${valueCls}`}>{value}</p>
      <p className="mt-2 text-xs leading-snug text-[var(--pv-soluk)]">{hint}</p>
    </div>
  );
}
