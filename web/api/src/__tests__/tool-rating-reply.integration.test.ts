/**
 * ARAÇ PUANI YORUMUNA GERİ DÖNÜŞ — gerçek (geçici) veritabanında kurallar.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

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
});
