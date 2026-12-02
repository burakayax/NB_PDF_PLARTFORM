// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DemoConfig, DemoDetail, DemoMeta } from "../api/demoAdmin";

const api = vi.hoisted(() => ({ detail: vi.fn(), action: vi.fn(), downloadRecord: vi.fn(), update: vi.fn() }));
vi.mock("../api/demoAdmin", () => ({ demoAdminApi: api }));

const { DemoDetailPanel } = await import("../admin/demo/DemoDetailPanel");

const config: DemoConfig = {
  tools: { open: ["merge"], lockedDisplay: "locked", lockedMessage: "", perToolLimits: {} },
  ops: { daily: null, total: 100 },
  fileSizeLimitMB: 500,
  batchLimit: 25,
  ai: { enabled: true, tools: ["pdf-ozetle"], totalCredits: 10, perToolLimits: {}, contractQuick: false, contractDeep: false, deepCredits: 0 },
  payments: { enabled: true, plans: [] },
  reminder: { enabled: true, hoursBefore: 48 },
  security: { maxSessions: 2, canChangePassword: true, canDeleteAccount: false, canSignatureRequest: false, canApiKeys: false },
};

const detail = {
  id: "a", userId: "u", email: "kisi@example.test", name: "Kişi", company: null, plan: "PRO", status: "ACTIVE", endingSoon: false,
  startMode: "NOW", startsAt: null, endsAt: new Date(Date.now() + 5 * 86_400_000).toISOString(), durationHours: null,
  firstLoginDeadline: null, lastLoginAt: null, convertedAt: null, convertedPlan: null, emailStatus: "SENT", emailSentAt: null,
  emailError: null, releasedAt: null, consentAcceptedAt: null, reminderSentAt: null, trialGrantedAt: null,
  marketing: { permission: "none", iys: null }, createdAt: new Date().toISOString(),
  usage: { ops: 0, opsTotal: 100, ai: 0, aiTotal: 10, blocked: 0 },
  cookieChoice: null, firstName: "Kişi", lastName: "Test", note: null, config, mustChangePassword: false, firstLoginAt: null,
  suspendedAt: null, endedAt: null, createdByEmail: "a@example.test", deepUsed: 0, toolUsage: [], aiToolUsage: [],
  blockedAttempts: [], operations: [], aiRequests: [], openSessions: 0, payments: [],
} as unknown as DemoDetail;

const meta = { plans: ["PRO"], serverTools: [], closedForEveryone: [], aiTools: [], defaults: {}, finishedKeep: 50 } as unknown as DemoMeta;

beforeEach(() => {
  api.detail.mockResolvedValue(detail);
  api.action.mockResolvedValue(detail);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});


const dialogOf = (title: string) => screen.getByText(title).closest('[role="dialog"]') as HTMLElement;

describe("demo detay penceresi: sonucu olan işlemler önce onay ister", () => {
  it("\"Devam ettir\" ve \"Ayarları kaydet\" önce onay ister", async () => {
    api.detail.mockResolvedValue({ ...detail, status: "SUSPENDED", suspendedAt: new Date().toISOString() });
    api.update.mockResolvedValue(detail);
    render(<DemoDetailPanel accessToken="t" meta={meta} id="a" onClose={() => undefined} onChanged={() => undefined} onClone={() => undefined} />);
    await screen.findByText("Süre işlemleri");
    fireEvent.click(screen.getByRole("button", { name: "Devam ettir" }));
    expect(api.action).not.toHaveBeenCalled();
    fireEvent.click(within(dialogOf("Demo devam ettirilsin mi?")).getByRole("button", { name: "Onayla" }));
    await waitFor(() => expect(api.action).toHaveBeenCalledWith("t", "a", { action: "resume" }));
  });

  it("kayıt dökümü (JSON) düğmesi dosyayı indirtir", async () => {
    api.downloadRecord.mockResolvedValue(undefined);
    render(<DemoDetailPanel accessToken="t" meta={meta} id="a" onClose={() => undefined} onChanged={() => undefined} onClone={() => undefined} />);
    await screen.findByText("Kayıt dökümü (JSON)");
    fireEvent.click(screen.getByRole("button", { name: "JSON olarak indir" }));
    await waitFor(() => expect(api.downloadRecord).toHaveBeenCalledWith("t", "a"));
  });

  it("+3 gün tek tıklamayla uygulanmaz; onay penceresi açılır, vazgeçince işlem yapılmaz, onaylayınca yapılır", async () => {
    render(<DemoDetailPanel accessToken="t" meta={meta} id="a" onClose={() => undefined} onChanged={() => undefined} onClone={() => undefined} />);
    await screen.findByText("Süre işlemleri");
    fireEvent.click(screen.getByRole("button", { name: "+3 gün" }));
    const dialog = dialogOf("Süre 3 gün uzatılsın mı?");
    expect(api.action).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Vazgeç" }));
    expect(screen.queryByText("Süre 3 gün uzatılsın mı?")).toBeNull();
    expect(api.action).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "+3 gün" }));
    fireEvent.click(within(dialogOf("Süre 3 gün uzatılsın mı?")).getByRole("button", { name: "Onayla" }));
    await waitFor(() => expect(api.action).toHaveBeenCalledWith("t", "a", { action: "extend", hours: 72 }));
  });

  it("geçici durdurma ve bitiş tarihini değiştirme de onay ister", async () => {
    render(<DemoDetailPanel accessToken="t" meta={meta} id="a" onClose={() => undefined} onChanged={() => undefined} onClone={() => undefined} />);
    await screen.findByText("Süre işlemleri");
    fireEvent.click(screen.getByRole("button", { name: "Geçici olarak durdur" }));
    const stop = dialogOf("Demo geçici olarak durdurulsun mu?");
    expect(api.action).not.toHaveBeenCalled();
    fireEvent.click(within(stop).getByRole("button", { name: "Vazgeç" }));

    fireEvent.change(screen.getByLabelText("Yeni bitiş tarihi"), { target: { value: "2027-01-05T10:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Bitiş tarihini değiştir" }));
    dialogOf("Bitiş tarihi değiştirilsin mi?");
    expect(api.action).not.toHaveBeenCalled();
  });
});
