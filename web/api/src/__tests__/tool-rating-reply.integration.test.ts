/**
 * ARAÇ PUANI YORUMUNA GERİ DÖNÜŞ — gerçek (geçici) veritabanında kurallar.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";

const mails: { subject: string; text: string; html: string }[] = [];
vi.mock("../lib/mailer.js", () => ({ sendMail: async (m: { subject: string; text: string; html: string }) => { mails.push(m); } }));

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dbDir = mkdtempSync(join(tmpdir(), "nbpdf-rating-"));
process.env.DATABASE_URL = `file:${join(dbDir, "rating.db").split(sep).join("/")}`;
execFileSync(process.execPath, [join(apiRoot, "node_modules", "prisma", "build", "index.js"), "db", "push"], {
  cwd: apiRoot,
  env: process.env,
  stdio: "pipe",
});

const { prisma } = await import("../lib/prisma.js");
const svc = await import("../modules/tool-rating/tool-rating.service.js");
const { purgeUserDataBeforeDelete } = await import("../lib/account-purge.js");

describe("araç puanı geri dönüşü", () => {
  it("her puanda yorum saklanır (5 yıldız dahil)", async () => {
    await svc.recordRating({ toolSlug: "merge-pdf", value: 5, voterHash: "v5", comment: "Çok iyi, sıralama da olsa" });
    const rows = await svc.recentComplaints(10);
    expect(rows.find((r) => r.comment.startsWith("Çok iyi"))?.value).toBe(5);
  });

  it("misafirin yazdığı e-posta yanıt adresi olur", async () => {
    await svc.recordRating({ toolSlug: "split-pdf", value: 2, voterHash: "g1", comment: "Sayfa seçimi yok", contactEmail: "misafir@example.test" });
    const row = (await svc.recentComplaints(10)).find((r) => r.comment === "Sayfa seçimi yok")!;
    expect(row.canReply).toBe(true);
    expect(row.replyTo).toBe("misafir@example.test");
    expect((await svc.ratingForReply(row.id))?.replyTo).toBe("misafir@example.test");
  });

  it("girişli üyede yanıt adresi hesap e-postasıdır ve hesap silinince kopar", async () => {
    const user = await prisma.user.create({ data: { email: "uye@example.test" } });
    await svc.recordRating({ toolSlug: "rotate-pdf", value: 3, voterHash: "u1", comment: "Döndürme geri alınamıyor", userId: user.id });
    const row = (await svc.recentComplaints(10)).find((r) => r.comment.startsWith("Döndürme"))!;
    expect(row.replyTo).toBe("uye@example.test");
    await purgeUserDataBeforeDelete(user.id);
    const after = (await svc.recentComplaints(10)).find((r) => r.comment.startsWith("Döndürme"))!;
    expect(after.canReply).toBe(false);
    expect(after.value).toBe(3); // puan ve yorum kalır
  });

  it("adres bırakılmamışsa yanıt yoktur; yorumsuz puana adres yazılmaz", async () => {
    await svc.recordRating({ toolSlug: "compress-pdf", value: 4, voterHash: "a1", comment: "Fena değil" });
    const row = (await svc.recentComplaints(10)).find((r) => r.comment === "Fena değil")!;
    expect(row.canReply).toBe(false);
    expect(await svc.ratingForReply(row.id)).toBeNull();
    await svc.recordRating({ toolSlug: "x-tool", value: 4, voterHash: "a2", contactEmail: "yok@example.test" });
    const raw = await prisma.toolRating.findFirst({ where: { voterHash: "a2" } });
    expect(raw?.contactEmail).toBeNull();
  });

  it("yorumsuz yeniden puan, eski yorumu ve adresi silmez", async () => {
    await svc.recordRating({ toolSlug: "ocr", value: 2, voterHash: "k1", comment: "Türkçe karakter bozuk", contactEmail: "k@example.test" });
    await svc.recordRating({ toolSlug: "ocr", value: 3, voterHash: "k1" });
    const raw = await prisma.toolRating.findFirst({ where: { voterHash: "k1" } });
    expect(raw?.value).toBe(3);
    expect(raw?.comment).toBe("Türkçe karakter bozuk");
    expect(raw?.contactEmail).toBe("k@example.test");
  });

  it("yanıt gönderilince kayıt işaretlenir", async () => {
    const row = (await svc.recentComplaints(10)).find((r) => r.comment === "Sayfa seçimi yok")!;
    await svc.markReplied(row.id, "Düzelttik, tekrar deneyin.");
    const after = (await svc.recentComplaints(10)).find((r) => r.id === row.id)!;
    expect(after.repliedAt).not.toBeNull();
    expect(after.replyText).toBe("Düzelttik, tekrar deneyin.");
  });
  it("200 yorum dolunca en eski yorum silinir, yıldızı kalır; panelden silme de yıldızı korur", async () => {
    await prisma.toolRating.deleteMany({});
    const base = Date.now() - 1_000_000;
    await prisma.toolRating.createMany({
      data: Array.from({ length: svc.MAX_STORED_COMMENTS }, (_, i) => ({
        toolSlug: "limit-tool", value: 3, voterHash: `L${i}`, comment: `yorum ${i}`,
        createdAt: new Date(base + i * 1000),
      })),
    });
    expect(await svc.commentCount()).toBe(200);

    await svc.recordRating({ toolSlug: "limit-tool", value: 2, voterHash: "yeni", comment: "en yeni yorum" });
    expect(await svc.commentCount()).toBe(200);
    const oldest = await prisma.toolRating.findUnique({ where: { toolSlug_voterHash: { toolSlug: "limit-tool", voterHash: "L0" } } });
    expect(oldest?.comment).toBeNull();
    expect(oldest?.value).toBe(3); // yıldız silinmedi
    expect(await prisma.toolRating.count({ where: { toolSlug: "limit-tool" } })).toBe(201);

    const target = await prisma.toolRating.findUnique({ where: { toolSlug_voterHash: { toolSlug: "limit-tool", voterHash: "yeni" } } });
    expect(await svc.clearComment(target!.id)).toBe(true);
    expect(await svc.clearComment(target!.id)).toBe(false);
    const after = await prisma.toolRating.findUnique({ where: { id: target!.id } });
    expect(after?.comment).toBeNull();
    expect(after?.value).toBe(2);
  });
  it("puanlar herkese kapalı: açık uçlar ortalama/sayı vermez, yönetici görür", async () => {
    expect(svc.PUBLIC_RATINGS_ENABLED).toBe(false);
    const open = await svc.summaryFor("limit-tool");
    expect(open).toMatchObject({ ratingValue: 0, ratingCount: 0, publishable: false });
    expect(await svc.publishableSummaries()).toEqual([]);
    const admin = await svc.adminBreakdown();
    expect(admin.find((t) => t.toolSlug === "limit-tool")?.ratingCount).toBeGreaterThan(0);
  });
});

describe("yöneticiye puan bildirimi", () => {
  it("ilk oyda ve yeni yorumda gider, aynı oy tekrarında gitmez; yorum kaçışlanır", async () => {
    mails.length = 0;
    const vote = { toolSlug: "bildirim-araci", value: 4, voterHash: "n1" };
    await svc.recordRating(vote);
    await svc.recordRating(vote);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe("Yeni puan: 4/5 — bildirim-araci");
    await svc.recordRating({ ...vote, comment: "<b>güzel</b>", contactEmail: "gizli@example.test" });
    expect(mails).toHaveLength(2);
    expect(mails[1].subject.startsWith("Yeni yorum")).toBe(true);
    expect(mails[1].html).toContain("&lt;b&gt;güzel");
    expect(mails[1].text).not.toContain("gizli@example.test");
  });
});
