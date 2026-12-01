import { PRICES_HIDDEN } from "../../lib/priceVisibility";
import { useState } from "react";
import { X } from "lucide-react";
import { useCheckoutCurrency } from "../../contexts/CheckoutCurrencyContext";
import { seatUnitFrom } from "../../lib/checkoutQuote";
import type { SeatPeriod } from "../dashboard/PaymentSummaryModal";
import { useSettings } from "../../contexts/SettingsContext";

// Ek koltuk fiyatı yönetim panelindeki fiyat defterinden gelir (varsayılan: plan-catalogue.ts -> EXTRA_SEAT_PRICE).
/** Ekip en fazla 50 kişi: 5 dahil + 45 ek (sunucudaki BUSINESS_TEAM ile AYNI). */
const MAX_EXTRA_SEATS = 45;

type Props = {
  open: boolean;
  onClose: () => void;
  currentExtraSeats: number;
  /** null: şu an kendiliğinden koltuk satılamaz (süresiz/bitmiş paket). */
  seatPeriod: (SeatPeriod & { yearly: boolean }) | null;
  onPurchaseIntent: (billingCycle: "MONTHLY" | "YEARLY", extraSeats: number) => void;
};

export function GrowTeamModal({ open, onClose, currentExtraSeats, seatPeriod, onPurchaseIntent }: Props) {
  const { currency } = useCheckoutCurrency();
  const { pricing } = useSettings();
  const seatUnits = seatUnitFrom(pricing);
  const effectiveCurrency = currency === "TRY" ? "TRY" : "USD";
  const unitPrice = effectiveCurrency === "TRY" ? seatUnits.TRY : seatUnits.USD;
  const sym = effectiveCurrency === "TRY" ? "₺" : "$";
  const fmt = (n: number) =>
    PRICES_HIDDEN
      ? "Yakında"
      : effectiveCurrency === "TRY"
      ? `₺${(Math.round(n * 100) / 100).toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 })}`
      : `$${n.toFixed(2)}`;

  const [newSeats, setNewSeats] = useState(1);

  const basePeople = 5;
  const currentTotal = basePeople + currentExtraSeats;
  const newTotal = currentTotal + newSeats;
  const periodTotal = seatPeriod ? newSeats * unitPrice * seatPeriod.factor : 0;
  const periodEnd = seatPeriod ? new Date(seatPeriod.periodEndsAt).toLocaleDateString("tr-TR") : "";
  const canBuy = !PRICES_HIDDEN && seatPeriod !== null && currentTotal < 5 + MAX_EXTRA_SEATS;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      <div className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0f172a] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            EKİBİ BÜYÜT
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">Ekstra Koltuk Ekle</h2>
          <p className="mt-1 text-sm text-slate-400">
            Şu an {currentTotal} kişilik ekibinize yeni koltuk ekleyin.{PRICES_HIDDEN ? "" : ` ${sym}${unitPrice}/kişi/ay.`}
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-6 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Eklenecek Koltuk</p>
              <p className="text-xs text-slate-400">{PRICES_HIDDEN ? "Koltuk fiyatı yakında açıklanacak" : `her koltuk ${fmt(unitPrice)}/ay (KDV dahil)`}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setNewSeats((n) => Math.max(1, n - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 text-lg font-bold"
              >
                −
              </button>
              <span className="w-8 text-center text-lg font-bold text-white">{newSeats}</span>
              <button
                type="button"
                onClick={() => setNewSeats((n) => Math.min(Math.max(1, MAX_EXTRA_SEATS - currentExtraSeats), n + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-lg font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Mevcut:</span>
              <span className="text-slate-300">{currentTotal} kişi</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-emerald-400">+ Ekleniyor:</span>
              <span className="font-bold text-emerald-300">+{newSeats} koltuk</span>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 flex items-center justify-between text-sm">
              <span className="text-slate-300 font-medium">Yeni toplam:</span>
              <span className="font-black text-white">{newTotal} kişi</span>
            </div>
          </div>
        </div>

        {/* Pricing */}
        {seatPeriod ? (
          <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
            <p className="mb-1 text-xs uppercase tracking-wider text-slate-400">Bu dönem için ödenecek</p>
            <p className="text-2xl font-black text-white">{fmt(periodTotal)}</p>
            <p className="mt-1 text-xs text-slate-400">
              {periodEnd} tarihine kadar · {seatPeriod.billedDays} gün{seatPeriod.yearly ? " · yıllık koltuk indirimi dahil" : ""}
            </p>
          </div>
        ) : (
          <p className="mb-4 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            Paketiniz için koltuk şu an buradan satılamıyor. Bizimle iletişime geçin.
          </p>
        )}
        <p className="mb-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-center text-xs text-amber-300">
          Ek koltuklar paket döneminizle birlikte biter. Yenilerken koltuk sayısını yeniden seçersiniz.
        </p>
        <p className="mb-3 text-xs text-slate-400 text-center">
          Ödeme onayında KDV dökümü, promosyon kodu ve yasal onay adımları gösterilecektir.
        </p>

        <button
          type="button"
          disabled={!canBuy}
          onClick={() => { onPurchaseIntent(seatPeriod?.yearly ? "YEARLY" : "MONTHLY", newSeats); }}
          className="w-full rounded-xl disabled:cursor-not-allowed disabled:opacity-50 bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-bold text-white hover:from-emerald-500 hover:to-teal-500"
        >
          {PRICES_HIDDEN ? "Yakında" : "Ödemeye Geç"}
        </button>
      </div>
    </div>
  );
}
