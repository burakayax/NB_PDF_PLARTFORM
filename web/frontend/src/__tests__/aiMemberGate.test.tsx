// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const fetchAiQuota = vi.fn();
vi.mock("../api/ai", () => ({ fetchAiQuota: (t: string) => fetchAiQuota(t) }));
vi.mock("../components/tools/TopUpModal", () => ({ TopUpModal: () => null }));
vi.mock("../components/tools/AiHoldNote", () => ({ AiHoldNote: () => <p>TAMAMINI AC</p> }));

import { withAiMemberGate } from "../components/tools/withAiMemberGate";

type P = { language: "tr" | "en"; accessToken: string | null; onLogin: () => void; onUpgrade: () => void; comingSoon?: boolean };
const Tool = (_: P) => <p>ARAC ACIK</p>;
const Gated = withAiMemberGate(Tool);
const base: P = { language: "tr", accessToken: "t", onLogin: () => {}, onUpgrade: () => {} };
const quota = (remaining: number | null, unlimited = false) => ({ remaining, unlimited });

afterEach(() => { cleanup(); fetchAiQuota.mockReset(); });

describe("yapay zekâ kapısı", () => {
  it("misafirde araç açılmaz, hak sorulmaz", () => {
    render(<Gated {...base} accessToken={null} />);
    expect(screen.getByText("Yapay zekâ araçları üyelere açık")).toBeTruthy();
    expect(screen.queryByText("ARAC ACIK")).toBeNull();
    expect(fetchAiQuota).not.toHaveBeenCalled();
  });

  it("hakkı biten üyede araç açılmaz", async () => {
    fetchAiQuota.mockResolvedValue(quota(0));
    render(<Gated {...base} />);
    await waitFor(() => expect(screen.getByText("Yapay zekâ hakkınız bitti")).toBeTruthy());
    expect(screen.queryByText("ARAC ACIK")).toBeNull();
  });

  it("ilk 7 gün sınırı yüzünden hakkı biten üye kartta açma seçeneğini görür", async () => {
    fetchAiQuota.mockResolvedValue({ ...quota(0), hold: { openUnits: 10, lockedUnits: 30, unlocksAt: "2027-01-01T00:00:00.000Z" } });
    render(<Gated {...base} />);
    await waitFor(() => expect(screen.getByText("TAMAMINI AC")).toBeTruthy());
  });

  it.each([quota(1), quota(null, true), null])("hak varsa (ya da sorgu başarısızsa) açılır: %o", async (q) => {
    fetchAiQuota.mockResolvedValue(q);
    render(<Gated {...base} />);
    await waitFor(() => expect(screen.getByText("ARAC ACIK")).toBeTruthy());
  });

  it("oturum anahtarı yenilenince hak yeniden sorulmaz (ekrandaki sonuç kaybolmaz)", async () => {
    fetchAiQuota.mockResolvedValueOnce(quota(1)).mockResolvedValue(quota(0));
    const view = render(<Gated {...base} />);
    await waitFor(() => expect(screen.getByText("ARAC ACIK")).toBeTruthy());
    view.rerender(<Gated {...base} accessToken="yeni" />);
    expect(screen.getByText("ARAC ACIK")).toBeTruthy();
    expect(fetchAiQuota).toHaveBeenCalledTimes(1);
  });
});
