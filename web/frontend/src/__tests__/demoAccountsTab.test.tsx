// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DemoMeta, DemoRow } from "../api/demoAdmin";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  meta: vi.fn(),
  hideRecord: vi.fn(),
  restoreRecord: vi.fn(),
  setFinishedKeep: vi.fn(),
  detail: vi.fn(),
}));
vi.mock("../api/demoAdmin", () => ({ demoAdminApi: api }));

const { DemoAccountsTab } = await import("../admin/demo/DemoAccountsTab");

const H = 3_600_000;
const iso = (hours: number) => new Date(Date.now() + hours * H).toISOString();

function row(patch: Partial<DemoRow>): DemoRow {
  return {
    id: "x", userId: "u", email: "x@example.test", name: "Ayşe", company: null, plan: "PRO", status: "ACTIVE", endingSoon: false,
    startMode: "NOW", startsAt: null, endsAt: iso(24 * 6), durationHours: null, firstLoginDeadline: null, lastLoginAt: null,
    convertedAt: null, convertedPlan: null, emailStatus: "SENT", emailSentAt: null, emailError: null, releasedAt: null,
    consentAcceptedAt: null, reminderSentAt: null, trialGrantedAt: null, marketing: { permission: "none", iys: null },
    createdAt: iso(-100), usage: { ops: 0, opsTotal: 1, ai: 0, aiTotal: 0, blocked: 0 }, ...patch,
  } as DemoRow;
}

const meta = { plans: ["PRO"], finishedKeep: 50 } as unknown as DemoMeta;

beforeEach(() => {
  api.meta.mockResolvedValue(meta);
  api.hideRecord.mockResolvedValue({ ok: true });
  api.setFinishedKeep.mockResolvedValue({ finishedKeep: 80 });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

const li = (email: string) => screen.getByText(email).closest("li") as HTMLElement;

describe("demo listesi ekranı", () => {
  it("renkler: bitmiş kırmızı, 24 saatten az turuncu, 48 saatten az sarı; silme simgesi yalnız bitmiş kayıtta", async () => {
    api.list.mockResolvedValue([
      row({ id: "a", email: "bitti@example.test", status: "EXPIRED", endsAt: iso(-3) }),
      row({ id: "b", email: "turuncu@example.test", endsAt: iso(10) }),
      row({ id: "c", email: "sari@example.test", endsAt: iso(40), endingSoon: true }),
      row({ id: "d", email: "normal@example.test" }),
      row({ id: "e", email: "silindi@example.test", status: "DELETED" }),
    ]);
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByTestId("demo-list");
    // "Silindi" kayıtları yalnız kendi sekmesinde görünür.
    expect(li("bitti@example.test").querySelector("[data-tone]")?.getAttribute("data-tone")).toBe("ended");
    expect(li("turuncu@example.test").querySelector("[data-tone]")?.getAttribute("data-tone")).toBe("urgent");
    expect(li("sari@example.test").querySelector("[data-tone]")?.getAttribute("data-tone")).toBe("soon");
    expect(li("normal@example.test").querySelector("[data-tone]")?.getAttribute("data-tone")).toBe("none");
    expect(within(li("bitti@example.test")).getByLabelText(/listeden kaldır/i)).toBeTruthy();
    expect(within(li("turuncu@example.test")).queryByLabelText(/listeden kaldır/i)).toBeNull();
    expect(within(li("normal@example.test")).queryByLabelText(/listeden kaldır/i)).toBeNull();
    expect(screen.queryByText("silindi@example.test")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: /Silindi/ }));
    expect(within(li("silindi@example.test")).getByLabelText(/listeden kaldır/i)).toBeTruthy();
  });

  it("silme simgesi önce \"emin misiniz\" penceresi açar; vazgeçince bir şey olmaz, onaylayınca kayıt kaldırılır ve liste yenilenir", async () => {
    api.list.mockResolvedValueOnce([row({ id: "a", email: "bitti@example.test", status: "EXPIRED", endsAt: iso(-3) })]);
    api.list.mockResolvedValue([]);
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByTestId("demo-list");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(within(li("bitti@example.test")).getByLabelText(/listeden kaldır/i));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Kayıt listeden kaldırılsın mı?")).toBeTruthy();
    expect(dialog.textContent).toContain("bitti@example.test");
    expect(dialog.textContent).toContain("silinmez");
    fireEvent.click(within(dialog).getByRole("button", { name: "Vazgeç" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(api.hideRecord).not.toHaveBeenCalled();

    fireEvent.click(within(li("bitti@example.test")).getByLabelText(/listeden kaldır/i));
    expect(api.hideRecord).not.toHaveBeenCalled(); // tek tıklama işlem yaptırmaz
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Listeden kaldır" }));
    await waitFor(() => expect(api.hideRecord).toHaveBeenCalledWith("t", "a"));
    await waitFor(() => expect(screen.queryByText("bitti@example.test")).toBeNull());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("\"Kaldırılanlar\" sekmesi kaldırılmış kayıtları gösterir; geri alma simgesi kaydı ana listeye döndürür", async () => {
    api.restoreRecord.mockResolvedValue({ ok: true });
    api.list.mockImplementation(async (_t: string, hidden?: boolean) =>
      hidden ? [row({ id: "h", email: "kalkan@example.test", status: "EXPIRED", endsAt: iso(-100) })] : [row({ id: "a", email: "gorunen@example.test" })],
    );
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByText("gorunen@example.test");
    expect(screen.queryByText("kalkan@example.test")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "Kaldırılanlar" }));
    await screen.findByText("kalkan@example.test");
    expect(screen.queryByText("gorunen@example.test")).toBeNull();
    expect(screen.queryByLabelText(/listeden kaldır$/i)).toBeNull(); // bu görünümde silme simgesi yok

    fireEvent.click(screen.getByLabelText(/listeye geri al/i));
    await waitFor(() => expect(api.restoreRecord).toHaveBeenCalledWith("t", "h"));
  });

  it("e-postası gönderilemeyenler üstteki süzgeçte ayrı sekme olarak durur", async () => {
    api.list.mockResolvedValue([
      row({ id: "a", email: "gitti@example.test" }),
      row({ id: "b", email: "gitmedi@example.test", emailStatus: "FAILED" }),
    ]);
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByTestId("demo-list");
    const tab = screen.getByRole("tab", { name: /E-posta gitmedi/ });
    expect(tab.textContent).toContain("1");
    fireEvent.click(tab);
    expect(screen.queryByText("gitti@example.test")).toBeNull();
    expect(screen.getByText("gitmedi@example.test")).toBeTruthy();
    expect(screen.queryByLabelText(/E-postası gönderilemeyenler/)).toBeNull(); // eski onay kutusu kalktı
  });

  it("yenile düğmesine basılmasa da 20 saniyede bir kendiliğinden yenilenir; sekme gizliyken beklemez", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.list.mockResolvedValueOnce([row({ id: "a", email: "bekleyen@example.test", status: "AWAITING_LOGIN", endsAt: null })]);
    api.list.mockResolvedValue([row({ id: "a", email: "bekleyen@example.test", status: "ACTIVE" })]);
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByText("İlk giriş bekleniyor");
    expect(api.list).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_500);
    });
    await waitFor(() => expect(screen.queryByText("İlk giriş bekleniyor")).toBeNull());
    expect(screen.getByText("Aktif", { selector: "span.rounded-full" })).toBeTruthy();
    expect(api.list.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Sekme arka plandayken istek atılmaz.
    const before = api.list.mock.calls.length;
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(41_000);
    });
    expect(api.list.mock.calls.length).toBe(before);
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
  });

  it("yenileme sırasında hata olursa eldeki liste ve ekran bozulmaz", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    api.list.mockResolvedValueOnce([row({ id: "a", email: "kalan@example.test" })]);
    api.list.mockRejectedValue(new Error("ağ yok"));
    render(<DemoAccountsTab accessToken="t" />);
    await screen.findByText("kalan@example.test");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_500);
    });
    expect(screen.getByText("kalan@example.test")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("biten kayıt sınırı kaydedilir; geçersiz sayı sunucuya gitmez", async () => {
    api.list.mockResolvedValue([row({ id: "a" })]);
    render(<DemoAccountsTab accessToken="t" />);
    const input = (await screen.findByLabelText(/Biten kayıtlardan en yeni/)) as HTMLInputElement;
    expect(input.value).toBe("50");
    fireEvent.change(input, { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(api.setFinishedKeep).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toMatch(/5 ile 1000/);
    fireEvent.change(input, { target: { value: "80" } });
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    await waitFor(() => expect(api.setFinishedKeep).toHaveBeenCalledWith("t", 80));
  });
});
