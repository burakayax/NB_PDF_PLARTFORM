/** Yönetim paneli kullanıcı listesi: "Aktif" yalnız son 10 dakikada sitede sayfa açanlara yazılır. */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dbDir = mkdtempSync(join(tmpdir(), "nbpdf-online-"));
process.env.DATABASE_URL = `file:${join(dbDir, "online.db").split(sep).join("/")}`;
execFileSync(process.execPath, [join(apiRoot, "node_modules", "prisma", "build", "index.js"), "db", "push"], {
  cwd: apiRoot,
  env: process.env,
  stdio: "pipe",
});

const { prisma } = await import("../lib/prisma.js");
const { listUsersForAdmin } = await import("../modules/admin/admin.service.js");

describe("yönetim paneli: sitede olan kullanıcı", () => {
  it("yalnız son 10 dakikada sayfa açan kullanıcı onlineNow olur", async () => {
    const mk = (email: string) => prisma.user.create({ data: { email, passwordHash: "x", isVerified: true } });
    const simdi = await mk("simdi@ornek.test");
    const eski = await mk("eski@ornek.test");
    const hic = await mk("hic@ornek.test");
    await prisma.pageView.create({ data: { view: "tool", path: "/tools/a", sessionId: "s1", userId: simdi.id } });
    await prisma.pageView.create({
      data: { view: "tool", path: "/tools/b", sessionId: "s2", userId: eski.id, createdAt: new Date(Date.now() - 11 * 60 * 1000) },
    });

    const r = await listUsersForAdmin({ page: 1, pageSize: 50, sort: "email", dir: "asc" });
    const by = new Map(r.items.map((u) => [u.email, u.onlineNow]));
    expect(by.get("simdi@ornek.test")).toBe(true);
    expect(by.get("eski@ornek.test")).toBe(false);
    expect(by.get(hic.email)).toBe(false);
  });
});
