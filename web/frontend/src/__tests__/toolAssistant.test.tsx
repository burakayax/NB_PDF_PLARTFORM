// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToolAssistant } from "../components/assistant/ToolAssistant";

vi.mock("../api/subscription", () => ({ fetchPlans: vi.fn(() => Promise.resolve([])) }));

const props = { language: "tr" as const, onOpenTool: vi.fn(), onContact: vi.fn(), onOpenPrivacy: vi.fn() };
const decideCookies = () => localStorage.setItem("nbpdf-cookie-consent-v3", JSON.stringify({ decided: true }));
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe("araç asistanı", () => {
  it("çerez seçimi yapılmadan kendiliğinden açılmaz", async () => {
    render(<ToolAssistant {...props} />);
    await wait(5000);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("bir kez kendiliğinden açılır, kapatılınca o ziyarette tekrar açılmaz", async () => {
    decideCookies();
    const first = render(<ToolAssistant {...props} />);
    await wait(2000);
    fireEvent.click(screen.getByRole("button", { name: "Kapat" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    first.unmount();
    render(<ToolAssistant {...props} />);
    await wait(5000);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("cümleden aracı bulur ve tıklanınca araca götürür", async () => {
    decideCookies();
    render(<ToolAssistant {...props} />);
    await wait(2000);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "sayfaları ayrı ayrı almak istiyorum" } });
    fireEvent.click(screen.getByRole("button", { name: "Gönder" }));
    expect(screen.getByText("Üye olmadan hemen kullanabilirsiniz.")).toBeTruthy();
    fireEvent.click(screen.getByText("PDF Böl"));
    expect(props.onOpenTool).toHaveBeenCalledWith("split");
  });
});
