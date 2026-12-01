// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GrowTeamModal } from "../components/team/GrowTeamModal";

vi.mock("../contexts/CheckoutCurrencyContext", () => ({ useCheckoutCurrency: () => ({ currency: "TRY" }) }));
vi.mock("../contexts/SettingsContext", () => ({ useSettings: () => ({ pricing: null }) }));
vi.mock("../lib/checkoutQuote", () => ({ seatUnitFrom: () => ({ TRY: 299, USD: 9.99 }) }));
vi.mock("../lib/priceVisibility", () => ({ PRICES_HIDDEN: false }));

afterEach(cleanup);

const yearly = { factor: 12 * 0.83 * (300 / 365), billedDays: 300, periodEndsAt: "2027-09-27T00:00:00Z", yearly: true };
const month = { factor: 1, billedDays: 30, periodEndsAt: "2026-12-31T00:00:00Z", yearly: false };

function open(seatMonth: typeof month | null) {
  const buy = vi.fn();
  render(<GrowTeamModal open onClose={() => {}} currentExtraSeats={0} seatPeriod={yearly} seatMonth={seatMonth} onPurchaseIntent={buy} />);
  return buy;
}

describe("ek koltuk penceresi", () => {
  it("yıllık müşteri koltuğu 1 aylık alabilir", () => {
    const buy = open(month);
    fireEvent.click(screen.getByRole("radio", { name: /1 aylık/ }));
    expect(screen.getByText(/1 aylık koltuk .* kendiliğinden yenilenmez/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ödemeye Geç" }));
    expect(buy).toHaveBeenCalledWith("MONTHLY", 1, "MONTH");
  });

  it("varsayılan: yıllık paketin sonuna kadar", () => {
    const buy = open(month);
    expect(screen.getByRole("radio", { name: /Yıllık \(paket sonuna kadar\)/ }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Ödemeye Geç" }));
    expect(buy).toHaveBeenCalledWith("YEARLY", 1, "PERIOD");
  });

  it("pakette 30 günden az kaldıysa süre seçimi gösterilmez", () => {
    open(null);
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});
