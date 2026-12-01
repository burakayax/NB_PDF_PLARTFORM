import { AlertTriangle } from "lucide-react";

/** Toplam boyut sınırı aşıldığında işlem düğmesinin üstünde duran sarı uyarı. */
export function TotalSizeWarning({ message, className = "" }: { message: string | null; className?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      data-testid="total-size-warning"
      className={`flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-left text-[13px] font-medium leading-relaxed text-amber-200 ${className}`}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
