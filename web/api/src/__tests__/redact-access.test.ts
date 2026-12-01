import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = { id: string; userId: string; op: string; inputSha256: string; createdAt: Date };
const rows: Row[] = [];
const hasAiQuota = vi.fn();

vi.mock("../modules/ai/ai.quota.js", () => ({ hasAiQuota: (...a: unknown[]) => hasAiQuota(...a) }));
vi.mock("../lib/prisma.js", () => ({
  prisma: {
    demoAccount: { findUnique: async () => null },
    aiRequestLog: {
      create: async ({ data }: { data: Row }) => {
        if (rows.some((r) => r.id === data.id)) throw new Error("benzersizlik");
        rows.push({ ...data, createdAt: new Date() });
      },
      findMany: async ({ where }: { where: { id?: { in: string[] }; userId?: string; op?: string; inputSha256?: string; createdAt?: { gte: Date } } }) =>
        rows.filter((r) =>
          where.id
            ? where.id.in.includes(r.id)
            : r.userId === where.userId && r.op === where.op && r.inputSha256 === where.inputSha256 && r.createdAt >= where.createdAt!.gte,
        ),
    },
  },
}));

import { canRedact, consumeRedact, grantRedactPass, NO_AI_RIGHT_MESSAGE, PASS_TTL_MS, redactConsumeController } from "../modules/ai/redact-access.js";

const free = { id: "u1", plan: "FREE", role: "USER" };
const DOC = "a".repeat(64);
const OTHER = "b".repeat(64);

describe("gizleme izni", () => {
  beforeEach(() => {
    rows.length = 0;
    hasAiQuota.mockReset().mockResolvedValue(false);
  });

  it("hak varsa izinli; karar plana değil kalan hakka bakar", async () => {
    expect(await canRedact({ ...free, plan: "PRO" }, DOC)).toBe(false);
    hasAiQuota.mockResolvedValue(true);
    expect(await canRedact(free, DOC)).toBe(true);
    expect(await consumeRedact(free, DOC)).toBe(true);
  });

  it("son hakla aranan belge BİR kez gizlenir", async () => {
    await grantRedactPass("u1", DOC);
    expect(await canRedact(free, DOC)).toBe(true);
    expect(await consumeRedact(free, DOC)).toBe(true);
    expect(await canRedact(free, DOC)).toBe(false);
    expect(await consumeRedact(free, DOC)).toBe(false);
  });

  it("başka belgede, başka üyede ve süresi geçince geçmez", async () => {
    await grantRedactPass("u1", DOC);
    expect(await canRedact(free, OTHER)).toBe(false);
    expect(await canRedact({ ...free, id: "u2" }, DOC)).toBe(false);
    expect(await canRedact(free, DOC, Date.now() + PASS_TTL_MS + 1000)).toBe(false);
  });

  it("izin sormak dahil gizlemeyi harcamaz (işlem hata verirse hak yanmaz)", async () => {
    await grantRedactPass("u1", DOC);
    await canRedact(free, DOC);
    await canRedact(free, DOC);
    expect(await consumeRedact(free, DOC)).toBe(true);
  });

  it("aynı anda iki istek tek dahil gizlemeyi iki kez harcayamaz", async () => {
    await grantRedactPass("u1", DOC);
    const results = await Promise.all([consumeRedact(free, DOC), consumeRedact(free, DOC)]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("hakkı varken de ilk gizleme o belgenin dahil gizlemesinden sayılır", async () => {
    await grantRedactPass("u1", DOC);
    hasAiQuota.mockResolvedValue(true);
    await consumeRedact(free, DOC);
    hasAiQuota.mockResolvedValue(false);
    expect(await canRedact(free, DOC)).toBe(false);
  });

  it("geçersiz parmak izi kayıt açmaz", async () => {
    await grantRedactPass("u1", "kisa");
    await grantRedactPass("u1", undefined);
    expect(rows).toHaveLength(0);
  });

  it("izin yoksa 403 ve nedeni", async () => {
    const res = { code: 200, body: null as unknown, status(c: number) { this.code = c; return this; }, json(b: unknown) { this.body = b; return this; } };
    await redactConsumeController({ authUser: free, body: { doc: DOC } } as never, res as never);
    expect(res.code).toBe(403);
    expect(res.body).toMatchObject({ message: NO_AI_RIGHT_MESSAGE });
  });
});
