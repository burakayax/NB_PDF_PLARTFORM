import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cloudflareClientIp } from "../lib/client-ip.js";

/** GERÇEK veritabanında yarış denemeleri: uyarı tavanı ve kod sayacı koşullu güncellemeyle korunur. */
const postalar: { subject: string; text: string }[] = [];
vi.mock("../lib/mailer.js", () => ({
  sendMail: vi.fn(async (m: { subject: string; text: string }) => {
    postalar.push(m);
  }),
}));

const a2 = await import("../modules/auth/admin-2fa.service.js");
const { prisma } = await import("../lib/prisma.js");
const U = { id: "yaris-testi", email: "admin@example.test" };
const temizle = () => prisma.siteSetting.deleteMany({ where: { key: { in: ["admin2fa.alerts.global", `admin2fa.code.${U.id}`] } } });

beforeEach(async () => {
  postalar.length = 0;
  await temizle();
});
afterAll(async () => {
  await temizle();
});

describe("gerçek veritabanı yarışı", () => {
  it("90 paralel uyarı → en çok 5 e-posta", async () => {
    for (let tur = 0; tur < 3; tur++) {
      await Promise.all(Array.from({ length: 30 }, (_, i) => a2.notifyAdminSuspicious({ reason: "r", ip: `10.${tur}.0.${i}`, to: U.email })));
    }
    expect(postalar.length).toBeGreaterThan(0);
    expect(postalar.length).toBeLessThanOrEqual(5);
  }, 60_000);

  it("kod: paralel doğru isteklerden yalnız biri; 5 yanlıştan sonra doğru kod geçmez", async () => {
    const kod = () => /kodunuz: (\d{6})/.exec(postalar.at(-1)!.text)![1]!;
    await a2.sendAdminCode(U);
    const dogru = kod();
    const r = await Promise.allSettled(Array.from({ length: 10 }, () => a2.verifyAdminCode(U.id, dogru)));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);

    await temizle();
    await a2.sendAdminCode(U);
    const c = kod();
    const yanlis = c === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) await expect(a2.verifyAdminCode(U.id, yanlis)).rejects.toThrow();
    await expect(a2.verifyAdminCode(U.id, c)).rejects.toThrow();
  }, 60_000);
});

describe("ziyaretçi IP'si (Cloudflare)", () => {
  it("yalnız Cloudflare'den geçen istekte CF-Connecting-IP kullanılır", () => {
    expect(cloudflareClientIp({ "cdn-loop": "cloudflare; loops=1", "cf-connecting-ip": "8.8.8.8", "x-forwarded-for": "1.1.1.1" })).toBe("8.8.8.8");
    expect(cloudflareClientIp({ "cf-connecting-ip": "8.8.8.8" })).toBeNull();
    expect(cloudflareClientIp({ "cdn-loop": "cloudflare", "cf-connecting-ip": "<a>" })).toBeNull();
    expect(cloudflareClientIp({})).toBeNull();
  });
});

describe("ziyaretçi IP'si (gerçek Express isteği)", () => {
  it("req.ip: Cloudflare'den geçince CF adresi, geçmeyince eski davranış", async () => {
    const { default: express } = await import("express");
    const { cloudflareIpMiddleware } = await import("../lib/client-ip.js");
    const app = express();
    app.set("trust proxy", true);
    app.use(cloudflareIpMiddleware);
    app.get("/", (req, res) => void res.send(req.ip));
    const server = app.listen(0);
    const url = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
    try {
      const al = async (headers: Record<string, string>) => (await fetch(url, { headers })).text();
      expect(await al({ "x-forwarded-for": "1.1.1.1", "cdn-loop": "cloudflare", "cf-connecting-ip": "8.8.8.8" })).toBe("8.8.8.8");
      expect(await al({ "x-forwarded-for": "1.1.1.1" })).toBe("1.1.1.1");
    } finally {
      server.close();
    }
  });
});
