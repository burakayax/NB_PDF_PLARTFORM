import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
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
    setGroup(items.find((it) => it.id === value)?.groupId ?? "all");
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const searching = query.trim().length > 0;
  const renderItem = (it: PickerItem) => {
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
          className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
            active ? "bg-teal-400/20 ring-1 ring-teal-300/40" : "hover:bg-white/10"
          }`}
        >
          {Icon && <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-teal-200" aria-hidden />}
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[14.5px] font-bold leading-snug text-white">{it.name}</span>
              {it.badge}
            </span>
            {it.desc && <span className="mt-0.5 block text-[12.5px] leading-snug text-slate-300">{it.desc}</span>}
          </span>
          {active && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" aria-hidden />}
        </button>
      </li>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex justify-end bg-transparent"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={labels.title}
        initial={{ x: 48, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="m-2 flex w-[min(92vw,24rem)] flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900/60 text-left shadow-[0_30px_90px_-20px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:m-4"
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-4">
          <div className="min-w-0">
            <h2 className="text-[17px] font-extrabold tracking-tight text-white">{labels.title}</h2>
            {labels.subtitle && <p className="mt-0.5 text-[13px] leading-snug text-slate-300">{labels.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="px-4 pb-2">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-3 text-[14px] text-white placeholder:text-slate-400 focus:border-teal-300/60 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4" role="listbox" aria-label={labels.title}>
          {searching ? (
            <ul className="space-y-1">
              {shown.map(renderItem)}
              {shown.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-slate-300">{labels.empty}</li>}
            </ul>
          ) : (
            groups.map((g) => {
              const list = items.filter((it) => it.groupId === g.id);
              if (list.length === 0) return null;
              const isOpen = group === g.id;
              const Icon = g.Icon;
              const hasSelected = list.some((it) => it.id === value);
              return (
                <div key={g.id} className="border-b border-white/10 last:border-0">
                  <button
                    type="button"
                    onClick={() => setGroup(isOpen ? "all" : g.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left transition hover:bg-white/10"
                  >
                    {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-teal-200" aria-hidden />}
                    <span className="flex-1 text-[15px] font-extrabold text-white">{g.label}</span>
                    {hasSelected && <span className="h-2 w-2 rounded-full bg-teal-300" aria-hidden />}
                    <span className="text-[12px] font-semibold text-slate-300">{list.length}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-slate-300 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {isOpen && <ul className="mb-2 space-y-1 pl-2">{list.map(renderItem)}</ul>}
                </div>
              );
            })
          )}
        </div>
      </motion.div>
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
