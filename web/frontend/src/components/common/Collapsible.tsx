import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * AÇILIR / KAPANIR BÖLÜM — araçlardaki ayar gruplarını varsayılan olarak kapalı tutar.
 *
 * Amaç: sayfa kısa kalsın. Kapalıyken başlık ve (varsa) seçili değerin kısa özeti görünür,
 * kişi neyin seçili olduğunu açmadan da görür. Başlığa basınca ayarlar açılır.
 */
export function Collapsible(p: {
  title: string;
  /** Kapalıyken başlığın yanında görünen seçili değer özeti (ör. «En fazla 200 KB»). */
  summary?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { title, summary, defaultOpen = false, children, className = "" } = p;
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={`rounded-xl border border-white/10 bg-white/[0.03] ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-slate-100">{title}</span>
          {summary && !open && <span className="mt-0.5 block truncate text-[12px] font-semibold text-teal-300">{summary}</span>}
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div id={id} className="border-t border-white/10 px-3.5 pb-3.5 pt-3">
          {children}
        </div>
      )}
    </div>
  );
}
