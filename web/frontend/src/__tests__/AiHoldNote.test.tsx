import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiHoldNote } from "../components/tools/AiHoldNote";

const hold = { openUnits: 40, lockedUnits: 160, unlocksAt: "2026-12-08T10:00:00.000Z" };

describe("ilk 7 gün yapay zekâ sınırı notu", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("onay işaretlenmeden açılmaz; onaylanınca sunucuya onayla gider", async () => {
    const calls: Array<{ url: string; body: string }> = [];
    vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
      calls.push({ url, body: init.body });
      return { ok: true, json: async () => ({ quota: { used: 0, limit: 200 } }) };
    });
    const onUnlocked = vi.fn();
    render(<AiHoldNote hold={hold} language="tr" accessToken="t" onUnlocked={onUnlocked} />);
    expect(screen.getByRole("note").textContent).toMatch(/Kalan 160 hak 8 Aralık/);

    fireEvent.click(screen.getByRole("button", { name: "Tamamını şimdi aç" }));
    const confirm = screen.getByRole("button", { name: "Onayla ve aç" });
    expect(confirm).toHaveProperty("disabled", true);
    expect(calls).toHaveLength(0);

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(confirm);
    await waitFor(() => expect(onUnlocked).toHaveBeenCalled());
    expect(calls[0]!.url).toContain("/api/ai/refund-hold/unlock");
    expect(JSON.parse(calls[0]!.body)).toEqual({ accept: true });
  });

  it("yetkisiz ekip üyesine sunucunun açıklaması gösterilir", async () => {
    vi.stubGlobal("fetch", async () => ({ ok: false, json: async () => ({ message: "Bu işlemi yalnız paket sahibi yapabilir." }) }));
    render(<AiHoldNote hold={hold} language="tr" accessToken="t" onUnlocked={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Tamamını şimdi aç" }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Onayla ve aç" }));
    expect((await screen.findByRole("alert")).textContent).toContain("yalnız paket sahibi");
  });

  it("metinlerdeki sayılar sunucudaki sınırla aynıdır", () => {
    const server = readFileSync(resolve(__dirname, "../../../api/src/modules/ai/ai-refund-hold.ts"), "utf-8");
    expect(server).toMatch(/PRO: 10, BUSINESS: 40/);
    for (const file of ["../content/legalContent.mjs", "../content/refund-policy-copy.ts", "../i18n/pricingFaq.ts", "../i18n/pricingSection.ts", "../components/pricing/BillingInfoModal.tsx"]) {
      expect(readFileSync(resolve(__dirname, file), "utf-8"), file).toContain("Pro: 10, Business: 40");
    }
  });
});
