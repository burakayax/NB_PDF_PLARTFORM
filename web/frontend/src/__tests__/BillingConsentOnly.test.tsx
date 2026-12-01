// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BillingInfoModal } from "../components/pricing/BillingInfoModal";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("yönetici alımı: yalnız satın alma onayı", () => {
  it("dört onay verilmeden devam edilemez; verilince fatura bilgisine dokunmadan onay kaydedilir", async () => {
    const calls: Array<{ url: string; method: string }> = [];
    vi.stubGlobal("fetch", async (url: unknown, init?: { method?: string }) => {
      calls.push({ url: String(url), method: init?.method ?? "GET" });
      return { ok: true, status: 200, json: async () => ({}) };
    });
    const done = vi.fn();
    render(<BillingInfoModal open consentOnly language="tr" accessToken="jwt" onClose={() => {}} onComplete={done} />);
    await screen.findByText(/paket sahibi adına alım yapıyorsunuz/);
    const submit = screen.getByRole("button", { name: /Devam Et ve Öde/ }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    // Fatura sütunu gizlidir; kalan onay kutularının dördü de işaretlenir.
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(4);
    boxes.forEach((box) => fireEvent.click(box));
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);
    await waitFor(() => expect(done).toHaveBeenCalled());
    const posts = calls.filter((c) => c.method === "POST").map((c) => c.url);
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatch(/\/api\/billing\/consent$/);
  });
});
