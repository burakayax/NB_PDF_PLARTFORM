import { CARD_BRANDS } from "./cardBrands";

/**
 * PayTR resmî logosu (PayTR'nin verdiği 2025 logo seti; public/payments/*.svg) ve yanında geçerli kartlar.
 * Oran bozulmaz: yalnız yükseklik verilir, genişlik logonun kendi oranından (623,44 × 105,63) hesaplanır.
 * Koyu temada beyaz, açık temada renkli PayTR sürümü gösterilir. Kart amblemleri iki temada da renklidir;
 * koyu zeminde okunsunlar diye her biri küçük beyaz bir kutudadır.
 */
const RATIO = 623.44 / 105.63;

export function PaytrBadge({ height = 20, className = "", tr = true }: { height?: number; className?: string; tr?: boolean }) {
  const width = Math.round(height * RATIO);
  const alt = tr ? "PayTR ile güvenli ödeme" : "Secure payment with PayTR";
  const chipHeight = height + 6;
  return (
    <span className={`inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      <img
        src="/payments/paytr-logo-white.svg"
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="block [[data-theme=light]_&]:hidden"
        style={{ height, width }}
      />
      <img
        src="/payments/paytr-logo-color.svg"
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="hidden [[data-theme=light]_&]:block"
        style={{ height, width }}
      />
      <span role="group" aria-label={tr ? "Geçerli kartlar" : "Accepted cards"} className="inline-flex items-center gap-1">
        {CARD_BRANDS.map((card) => {
          const logoHeight = Math.round(chipHeight * card.scale);
          const logoWidth = Math.round(logoHeight * card.ratio);
          return (
            <span
              key={card.name}
              className="inline-flex shrink-0 items-center justify-center rounded"
              style={{ height: chipHeight, width: Math.round(chipHeight * 1.55), background: "#fff", boxShadow: "inset 0 0 0 1px #cbd5e1" }}
            >
              <img
                src={card.src}
                alt={card.name}
                width={logoWidth}
                height={logoHeight}
                loading="lazy"
                decoding="async"
                style={{ height: logoHeight, width: logoWidth }}
              />
            </span>
          );
        })}
      </span>
    </span>
  );
}
