import type { DemoAccount } from "@prisma/client";
import { getSettingWithFallback, setSetting } from "../../lib/site-config.service.js";
import { prisma } from "../../lib/prisma.js";
import { demoFinishedAt } from "./demo.lifecycle.js";
import { demoStatus } from "./demo.state.js";

/**
 * YÖNETİCİ LİSTESİ TEMİZLİĞİ. Biten (süresi dolan, sonlandırılan, silinen) demo kayıtları listede
 * sınırsız birikmesin diye en yeni N tanesi gösterilir; daha eskileri listeden KALDIRILIR.
 * Kayıt satırı silinmez: kullanıcının "demo geçmişi" (veri dışa aktarma, itiraz) yerinde kalır,
 * yalnız `listHiddenAt` işaretlenir.
 */

export const FINISHED_KEEP_KEY = "demo.finishedKeep";
export const FINISHED_KEEP_DEFAULT = 50;
export const FINISHED_KEEP_MIN = 5;
export const FINISHED_KEEP_MAX = 1000;

export function clampFinishedKeep(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return FINISHED_KEEP_DEFAULT;
  return Math.min(FINISHED_KEEP_MAX, Math.max(FINISHED_KEEP_MIN, n));
}

export async function getFinishedKeep(): Promise<number> {
  return clampFinishedKeep(await getSettingWithFallback<number>(FINISHED_KEEP_KEY, FINISHED_KEEP_DEFAULT));
}

export async function setFinishedKeep(value: unknown): Promise<number> {
  const keep = clampFinishedKeep(value);
  await setSetting(FINISHED_KEEP_KEY, keep);
  return keep;
}

/** Listede "Silindi" görünen kayıt (hesap silinmiş). */
export function isDeletedRecord(a: Pick<DemoAccount, "purgedAt" | "userId" | "convertedAt">): boolean {
  return !!a.purgedAt || (!a.userId && !a.convertedAt);
}

type FinishFields = Pick<
  DemoAccount,
  | "purgedAt"
  | "userId"
  | "convertedAt"
  | "endedAt"
  | "suspendedAt"
  | "startsAt"
  | "endsAt"
  | "firstLoginDeadline"
  | "updatedAt"
>;

/** Kaydın "bitti" sayıldığı an; hâlâ sürüyorsa (ya da müşteri olduysa) null. Silinen kayıtlar da bitmiş sayılır. */
export function recordFinishedAt(a: FinishFields, now: Date = new Date()): Date | null {
  if (a.convertedAt) return null;
  if (isDeletedRecord(a)) return a.purgedAt ?? a.updatedAt;
  const status = demoStatus(a, now);
  if (status !== "EXPIRED" && status !== "ENDED") return null;
  return demoFinishedAt(a, now) ?? a.updatedAt;
}

/** Yönetici yalnız bitmiş ya da silinmiş kaydı listeden kaldırabilir; sürenin sürdüğü kayıt kaldırılamaz. */
export function canHideRecord(a: FinishFields, now: Date = new Date()): boolean {
  return recordFinishedAt(a, now) !== null;
}

/**
 * Listede görünen bitmiş kayıtların en yeni `keep` tanesi kalır, geri kalanı listeden kaldırılır.
 * Yeni biri bitince en eskisinin yerini alır. Birden fazla çağrı aynı sonucu verir.
 */
export async function trimFinishedDemoRecords(now: Date = new Date(), keepOverride?: number): Promise<number> {
  const keep = keepOverride ?? (await getFinishedKeep());
  const rows = await prisma.demoAccount.findMany({
    where: { listHiddenAt: null, convertedAt: null },
    select: {
      id: true,
      purgedAt: true,
      userId: true,
      convertedAt: true,
      endedAt: true,
      suspendedAt: true,
      startsAt: true,
      endsAt: true,
      firstLoginDeadline: true,
      updatedAt: true,
    },
  });
  const finished = rows
    .map((r) => ({ id: r.id, at: recordFinishedAt(r, now) }))
    .filter((r): r is { id: string; at: Date } => r.at !== null)
    .sort((a, b) => b.at.getTime() - a.at.getTime());
  const excess = finished.slice(keep).map((r) => r.id);
  if (excess.length === 0) return 0;
  const done = await prisma.demoAccount.updateMany({ where: { id: { in: excess }, listHiddenAt: null }, data: { listHiddenAt: now } });
  return done.count;
}
