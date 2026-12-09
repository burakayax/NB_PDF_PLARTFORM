/**
 * Araç asistanı (robot) — "anlayamadım" defteri ve öğrenilmiş kurallar.
 *
 * AKIŞ: Robot bir cümleyi anlayamazsa ön yüz buraya yazar. Patron panelde "bu soru şu araca
 * gitsin" der; kural, robotu açan her ziyaretçiye gider ve o cümle bir daha anlaşılır olur.
 *
 * KİŞİSEL VERİ: Kimse tanınmaz — kullanıcı, IP, çerez saklanmaz. Metin kısa tutulur; e-posta, telefon
 * ve uzun sayı içeren cümleler hiç kaydedilmez. Karar verilmeyen kayıtlar 90 gün sonra silinir.
 */

import { prisma } from "../../lib/prisma.js";

export const MAX_TEXT = 160;
/** Defter şişmesin: bu kadar kayıttan sonra yeni cümle alınmaz (var olanın sayacı artar). */
export const MAX_OPEN_ROWS = 1500;
export const RETENTION_DAYS = 90;
const MAX_TOOLS_PER_RULE = 3;
const TOOL_ID = /^[a-z0-9-]{2,64}$/;

/** Karşılaştırma anahtarı: küçük harf, noktalama yok, boşluklar tek. */
export function missKey(raw: string): string {
  return raw
    .toLocaleLowerCase("tr-TR")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Kaydedilmemesi gereken cümle mi (kişisel veri izi, anlamsız yığın, çok kısa)? */
export function isUnsafeOrJunk(raw: string): boolean {
  if (/@|https?:|www\./i.test(raw)) return true;
  if (/\d[\d\s().+-]{6,}\d/.test(raw)) return true; // telefon, TC no, kart no
  const key = missKey(raw);
  if (key.length < 4 || key.split(" ").length > 24) return true;
  if (!/\p{L}{2,}/u.test(key)) return true;
  return false;
}

export async function recordMiss(raw: string): Promise<boolean> {
  const text = raw.trim().replace(/\s+/g, " ").slice(0, MAX_TEXT);
  if (isUnsafeOrJunk(text)) return false;
  const key = missKey(text);
  const existing = await prisma.assistantMiss.findUnique({ where: { key } });
  if (existing) {
    await prisma.assistantMiss.update({ where: { key }, data: { count: { increment: 1 }, lastAt: new Date() } });
    return true;
  }
  const open = await prisma.assistantMiss.count({ where: { status: "open" } });
  if (open >= MAX_OPEN_ROWS) return false;
  await prisma.assistantMiss.create({ data: { key, text } });
  return true;
}

export function cleanToolIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((x): x is string => typeof x === "string" && TOOL_ID.test(x)))].slice(0, MAX_TOOLS_PER_RULE);
}

/** Robotun kullanacağı kurallar — herkese açık, kişisel veri içermez. */
export async function publicRules(): Promise<{ phrase: string; toolIds: string[] }[]> {
  const rows = await prisma.assistantMiss.findMany({
    where: { status: "mapped" },
    select: { phrase: true, text: true, toolIds: true },
    orderBy: { lastAt: "desc" },
    take: 500,
  });
  return rows
    .map((r) => ({ phrase: (r.phrase || r.text).slice(0, MAX_TEXT), toolIds: r.toolIds.split(",").filter(Boolean) }))
    .filter((r) => r.toolIds.length > 0);
}

export async function listForAdmin() {
  const [open, mapped, ignored] = await Promise.all([
    prisma.assistantMiss.findMany({ where: { status: "open" }, orderBy: [{ count: "desc" }, { lastAt: "desc" }], take: 300 }),
    prisma.assistantMiss.findMany({ where: { status: "mapped" }, orderBy: { lastAt: "desc" }, take: 500 }),
    prisma.assistantMiss.count({ where: { status: "ignored" } }),
  ]);
  const shape = (r: (typeof open)[number]) => ({
    id: r.id,
    text: r.text,
    count: r.count,
    phrase: r.phrase,
    toolIds: r.toolIds.split(",").filter(Boolean),
    lastAt: r.lastAt.toISOString(),
  });
  return { open: open.map(shape), mapped: mapped.map(shape), ignoredCount: ignored };
}

export async function mapMiss(id: string, toolIds: string[], phrase: string): Promise<boolean> {
  const row = await prisma.assistantMiss.findUnique({ where: { id } });
  if (!row) return false;
  await prisma.assistantMiss.update({
    where: { id },
    data: { status: "mapped", toolIds: toolIds.join(","), phrase: phrase.trim().slice(0, MAX_TEXT) },
  });
  return true;
}

export async function setStatus(id: string, status: "open" | "ignored"): Promise<boolean> {
  const row = await prisma.assistantMiss.findUnique({ where: { id } });
  if (!row) return false;
  await prisma.assistantMiss.update({ where: { id }, data: { status, ...(status === "open" ? { toolIds: "", phrase: "" } : {}) } });
  return true;
}

export async function removeMiss(id: string): Promise<boolean> {
  const result = await prisma.assistantMiss.deleteMany({ where: { id } });
  return result.count > 0;
}

/** Karar verilmemiş / yok sayılmış eski kayıtlar silinir; araca bağlananlar kalır. */
export async function purgeOldMisses(): Promise<number> {
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const result = await prisma.assistantMiss.deleteMany({ where: { status: { in: ["open", "ignored"] }, lastAt: { lt: cutoff } } });
  return result.count;
}
