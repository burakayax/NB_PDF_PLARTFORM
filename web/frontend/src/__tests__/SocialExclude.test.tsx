import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SocialExclusion, SocialPostRow } from "../api/admin";

const fetchExclusions = vi.fn();
const restore = vi.fn();
vi.mock("../api/admin", () => ({
  fetchSocialExclusions: (...a: unknown[]) => fetchExclusions(...a),
  restoreSocialExclusion: (...a: unknown[]) => restore(...a),
}));

import { ExcludedPanel } from "../admin/social/ExcludedPanel";
import { PostPreviewCard } from "../admin/social/PostPreviewCard";

const POST: SocialPostRow = {
  id: "p1",
  platform: "INSTAGRAM",
  title: "PDF Sıkıştır",
  linkUrl: "https://www.pdfplatform.app/tools/compress",
  body: "metin",
  imageUrl: null,
  status: "DRAFT",
  scheduledAt: "2026-12-06T10:00:00.000Z",
  publishedAt: null,
  externalUrl: null,
  attempts: 0,
  lastError: null,
  createdAt: "2026-12-06T09:00:00.000Z",
  updatedAt: "2026-12-06T09:00:00.000Z",
};

const ROW: SocialExclusion = {
  guid: "tool-reel:compress",
  kind: "tool-reel",
  title: "PDF Sıkıştır",
  linkUrl: "",
  createdAt: "2026-12-06T10:00:00.000Z",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

const card = (props: Partial<Parameters<typeof PostPreviewCard>[0]> = {}) =>
  render(
    <PostPreviewCard
      post={POST}
      spec={undefined}
      busyId={null}
      onPublish={vi.fn()}
      onDelete={vi.fn()}
      onSaveBody={vi.fn()}
      accountLabel={null}
      {...props}
    />,
  );

describe("Bir daha önerme düğmesi", () => {
  it("Sil'den ayrı görünür; onaydan sonra çağrılır", () => {
    const onExclude = vi.fn();
    const onDelete = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    card({ onExclude, onDelete });

    expect(screen.getByRole("button", { name: /Sil/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Bir daha önerme/ }));

    expect(onExclude).toHaveBeenCalledWith("p1");
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("onay verilmezse hiçbir şey olmaz", () => {
    const onExclude = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    card({ onExclude });

    fireEvent.click(screen.getByRole("button", { name: /Bir daha önerme/ }));

    expect(onExclude).not.toHaveBeenCalled();
  });

  it("yayınlanmış gönderide düğme yoktur", () => {
    card({ onExclude: vi.fn(), post: { ...POST, status: "PUBLISHED" } });
    expect(screen.queryByRole("button", { name: /Bir daha önerme/ })).toBeNull();
  });
});

describe("ExcludedPanel (Bir daha önerilmeyenler)", () => {
  it("listeyi gösterir ve Geri al çağrılır", async () => {
    fetchExclusions.mockResolvedValueOnce([ROW]).mockResolvedValueOnce([]);
    restore.mockResolvedValue(undefined);
    render(<ExcludedPanel accessToken="t" reloadKey={0} />);

    expect(await screen.findByText("PDF Sıkıştır")).toBeTruthy();
    expect(screen.getByText("Araç videosu")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Geri al/ }));

    await waitFor(() => expect(restore).toHaveBeenCalledWith("t", "tool-reel:compress"));
    expect(await screen.findByText(/Henüz hiçbir içerik dışlanmadı/)).toBeTruthy();
  });

  it("liste boşsa açıklama gösterir", async () => {
    fetchExclusions.mockResolvedValue([]);
    render(<ExcludedPanel accessToken="t" reloadKey={0} />);
    expect(await screen.findByText(/Henüz hiçbir içerik dışlanmadı/)).toBeTruthy();
  });
});
