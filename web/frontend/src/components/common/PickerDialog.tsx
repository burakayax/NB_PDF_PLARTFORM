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

  const renderTile = (it: PickerItem) => {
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
          className={`relative flex h-full min-h-[108px] w-full flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 ${
            active ? "border-teal-300/70 bg-teal-400/20" : "border-white/15 bg-white/[0.08] hover:border-white/35 hover:bg-white/[0.14]"
          }`}
        >
          <span className="flex w-full items-start gap-2.5">
            {Icon && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-300 to-sky-500 text-slate-950 shadow">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
            )}
            <span className="min-w-0 flex-1 text-[14px] font-bold leading-snug text-white">{it.name}</span>
            {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-300" aria-hidden />}
          </span>
          {it.badge}
          {it.desc && <span className="text-[12px] leading-snug text-slate-300">{it.desc}</span>}
        </button>
      </li>
    );
  };

  return createPortal(
    <div
      className="photo-skin fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/25 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={labels.title}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 340, damping: 30 }}
        className="flex max-h-[min(84dvh,760px)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900/60 text-left shadow-[0_30px_90px_-20px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-4">
          <div className="min-w-0">
            <h2 className="text-[18px] font-extrabold tracking-tight text-white">{labels.title}</h2>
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

        <div className="space-y-3 px-5 pb-3">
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
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible" role="tablist" aria-label={labels.title}>
            {[{ id: "all", label: labels.all } as PickerGroup, ...groups].map((g) => {
              const on = group === g.id;
              const count = g.id === "all" ? items.length : items.filter((it) => it.groupId === g.id).length;
              const GIcon = g.Icon;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setGroup(g.id)}
                  className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[13.5px] font-bold transition ${
                    on
                      ? "border-transparent bg-gradient-to-br from-teal-300 to-sky-500 text-slate-950 shadow-[0_8px_20px_-8px_rgba(45,212,191,0.8)]"
                      : "border-white/15 bg-white/[0.06] text-slate-100 hover:border-white/35 hover:bg-white/[0.12]"
                  }`}
                >
                  {GIcon ? <GIcon className="h-4 w-4 shrink-0" aria-hidden /> : null}
                  <span className="whitespace-nowrap">{g.label}</span>
                  <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold ${on ? "bg-slate-950/15 text-slate-900" : "bg-white/10 text-slate-300"}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5" role="listbox" aria-label={labels.title}>
          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">{shown.map(renderTile)}</ul>
          {shown.length === 0 && <p className="px-3 py-8 text-center text-[13px] text-slate-300">{labels.empty}</p>}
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
    <div className="photo-skin">
      {label ? <p className="mb-1.5 text-[13px] font-bold text-slate-300">{label}</p> : null}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="ph-pick group"
      >
        {Icon && (
          <span className="ph-pick__icon">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="ph-pick__value" data-empty={value ? undefined : "true"}>{value || placeholder}</span>
          {hint && <span className="ph-pick__hint">{hint}</span>}
        </span>
        {badge}
        <span className="ph-menu__chev"><ChevronDown className="h-4 w-4" aria-hidden /></span>
      </button>
    </div>
  );
}
