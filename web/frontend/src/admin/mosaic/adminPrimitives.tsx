import type { ReactNode } from "react";

export const mosaicInputClass =
  "min-h-10 w-full rounded-[10px] border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-3 py-2 text-sm text-[var(--pv-yazi)] placeholder:text-[var(--pv-soluk)] outline-none transition focus:border-[var(--pv-ana)] [color-scheme:dark]";

export const adminInputClass = mosaicInputClass;

/** Tailwind UI tarzı anahtar (switch). */
export function AdminToggle({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border border-[var(--pv-cizgi)] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pv-ana)] ${
          checked ? "bg-[var(--pv-yesil)]" : "bg-[var(--pv-yuzey2)]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
      <div>
        <span className="text-sm font-semibold text-[var(--pv-yazi)]">{label}</span>
        {description ? <p className="mt-0.5 text-xs text-[var(--pv-soluk)]">{description}</p> : null}
      </div>
    </div>
  );
}

export function AdminField({
  label,
  description,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  description?: string;
  /** Kısa ipucu; (i) ile gösterilir. */
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-0">
      <div className="flex items-center gap-2">
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-[var(--pv-yazi)]">
          {label}
        </label>
        {hint ? (
          <button
            type="button"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] text-[10px] font-bold text-[var(--pv-soluk)] hover:text-[var(--pv-yazi)]"
            title={hint}
            aria-label={hint}
          >
            i
          </button>
        ) : null}
      </div>
      {description ? <p className="mt-1 text-xs text-[var(--pv-soluk)]">{description}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export type AdminSaveStripState = "idle" | "saving" | "saved" | "error";

export function AdminSaveStrip({ state, detail }: { state: AdminSaveStripState; detail?: string | null }) {
  if (state === "idle" && !detail) {
    return null;
  }
  const s =
    state === "saving"
      ? "border-[var(--pv-ana)]/40 bg-[var(--pv-ana-z)]"
      : state === "saved"
        ? "border-[var(--pv-yesil)]/40 bg-[var(--pv-yesil-z)]"
        : state === "error"
          ? "border-[var(--pv-kirmizi)]/40 bg-[var(--pv-kirmizi-z)]"
          : "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)]";
  return (
    <div className={`rounded-xl border px-4 py-2.5 text-sm ${s} text-[var(--pv-yazi)]`} role="status">
      {state === "saving" ? "Kaydediliyor…" : null}
      {state === "saved" ? "Kaydedildi" : null}
      {state === "error" ? "Hata" : null}
      {detail ? <p className="text-xs text-[var(--pv-soluk)]">{detail}</p> : null}
    </div>
  );
}

const sectionBase = "rounded-2xl border p-5";

const sectionVariantClass: Record<
  "default" | "sky" | "emerald" | "violet" | "amber" | "danger",
  string
> = {
  default: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]",
  sky: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]",
  emerald: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]",
  violet: "border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)]",
  amber: "border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)]",
  danger: "border-[var(--pv-kirmizi)]/40 bg-[var(--pv-kirmizi-z)]",
};

export function AdminSection({
  title,
  description,
  children,
  variant = "default",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  variant?: keyof typeof sectionVariantClass;
}) {
  return (
    <section className={`${sectionBase} ${sectionVariantClass[variant]}`}>
      <h3 className="text-base font-bold text-[var(--pv-yazi)]">{title}</h3>
      {description ? <p className="mt-1 text-xs text-[var(--pv-soluk)]">{description}</p> : null}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function AdminImpactCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rounded-2xl border border-[var(--pv-sari-c)] bg-[var(--pv-sari-z)] p-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--pv-sari)]">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-[var(--pv-sari)]">{children}</div>
    </aside>
  );
}

export function AdminMutedBox({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey2)] px-4 py-3 text-sm text-[var(--pv-soluk)]">{children}</div>;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Onayla",
  cancelLabel = "Vazgeç",
  variant = "default",
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  if (!open) {
    return null;
  }
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={busy ? undefined : onClose} aria-label="Kapat" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-[var(--pv-yazi)]">{title}</h2>
        <p className="mt-3 text-sm text-[var(--pv-yazi)]">{message}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border border-[var(--pv-cizgi)] bg-[var(--pv-yuzey)] px-4 py-2.5 text-sm font-semibold text-[var(--pv-yazi)] hover:bg-[var(--pv-yuzey2)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${
              variant === "danger" ? "bg-rose-600 text-white hover:bg-rose-500" : "bg-[var(--pv-dugme)] text-white hover:opacity-90"
            }`}
          >
            {busy ? "…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
