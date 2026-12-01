import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";

/**
 * Demo sayaçları. Düşüm TEK koşullu güncellemeyle yapılır: aynı anda gelen istekler aynı hakkı
 * iki kez harcayamaz.
 */
export const COUNTER = {
  ops: "ops",
  ai: "ai",
  deep: "deep",
  tool: (id: string) => `tool:${id}`,
  aiTool: (id: string) => `ai:${id}`,
  blocked: (id: string) => `blocked:${id}`,
} as const;

type Db = Pick<Prisma.TransactionClient, "demoCounter">;

export async function readCounters(demoAccountId: string, db: Db = prisma): Promise<Record<string, number>> {
  const rows = await db.demoCounter.findMany({ where: { demoAccountId } });
  return Object.fromEntries(rows.map((r) => [r.key, r.count]));
}

async function ensureRow(demoAccountId: string, key: string, db: Db): Promise<void> {
  const where = { demoAccountId_key: { demoAccountId, key } };
  if (await db.demoCounter.findUnique({ where })) return;
  try {
    await db.demoCounter.create({ data: { demoAccountId, key } });
  } catch (e) {
    // Aynı anda başka istek satırı açtıysa sorun yok; başka bir hataysa satır yine yoktur.
    if (!(await db.demoCounter.findUnique({ where }))) throw e;
  }
}

export async function addToCounter(demoAccountId: string, key: string, amount: number, db: Db = prisma): Promise<void> {
  await ensureRow(demoAccountId, key, db);
  await db.demoCounter.updateMany({ where: { demoAccountId, key }, data: { count: { increment: amount } } });
}

/**
 * Sayaçtan `amount` düşer; tamamı sığmıyorsa HİÇ düşmez ve false döner. limit null = sınırsız.
 */
export async function takeFromCounter(
  demoAccountId: string,
  key: string,
  amount: number,
  limit: number | null,
  db: Db = prisma,
): Promise<boolean> {
  if (limit !== null && amount > limit) return false;
  await ensureRow(demoAccountId, key, db);
  const done = await db.demoCounter.updateMany({
    where: { demoAccountId, key, ...(limit === null ? {} : { count: { lte: limit - amount } }) },
    data: { count: { increment: amount } },
  });
  return done.count === 1;
}

export async function giveBackToCounter(demoAccountId: string, key: string, amount: number, db: Db = prisma): Promise<void> {
  await db.demoCounter.updateMany({
    where: { demoAccountId, key, count: { gte: amount } },
    data: { count: { decrement: amount } },
  });
}
