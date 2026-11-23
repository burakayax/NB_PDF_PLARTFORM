import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, ChevronDown, Search, X, type LucideIcon } from "lucide-react";

/**
 * ORTAK SEÇİM PENCERESİ — uzun seçenek listelerini açılır pencerede toplar.
 *
 * Neden: araçlarda onlarca seçenek (başvuru kuralı, ölçü hazır ayarı…) sayfada alt alta
 * dizildiğinde sayfa çok uzuyor ve ilk kez gelen kişi nereden başlayacağını bilemiyor.
 * Burada seçenekler gruplanır (sekmeler), aranabilir ve ekranı kaplamayan, arkası
 * bulanık bir pencerede açılır. Seçili olan, sayfanın üstünde tek bir düğme olarak durur;
 * istenildiği an değiştirilebilir.
 */

export type PickerGroup = { id: string; label: string; Icon?: LucideIcon };

export type PickerItem = {
  id: string;
  groupId: string;
  name: string;
  /** Adın altındaki tek cümlelik, sade açıklama. */
  desc?: string;
  /** Sağ üstteki küçük etiket (ör. "Resmî kural"). */
  badge?: ReactNode;
  Icon?: LucideIcon;
};

type Labels = {
  title: string;
  subtitle?: string;
  searchPlaceholder: string;
  all: string;
  empty: string;
  close: string;
};

export function PickerDialog(p: {
  open: boolean;
  onClose: () => void;
  groups: PickerGroup[];
  items: PickerItem[];
  value: string;
  onPick: (id: string) => void;
  labels: Labels;
  locale: string;
}) {
  const { open, onClose, groups, items, value, onPick, labels, locale } = p;
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setGroup("all");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(locale);
    return items.filter((it) => {
      if (group !== "all" && it.groupId !== group) return false;
      if (!q) return true;
      return `${it.name} ${it.desc ?? ""}`.toLocaleLowerCase(locale).includes(q);
    });
  }, [items, group, query, locale]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-md sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={labels.title}
        className="flex max-h-[min(82dvh,720px)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900/95 text-left shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 pb-3 pt-4">
          <div className="min-w-0">
            <h2 className="text-[17px] font-extrabold tracking-tight text-white">{labels.title}</h2>
            {labels.subtitle && <p className="mt-0.5 text-[13px] leading-snug text-slate-400">{labels.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="space-y-3 px-5 pt-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-white/[0.05] pl-9 pr-3 text-[14px] text-white placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none"
            />
          </label>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label={labels.title}>
            {[{ id: "all", label: labels.all } as PickerGroup, ...groups].map((g) => {
              const active = group === g.id;
              const Icon = g.Icon;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGroup(g.id)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition ${
                    active ? "border-teal-400/60 bg-teal-400/15 text-teal-100" : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden />}
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-2 flex-1 space-y-1.5 overflow-y-auto px-3 pb-4 pt-1" role="listbox" aria-label={labels.title}>
          {shown.map((it) => {
            const active = it.id === value;
            const Icon = it.Icon;
            return (
              <li key={it.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onPick(it.id);
                    onClose();
                  }}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                    active ? "border-teal-400/60 bg-teal-400/[0.09]" : "border-transparent hover:border-white/15 hover:bg-white/[0.05]"
                  }`}
                >
                  {Icon && (
                    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${active ? "bg-teal-400/20 text-teal-200 ring-teal-300/40" : "bg-white/[0.06] text-slate-300 ring-white/10"}`}>
                      <Icon className="h-[18px] w-[18px]" aria-hidden />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[14.5px] font-bold leading-snug text-slate-50">{it.name}</span>
                      {it.badge}
                    </span>
                    {it.desc && <span className="mt-0.5 block text-[12.5px] leading-snug text-slate-400">{it.desc}</span>}
                  </span>
                  {active && <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-teal-300" aria-hidden />}
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-slate-400">{labels.empty}</li>}
        </ul>
      </div>
    </div>,
    document.body,
  );
}

/** Sayfada duran, seçili değeri gösteren ve pencereyi açan düğme. */
export function PickerButton(p: {
  label: string;
  value?: string;
  placeholder: string;
  Icon?: LucideIcon;
  badge?: ReactNode;
  onOpen: () => void;
  hint?: string;
}) {
  const { label, value, placeholder, Icon, badge, onOpen, hint } = p;
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-slate-300">{label}</p>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="group flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-left transition hover:border-teal-400/50 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
      >
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 text-teal-200 ring-1 ring-teal-300/30">
            <Icon className="h-[18px] w-[18px]" aria-hidden />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[15px] font-bold ${value ? "text-white" : "text-slate-400"}`}>{value || placeholder}</span>
          {hint && <span className="mt-0.5 block truncate text-[12px] text-slate-400">{hint}</span>}
        </span>
        {badge}
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-teal-300" aria-hidden />
      </button>
    </div>
  );
}
