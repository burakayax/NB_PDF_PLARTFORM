// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssistantMissesTab } from "../admin/assistant/AssistantMissesTab";

const calls: { url: string; method: string; body?: string }[] = [];
vi.mock("../api/saasHttp", () => ({
  saasFetch: vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method ?? "GET", body: init?.body as string | undefined });
    const body = url.endsWith("/api/admin/assistant")
      ? { open: [{ id: "a1", text: "faturamı kâğıda dökemiyorum", count: 4, phrase: "", toolIds: [], lastAt: "2026-12-08T10:00:00Z" }], mapped: [], ignoredCount: 0 }
      : { ok: true };
    return { ok: true, json: async () => body } as Response;
  }),
}));

afterEach(() => {
  cleanup();
  calls.length = 0;
});

describe("Robot soruları sekmesi", () => {
  it("bekleyen soruyu gösterir; araç seçilip öğretilince sunucuya gider", async () => {
    render(<AssistantMissesTab accessToken="t" />);
    expect(await screen.findByText(/faturamı kâğıda dökemiyorum/)).toBeTruthy();
    expect(screen.getByText(/4 kez/)).toBeTruthy();
    const teach = screen.getByRole("button", { name: "Robota öğret" }) as HTMLButtonElement;
    expect(teach.disabled).toBe(true);
    fireEvent.change(screen.getAllByRole("combobox")[0]!, { target: { value: "merge" } });
    expect(teach.disabled).toBe(false);
    fireEvent.click(teach);
    await waitFor(() => expect(calls.some((c) => c.url.endsWith("/a1/map") && c.method === "POST")).toBe(true));
    const sent = JSON.parse(calls.find((c) => c.url.endsWith("/a1/map"))!.body!);
    expect(sent.toolIds).toEqual(["merge"]);
    expect(sent.phrase).toBe("faturamı kâğıda dökemiyorum");
  });
});
