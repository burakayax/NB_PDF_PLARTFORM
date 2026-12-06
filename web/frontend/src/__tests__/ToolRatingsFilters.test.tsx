import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const day = 86_400_000;
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * day).toISOString();

const payload = {
  minRatingsToPublish: 10,
  commentAskedBelow: 6,
  bestRating: 5,
  totals: { ratings: 4, toolsRated: 2, average: 3, publishable: 0 },
  tools: [
    { toolSlug: "merge", ratingValue: 3, ratingCount: 4, publishable: false, distribution: { 1: 1, 2: 0, 3: 1, 4: 1, 5: 1 }, lastAt: iso(0) },
  ],
  comments: [
    { id: "a", toolSlug: "merge", value: 1, comment: "Sayfa sırası bozuldu", createdAt: iso(1), canReply: true, replyTo: "a@x.com", repliedAt: null, replyText: null },
    { id: "b", toolSlug: "merge", value: 5, comment: "Harika araç", createdAt: iso(20), canReply: true, replyTo: "b@x.com", repliedAt: iso(2), replyText: "Teşekkürler" },
    { id: "c", toolSlug: "split", value: 3, comment: "Daha hızlı olsun", createdAt: iso(30), canReply: false, replyTo: null, repliedAt: null, replyText: null },
  ],
};

vi.mock("../api/saasHttp", () => ({
  saasFetch: vi.fn(async () => ({ ok: true, json: async () => payload, text: async () => "" })),
}));

import { ToolRatingsTab } from "../admin/ratings/ToolRatingsTab";

describe("Araç puanları yorum süzgeçleri", () => {
  it("durum, yıldız ve arama süzgeçleri listeyi daraltır", async () => {
    render(<ToolRatingsTab accessToken="t" />);
    await screen.findByText("Sayfa sırası bozuldu");
    expect(screen.getByText("Harika araç")).toBeTruthy();
    expect(screen.getByText("Daha hızlı olsun")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Cevap bekleyen · 1$/ }));
    expect(screen.getByText("Sayfa sırası bozuldu")).toBeTruthy();
    expect(screen.queryByText("Harika araç")).toBeNull();
    expect(screen.queryByText("Daha hızlı olsun")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Yanıtlanan · 1$/ }));
    expect(screen.getByText("Harika araç")).toBeTruthy();
    expect(screen.queryByText("Sayfa sırası bozuldu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Adres yok · 1$/ }));
    expect(screen.getByText("Daha hızlı olsun")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Yeni \(7 gün\) · 1$/ }));
    expect(screen.getByText("Sayfa sırası bozuldu")).toBeTruthy();
    expect(screen.queryByText("Daha hızlı olsun")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Tümü · 3$/ }));
    fireEvent.click(screen.getByRole("button", { name: /^3 ★ · 1$/ }));
    expect(screen.getByText("Daha hızlı olsun")).toBeTruthy();
    expect(screen.queryByText("Harika araç")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Tüm yıldızlar" }));
    fireEvent.change(screen.getByLabelText("Yorumda ara"), { target: { value: "harika" } });
    await waitFor(() => expect(screen.queryByText("Daha hızlı olsun")).toBeNull());
    expect(screen.getByText("Harika araç")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Yorumda ara"), { target: { value: "yokboyle" } });
    expect(screen.getByText("Bu süzgece uyan yorum yok.")).toBeTruthy();
  });
});
