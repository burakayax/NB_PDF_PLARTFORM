/**
 * Her foto aracı için "Reels üret" yolu: katalog → üretim isteği (GitHub iş akışı) → iş akışının
 * "gerekli mi?" sorusu → üretilen videonun yüklenmesi. Araç listesi sitedeki foto kategorilerinden
 * okunur; yeni bir foto aracı sahnesiz eklenirse bu test kırılır.
 */
import { existsSync, readFileSync } from "node:fs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { resolve } from "node:path";
import express from "express";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("../modules/social/social.service.js", () => ({
  readSocialConfig: vi.fn(),
  calendarDayKey: vi.fn(),
  isPostingDay: vi.fn(),
  runInstantOn: vi.fn(),
}));
vi.mock("../lib/prisma.js", () => ({ prisma: {} }));
vi.mock("../modules/social/tool-reels.service.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../modules/social/tool-reels.service.js")>();
  return {
    ...actual,
    saveToolVideo: vi.fn(async (toolId: string, _data: Buffer, seconds: number) => ({
      id: `${toolId}-1`,
      url: `https://api.example.test/${toolId}-1.mp4`,
      seconds,
      createdAt: new Date(),
    })),
  };
});

const { dispatchReelProduction } = await import("../modules/social/reel-dispatch.js");
const { findCatalogEntry, producibleTools } = await import("../modules/social/tool-reels.service.js");

const frontend = resolve(__dirname, "../../../frontend");
const photoSource = readFileSync(resolve(frontend, "src/seo/photoTools.mjs"), "utf8");
const photoIds = [
  ...new Set(
    [...photoSource.matchAll(/items: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1])),
  ),
];

const KEY = "test-factory-key-0123456789";
let server: Server;
let base = "";

beforeAll(async () => {
  process.env.TOOL_REEL_FACTORY_KEY = KEY;
  const { toolReelFactoryRouter } = await import("../modules/social/tool-reel-factory.routes.js");
  const app = express();
  app.use("/api/tool-reel-factory", toolReelFactoryRouter);
  server = app.listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
  delete process.env.TOOL_REEL_FACTORY_KEY;
  delete process.env.GITHUB_DISPATCH_TOKEN;
});

describe("foto araçlarında Reels üretim yolu", () => {
  it("sitedeki bütün foto araçları okunur", () => {
    expect(photoIds.length).toBeGreaterThanOrEqual(36);
  });

  it.each(photoIds)("%s: üretim istenir, iş akışı kabul eder, video yüklenir", async (id) => {
    expect(findCatalogEntry(id)).toBeDefined();
    expect(producibleTools().some((t) => t.id === id)).toBe(true);
    // İş akışının depodan kullandığı dosyalar.
    expect(existsSync(resolve(frontend, `scripts/tool-reels/scenes/${id}.html`))).toBe(true);
    expect(existsSync(resolve(frontend, `public/reel-covers/${id}.jpg`))).toBe(true);

    process.env.GITHUB_DISPATCH_TOKEN = "t";
    const fakeFetch = vi.fn(async () => new Response(null, { status: 204 }));
    expect(await dispatchReelProduction(id, fakeFetch as unknown as typeof fetch)).toEqual({ ok: true });
    const [, init] = fakeFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).inputs.tool).toBe(id);

    const need = await fetch(`${base}/api/tool-reel-factory/needed?tool=${id}`, { headers: { "x-factory-key": KEY } });
    expect(await need.json()).toMatchObject({ needed: true, tool: id });

    const mp4 = Buffer.alloc(4096, 1);
    mp4.write("ftypisom", 4, "latin1");
    const put = await fetch(`${base}/api/tool-reel-factory/${id}/video`, {
      method: "PUT",
      headers: { "x-factory-key": KEY, "content-type": "video/mp4", "x-video-seconds": "40" },
      body: mp4,
    });
    expect(put.status).toBe(200);
  });
});
