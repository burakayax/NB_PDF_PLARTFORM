/**
 * "Bir daha önerme": silinen taslak yeniden geliyordu, dışlanan gelmez.
 *
 * KÖK NEDEN: Bekleyen gönderi silinince kayıt tamamen düşer; paylaşım sırası (blog: pickNextItem,
 * araç videosu: rotationOrder) geçmiş kayıtlara bakıp "hiç paylaşılmamış" olanı seçer, yani aynısını.
 * Veritabanı bellekte sahte; kararlar sınanır.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FeedItem } from "../modules/social/social.types.js";

type Post = {
  id: string;
  guid: string;
  platform: string;
  title: string;
  linkUrl: string;
  status: string;
  imageUrl: string | null;
  createdAt: Date;
};
type Video = { id: string; toolId: string; createdAt: Date; seconds: number };

let posts: Post[] = [];
let videos: Video[] = [];
let exclusions: { guid: string; kind: string; title: string; linkUrl: string; createdAt: Date }[] = [];

const inStatuses = (p: Post, where: { status?: { in?: string[] } }) => !where.status?.in || where.status.in.includes(p.status);

vi.mock("../lib/prisma.js", () => ({
  prisma: {
    socialAccount: { findMany: vi.fn(async () => []) },
    socialPost: {
      findMany: vi.fn(async ({ where }: { where?: { guid?: { startsWith: string }; platform?: string } }) =>
        posts.filter(
          (p) => (!where?.guid || p.guid.startsWith(where.guid.startsWith)) && (!where?.platform || p.platform === where.platform),
        ),
      ),
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => posts.find((p) => p.id === where.id) ?? null),
      count: vi.fn(async () => 0),
      deleteMany: vi.fn(async ({ where }: { where: { guid?: string; imageUrl?: { contains: string }; status?: { in: string[] } } }) => {
        const gone = posts.filter(
          (p) =>
            (!where.guid || p.guid === where.guid) &&
            (!where.imageUrl || (p.imageUrl ?? "").includes(where.imageUrl.contains)) &&
            inStatuses(p, where),
        );
        posts = posts.filter((p) => !gone.includes(p));
        return { count: gone.length };
      }),
    },
    socialToolVideo: {
      findMany: vi.fn(async ({ where }: { where?: { toolId: string } } = {}) =>
        videos.filter((v) => !where?.toolId || v.toolId === where.toolId),
      ),
      delete: vi.fn(async ({ where }: { where: { id: string } }) => {
        videos = videos.filter((v) => v.id !== where.id);
      }),
    },
    socialExclusion: {
      findMany: vi.fn(async () => exclusions),
      upsert: vi.fn(async ({ create }: { create: (typeof exclusions)[number] }) => {
        exclusions = exclusions.filter((e) => e.guid !== create.guid);
        exclusions.push({ ...create, createdAt: new Date() });
      }),
      deleteMany: vi.fn(async ({ where }: { where: { guid: string } }) => {
        const before = exclusions.length;
        exclusions = exclusions.filter((e) => e.guid !== where.guid);
        return { count: before - exclusions.length };
      }),
    },
  },
}));
vi.mock("../lib/site-config.service.js", () => ({ getSettingWithFallback: vi.fn(async () => ({})), setSetting: vi.fn() }));
vi.mock("../modules/social/platforms/index.js", () => ({ PUBLISHERS: {}, VERIFIERS: {} }));
vi.mock("../lib/encryption.js", () => ({ decryptField: vi.fn(), encryptField: vi.fn() }));
vi.mock("../modules/social/rss.service.js", () => ({ fetchPairedFeedItems: vi.fn(async () => []) }));

const item = (slug: string): FeedItem => ({
  guid: `https://example.test/blog/${slug}`,
  lang: "tr",
  title: slug,
  summary: "Özet",
  link: `https://example.test/blog/${slug}`,
  publishedAt: Date.now(),
  categories: [],
  images: {},
});

const post = (over: Partial<Post>): Post => ({
  id: "p",
  guid: "https://example.test/blog/a",
  platform: "INSTAGRAM",
  title: "A",
  linkUrl: "https://example.test/blog/a",
  status: "DRAFT",
  imageUrl: null,
  createdAt: new Date(),
  ...over,
});

beforeEach(() => {
  posts = [];
  videos = [];
  exclusions = [];
});

describe("neden geri geliyordu (kanıt)", () => {
  it("blog: taslak silinince aynı yazı yine ilk aday olur", async () => {
    const { pickNextItem } = await import("../modules/social/social.service.js");
    const items = [item("a"), item("b")];
    posts = [post({ id: "p1" })];
    expect((await pickNextItem(items, "INSTAGRAM", false))?.title).toBe("b"); // taslak varken a atlanır
    posts = []; // Sil: kayıt tamamen düştü
    expect((await pickNextItem(items, "INSTAGRAM", false))?.title).toBe("a"); // aynı yazı geri geldi
  });

  it("araç videosu: taslak silinince aynı araç yine sıradadır", async () => {
    const { nextToolInRotation, toolReelGuid, producibleTools } = await import("../modules/social/tool-reels.service.js");
    const tools = producibleTools();
    // Diğer araçlar paylaşıldı, yalnız tools[0] paylaşılmamış → o seçilir.
    posts = tools.slice(1).map((t, i) => post({ id: `t${i}`, guid: toolReelGuid(t.id), status: "PUBLISHED" }));
    const first = await nextToolInRotation();
    expect(first?.id).toBe(tools[0]?.id);
    posts = posts.concat(post({ id: "draft", guid: toolReelGuid(tools[0]!.id) }));
    expect((await nextToolInRotation())?.id).not.toBe(tools[0]?.id);
    posts = posts.filter((p) => p.id !== "draft"); // Sil
    expect((await nextToolInRotation())?.id).toBe(tools[0]?.id); // geri geldi
  });
});

describe("Bir daha önerme: dışlanan seçilmez", () => {
  it("blog: dışlanan yazı seçilmez; geri alınca yeniden seçilir", async () => {
    const { pickNextItem } = await import("../modules/social/social.service.js");
    const { addExclusion, removeExclusion } = await import("../modules/social/social-exclusions.js");
    const items = [item("a"), item("b")];
    await addExclusion({ guid: items[0]!.guid, title: "a", linkUrl: items[0]!.link });
    expect((await pickNextItem(items, "INSTAGRAM", false))?.title).toBe("b");
    // Geri dönüşüm açıkken de seçilmez.
    posts = [post({ id: "x", guid: items[1]!.guid, status: "PUBLISHED", linkUrl: items[1]!.link })];
    expect((await pickNextItem(items, "INSTAGRAM", true))?.title).toBe("b");
    expect(await removeExclusion(items[0]!.guid)).toBe(true);
    expect((await pickNextItem(items, "INSTAGRAM", false))?.title).toBe("a");
  });

  it("blog: İngilizce kimlikle gelen aynı yazı da adresinden tanınır", async () => {
    const { pickNextItem } = await import("../modules/social/social.service.js");
    const { addExclusion } = await import("../modules/social/social-exclusions.js");
    await addExclusion({ guid: "tr-kimlik", title: "a", linkUrl: "https://www.example.test/blog/a/?utm_source=x" });
    const en: FeedItem = { ...item("a"), guid: "en-kimlik" };
    expect(await pickNextItem([en], "INSTAGRAM", true)).toBeNull();
  });

  it("araç videosu: dışlanan araç sıraya girmez", async () => {
    const { nextToolInRotation, toolReelGuid, producibleTools } = await import("../modules/social/tool-reels.service.js");
    const { addExclusion } = await import("../modules/social/social-exclusions.js");
    const tools = producibleTools();
    posts = tools.slice(1).map((t, i) => post({ id: `t${i}`, guid: toolReelGuid(t.id), status: "PUBLISHED" }));
    await addExclusion({ guid: toolReelGuid(tools[0]!.id), title: "x" });
    for (let i = 0; i < 5; i++) expect((await nextToolInRotation())?.id).not.toBe(tools[0]?.id);
  });

  it("X: dışlanan içerik seçilmez", async () => {
    const { pickXPost } = await import("../modules/social/x-queue.js");
    const content = {
      posts: {},
      polls: [
        { id: "p1", question: "Soru 1", options: ["a", "b"], card: null },
        { id: "p2", question: "Soru 2", options: ["a", "b"], card: null },
      ],
      products: [],
    } as never;
    const base = { kind: "poll" as const, content, usage: new Map(), postUrls: [], recycle: true, siteOrigin: "https://example.test" };
    const withExcl = pickXPost({ ...base, excluded: new Set(["x-poll:p1"]) });
    expect(withExcl?.guid).toBe("x-poll:p2");
    expect(pickXPost({ ...base, excluded: new Set(["x-poll:p1", "x-poll:p2"]) })).toBeNull();
  });

  it("araç videosu: dışlanan araç elle de hazırlanmaz", async () => {
    const { queueToolReel } = await import("../modules/social/social.service.js");
    const { toolReelGuid, producibleTools } = await import("../modules/social/tool-reels.service.js");
    const { addExclusion } = await import("../modules/social/social-exclusions.js");
    const t = producibleTools()[0]!;
    await addExclusion({ guid: toolReelGuid(t.id), title: t.tr.title });
    const r = await queueToolReel(t.id, new Date(), true);
    expect(r.queued).toHaveLength(0);
    expect(r.skipped[0]?.reason).toMatch(/Bir daha önerme/);
  });
});

describe("excludePostPermanently", () => {
  it("blog: kaydı listeye yazar; aynı yazının bekleyen gönderilerini siler, yayınlanana dokunmaz", async () => {
    const { excludePostPermanently } = await import("../modules/social/social.service.js");
    posts = [
      post({ id: "ig", platform: "INSTAGRAM", status: "DRAFT" }),
      post({ id: "fb", platform: "FACEBOOK", status: "MANUAL" }),
      post({ id: "pin", platform: "PINTEREST", status: "PUBLISHED" }),
      post({ id: "other", guid: "https://example.test/blog/z", linkUrl: "https://example.test/blog/z" }),
    ];
    const r = await excludePostPermanently("ig");
    expect(r).toMatchObject({ guid: "https://example.test/blog/a", removedPosts: 2, videos: 0 });
    expect(posts.map((p) => p.id).sort()).toEqual(["other", "pin"]);
    expect(exclusions.map((e) => e.guid)).toEqual(["https://example.test/blog/a"]);
    expect(exclusions[0]?.kind).toBe("blog");
  });

  it("yayınlanmış gönderi reddedilir ve hiçbir şey değişmez", async () => {
    const { excludePostPermanently } = await import("../modules/social/social.service.js");
    posts = [post({ id: "pub", status: "PUBLISHED" })];
    await expect(excludePostPermanently("pub")).rejects.toThrow(/Yayınlanmış/);
    expect(posts).toHaveLength(1);
    expect(exclusions).toHaveLength(0);
  });

  it("bulunamayan gönderi: null", async () => {
    const { excludePostPermanently } = await import("../modules/social/social.service.js");
    expect(await excludePostPermanently("yok")).toBeNull();
  });

  it("araç videosu: bekleyen gönderiler ve video kaldırılır, araç listeye yazılır", async () => {
    const { excludePostPermanently } = await import("../modules/social/social.service.js");
    const { toolReelGuid, producibleTools } = await import("../modules/social/tool-reels.service.js");
    const t = producibleTools()[0]!;
    const vid = `${t.id}-1791728774504`;
    videos = [{ id: vid, toolId: t.id, createdAt: new Date(), seconds: 20 }];
    posts = [
      post({ id: "r1", guid: toolReelGuid(t.id), platform: "INSTAGRAM", imageUrl: `https://x/${vid}.mp4` }),
      post({ id: "r2", guid: toolReelGuid(t.id), platform: "YOUTUBE", status: "PUBLISHED", imageUrl: `https://x/${vid}.mp4` }),
    ];
    const r = await excludePostPermanently("r1");
    expect(r?.videos).toBe(1);
    expect(videos).toHaveLength(0);
    expect(posts.map((p) => p.id)).toEqual(["r2"]); // yayınlanan korunur
    expect(exclusions[0]).toMatchObject({ guid: toolReelGuid(t.id), kind: "tool-reel" });
  });

  it("excludeToolReel: bilinmeyen araç null; bilineni listeler", async () => {
    const { excludeToolReel } = await import("../modules/social/social.service.js");
    const { listExclusions } = await import("../modules/social/social-exclusions.js");
    expect(await excludeToolReel("yok-boyle-arac")).toBeNull();
    const { producibleTools } = await import("../modules/social/tool-reels.service.js");
    const t = producibleTools()[0]!;
    expect(await excludeToolReel(t.id)).toEqual({ removedPosts: 0, videos: 0 });
    const list = await listExclusions();
    expect(list).toHaveLength(1);
    expect(list[0]?.kind).toBe("tool-reel");
  });
});
