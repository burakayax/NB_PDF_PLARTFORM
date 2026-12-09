import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * AÇILIR / KAPANIR BÖLÜM — araçlardaki ayar gruplarını varsayılan olarak kapalı tutar.
 *
 * Kapalıyken başlık ve seçili değerin özeti (renkli etiket) görünür; basınca içerik yumuşakça açılır.
 * Stil: app.css `.ph-coll`.
 */
export function Collapsible(p: {
  title: string;
  /** Kapalıyken başlığın altında görünen seçili değer özeti (ör. «En fazla 200 KB»). */
  summary?: string;
  /** Başlığın solundaki küçük simge. */
  icon?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { title, summary, icon, defaultOpen = false, children, className = "" } = p;
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={`ph-coll ${className}`} data-open={open ? "true" : "false"}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id} className="ph-coll__head">
        {icon ? <span className="ph-coll__icon" aria-hidden>{icon}</span> : null}
        <span className="min-w-0 flex-1">
          <span className="ph-coll__title">{title}</span>
          {summary ? <span className="ph-coll__summary" data-hidden={open ? "true" : undefined}>{summary}</span> : null}
        </span>
        <span className="ph-coll__chev"><ChevronDown className="h-4 w-4" aria-hidden /></span>
      </button>
      <div id={id} className="ph-coll__body" role="region">
        <div className="min-h-0 overflow-hidden">
          <div className="ph-coll__inner">{children}</div>
        </div>
      </div>
    </div>
  );
}
