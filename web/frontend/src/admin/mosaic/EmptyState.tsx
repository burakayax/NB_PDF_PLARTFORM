import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  icon?: ReactNode;
};

/**
 * Veri yok — Mosaic tarzı boş durum.
 */
export function EmptyState({ title, description, ctaLabel, onCta, icon }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-8 py-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--pv-yuzey2)] ring-1 ring-white/[0.06]">
        {icon ?? <Inbox className="h-9 w-9 text-[var(--pv-soluk)]" strokeWidth={1.25} />}
      </div>
      <p className="mt-4 text-base font-semibold text-[var(--pv-yazi)]">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-[var(--pv-soluk)]">{description}</p> : null}
      {ctaLabel && onCta ? (
        <button
          type="button"
          onClick={onCta}
          className="mt-6 rounded-xl border border-[var(--pv-ana)] bg-[var(--pv-ana-z)] px-4 py-2.5 text-sm font-semibold text-[var(--pv-ana)] transition hover:bg-[var(--pv-ana-z)]"
        >
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}
