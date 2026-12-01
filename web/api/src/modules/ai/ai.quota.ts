import { prisma } from "../../lib/prisma.js";
import { env } from "../../config/env.js";
import { TOPUP_PACKS as TOPUP_PACKS_LIST } from "../../lib/plan-catalogue.js";
import { recordTeamActivity } from "../../lib/team-activity.js";
import { getSavedLimits } from "../../lib/packages-config.service.js";
import { findAiRefundHold, type AiRefundHold } from "./ai-refund-hold.js";
import { loadDemoContext, type DemoContext } from "../demo/demo.state.js";
import { assertDemoAiAllowed, giveBackDemoAi, takeDemoAi, type DemoAiCharge } from "../demo/demo.guard.js";
import { COUNTER, readCounters } from "../demo/demo.counters.js";

/** Geçerli ay anahtarı, ör. "2026-07" (UTC). */
export function currentYearMonth(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Bir sonraki ayın 1'i (kotanın sıfırlanacağı an), ISO. */
function nextMonthResetAt(d = new Date()): string {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
}

/**
 * Plana göre aylık AI kotası. ADMIN → null (sınırsız). PRO/BUSINESS → env limiti.
 * Diğer planlar zaten requireAiAccess'te engelli (0 döner).
 * (İleride top-up: burada `+ satın alınan ek kota` eklenecek.)
 */
export function aiLimitForPlan(
  plan: string | undefined,
  role: string | undefined,
): number | null {
  if (role === "ADMIN") return null;
  if (plan === "BUSINESS") return env.AI_MONTHLY_LIMIT_BUSINESS;
  if (plan === "PRO") return env.AI_MONTHLY_LIMIT_PRO;
  if (plan === "PLUS") return env.AI_MONTHLY_LIMIT_PLUS;
  if (plan === "STARTER") return env.AI_MONTHLY_LIMIT_STARTER;
  return 0;
}

/**
 * Aylık AI hakkı — önce yönetim panelinde kaydedilmiş değer, yoksa `aiLimitForPlan` (ortam ayarı / katalog).
 * Panel okunamazsa eski davranışa düşer.
 */
export async function resolveAiLimit(plan: string | undefined, role: string | undefined): Promise<number | null> {
  const base = aiLimitForPlan(plan, role);
  if (base === null || !plan || plan === "FREE") return base;
  const saved = (await getSavedLimits())?.[plan as "STARTER" | "PLUS" | "PRO" | "BUSINESS"]?.aiMonthlyCredits;
  return typeof saved === "number" ? saved : base;
}

/** İlk 7 gün sınırı yüzünden yetmeyen istekte gösterilen açıklama. */
export function aiHoldMessage(hold: { lockedUnits: number; unlocksAt: string }, units = 1): string {
  const date = new Date(hold.unlocksAt).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    timeZone: "Europe/Istanbul",
  });
  const need = units > 1 ? `Bu işlem ${units} hak istiyor ve ` : "";
  return `${need}${need ? "ilk" : "İlk"} 7 gün açık olan yapay zekâ hakkı yetmiyor. Kilitli ${hold.lockedUnits} hak ${date} tarihinde açılır. Beklemek istemiyorsanız “Tamamını şimdi aç” seçeneğini kullanabilir (paket sahibi ya da yönetici) ya da ek kredi alabilirsiniz.`;
}

/** Aylık hakkın hangi sayaçtan düşeceği ve sınırı. */
export type AiAccount = {
  /** Aylık sayacın tutulduğu kullanıcı (Business ekibinde: ekip SAHİBİ). */
  usageUserId: string;
  /**
   * Satın alınmış kredinin harcanacağı cüzdanlar, sırayla. Business ekip üyesinde önce ekip
   * sahibinin kredisi (ORTAK HAVUZ), o yetmezse üyenin kendi kredisi.
   */
  wallets: string[];
  plan: string | undefined;
  /** Şu an harcanabilecek aylık sınır (ilk 7 gün sınırı varsa daha düşük). */
  limit: number | null;
  /** Paketin tam aylık hakkı. */
  fullLimit: number | null;
  hold: AiRefundHold | null;
  teamMember: boolean;
};

async function withRefundHold(account: Omit<AiAccount, "fullLimit" | "hold">): Promise<AiAccount> {
  const { usageUserId, plan, limit } = account;
  const hold =
    limit === null || limit <= 0 || !plan ? null : await findAiRefundHold(usageUserId, plan, limit, currentYearMonth());
  return { ...account, fullLimit: limit, limit: hold ? hold.monthLimit : limit, hold };
}

/**
 * BUSINESS YAPAY ZEKÂ HAKKI EKİP HAVUZUDUR: sahibi ve tüm üyeler ekip sahibinin sayacından harcar.
 * Hak SABİTTİR, ek koltukla büyümez. Ekip sahibinin satın aldığı kredi de ekiple ortaktır.
 *
 * Plan oturum anahtarından değil veritabanından doğrulanır: anahtar 15 dakika boyunca eski planı
 * taşıyabilir, ekipten çıkarılan üye bu sürede havuzdan harcayamamalı.
 */
export async function resolveAiAccount(userId: string, plan?: string, role?: string): Promise<AiAccount> {
  const personal = async (p: string | undefined): Promise<AiAccount> =>
    withRefundHold({
      usageUserId: userId,
      wallets: [userId],
      plan: p,
      limit: await resolveAiLimit(p, role),
      teamMember: false,
    });
  if (role === "ADMIN" || plan !== "BUSINESS") return personal(plan);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, isTeamMember: true, teamOwnerId: true },
  });
  if (user && user.plan !== "BUSINESS") return personal(user.plan);
  const teamMember = Boolean(user?.isTeamMember && user.teamOwnerId);
  const ownerId = teamMember ? user!.teamOwnerId! : userId;
  return withRefundHold({
    usageUserId: ownerId,
    wallets: teamMember ? [ownerId, userId] : [userId],
    plan: "BUSINESS",
    limit: await resolveAiLimit("BUSINESS", role),
    teamMember,
  });
}

/** Kullanıcının harcayabileceği satın alınmış kredi (ekip havuzu dahil). */
async function walletBalances(wallets: string[]): Promise<Array<{ userId: string; balance: number }>> {
  const out: Array<{ userId: string; balance: number }> = [];
  for (const id of wallets) {
    const row = await prisma.user.findUnique({ where: { id }, select: { bonusAiCredits: true } });
    out.push({ userId: id, balance: Math.max(0, row?.bonusAiCredits ?? 0) });
  }
  return out;
}

export async function getSpendableBonus(userId: string, plan?: string, role?: string): Promise<number> {
  const { wallets } = await resolveAiAccount(userId, plan, role);
  return (await walletBalances(wallets)).reduce((sum, w) => sum + w.balance, 0);
}

/** Düşülen hakkın kaynağı: iade AYNI yere döner (ekip kredisi üyeye, üye kredisi ekibe geçmez). */
export type AiReceipt = {
  monthly: { userId: string; yearMonth: string; units: number } | null;
  bonus: Array<{ userId: string; units: number }>;
  /** Demo hakkından düşüldüyse. */
  demo?: DemoAiCharge | null;
};

const emptyReceipt = (): AiReceipt => ({ monthly: null, bonus: [] });

/** Makbuzdaki kaynaklara iade: önce satın alınmış kredi, sonra aylık hak. Makbuz eksiltilir. */
async function refundToReceipt(receipt: AiReceipt, units: number): Promise<void> {
  let left = units;
  for (let i = receipt.bonus.length - 1; i >= 0 && left > 0; i--) {
    const part = receipt.bonus[i]!;
    const back = Math.min(part.units, left);
    if (back <= 0) continue;
    await prisma.user.updateMany({ where: { id: part.userId }, data: { bonusAiCredits: { increment: back } } });
    part.units -= back;
    left -= back;
  }
  if (left > 0 && receipt.demo && receipt.demo.units > 0) {
    const back = Math.min(receipt.demo.units, left);
    await giveBackDemoAi(receipt.demo, back);
    left -= back;
  }
  const m = receipt.monthly;
  if (left > 0 && m && m.units > 0) {
    const back = Math.min(m.units, left);
    await prisma.aiUsage.updateMany({
      where: { userId: m.userId, yearMonth: m.yearMonth, count: { gte: back } },
      data: { count: { decrement: back } },
    });
    m.units -= back;
  }
}

export type AiQuota = {
  used: number;
  limit: number | null; // null = sınırsız (admin)
  remaining: number | null; // aylık kalan + bonus kredi
  /** Yalnızca plandan gelen AYLIK hakkın kalanı (kredi hariç); admin → null. */
  monthlyRemaining: number | null;
  bonus: number; // satın alınan kredi (kalıcı; ağır araçlar yalnız bunu kullanır)
  unlimited: boolean;
  resetAt: string;
  /** Bu ay araç bazında istek sayıları: { summarize: 5, chat: 3, ... } */
  byOp: Record<string, number>;
  /** İlk 7 gün sınırı sürüyorsa: açılacağı an ve şu an kilitli duran hak. */
  hold: { openUnits: number; lockedUnits: number; unlocksAt: string } | null;
  /** Demo hesabında: toplam demo hakkı (ay başında YENİLENMEZ) ve detaylı denetim hakkı. */
  demo?: { deepRemaining: number };
};

/** Json alanını güvenle Record<string, number>'a çevirir. */
function normalizeOpCounts(v: unknown): Record<string, number> {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const out: Record<string, number> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (typeof val === "number" && Number.isFinite(val)) out[k] = val;
    }
    return out;
  }
  return {};
}

async function demoAiQuota(userId: string, ctx: DemoContext): Promise<AiQuota> {
  const [counters, balances] = await Promise.all([readCounters(ctx.account.id), walletBalances([userId])]);
  const { ai } = ctx.config;
  const open = ctx.status === "ACTIVE" && ai.enabled;
  const limit = open ? ai.totalCredits : 0;
  const used = counters[COUNTER.ai] ?? 0;
  const bonus = balances.reduce((sum, w) => sum + w.balance, 0);
  const monthlyRemaining = Math.max(0, limit - used);
  return {
    used,
    limit,
    hold: null,
    remaining: monthlyRemaining + bonus,
    monthlyRemaining,
    bonus,
    unlimited: false,
    resetAt: (ctx.account.endsAt ?? new Date()).toISOString(),
    byOp: {},
    demo: { deepRemaining: open && ai.contractDeep ? Math.max(0, ai.deepCredits - (counters[COUNTER.deep] ?? 0)) : 0 },
  };
}

/**
 * Demo hesabında hak: önce demonun kendi hakkı, yetmezse kullanıcının SATIN ALDIĞI kredi.
 * Araç kapalıysa ya da demo etkin değilse 403 atar.
 */
async function reserveDemoAi(
  userId: string,
  ctx: DemoContext,
  role: string | undefined,
  op: string | undefined,
  need: number,
): Promise<AiReceipt | false> {
  const tool = await assertDemoAiAllowed(ctx, op ?? "");
  const yearMonth = currentYearMonth();
  const charge = await takeDemoAi(ctx, tool, op ?? "", need);
  if (charge) {
    await bumpOperationCounter(userId, yearMonth, op);
    return { monthly: null, bonus: [], demo: charge };
  }
  return reserveFromBonus([userId], userId, yearMonth, op, need);
}

export async function getAiQuota(
  userId: string,
  plan?: string,
  role?: string,
): Promise<AiQuota> {
  if (role !== "ADMIN") {
    const demo = await loadDemoContext(userId);
    if (demo) return demoAiQuota(userId, demo);
  }
  const { usageUserId, wallets, limit, fullLimit, hold } = await resolveAiAccount(userId, plan, role);
  const yearMonth = currentYearMonth();
  const [row, balances] = await Promise.all([
    prisma.aiUsage.findUnique({ where: { userId_yearMonth: { userId: usageUserId, yearMonth } } }),
    walletBalances(wallets),
  ]);
  const used = row?.count ?? 0;
  const bonus = balances.reduce((sum, w) => sum + w.balance, 0);
  const monthlyRemaining = limit === null ? null : Math.max(0, limit - used);
  const lockedUnits = hold && fullLimit !== null ? Math.max(0, fullLimit - used - (monthlyRemaining ?? 0)) : 0;
  return {
    used,
    limit: fullLimit,
    hold:
      hold && lockedUnits > 0
        ? { openUnits: hold.openUnits, lockedUnits, unlocksAt: hold.unlocksAt.toISOString() }
        : null,
    // Aylık kalan bittiğinde bonus kredi devreye girer → toplam kalan gösterilir.
    remaining: limit === null ? null : (monthlyRemaining ?? 0) + bonus,
    monthlyRemaining,
    bonus,
    unlimited: limit === null,
    resetAt: nextMonthResetAt(),
    byOp: normalizeOpCounts(row?.operationCounts),
  };
}

/** Kullanıcının AI hakkı var mı (aylık VEYA bonus). İşlemden ÖNCE kontrol. */
export async function hasAiQuota(
  userId: string,
  plan?: string,
  role?: string,
): Promise<boolean> {
  if (role === "ADMIN") return true; // admin sınırsız
  const q = await getAiQuota(userId, plan, role);
  return (q.remaining ?? 0) > 0;
}

/**
 * İşlemden ÖNCE hak REZERVE eder. Tek bir koşullu güncelleme ile çalışır: kota
 * kontrolü ve düşüm aynı veritabanı işlemidir, dolayısıyla aynı anda gelen
 * isteklerin hepsi birden aynı hakkı harcayamaz.
 *
 * Eskiden önce "hakkın var mı" diye bakılıp sonra pahalı yapay zekâ çağrısı
 * yapılıyor, düşüm en sonda uygulanıyordu; 1 hakkı kalan bir kullanıcı aynı anda
 * 20 istek göndererek 20 ücretli çağrı yaptırabiliyordu.
 *
 */
/**
 * Hak rezerve eder. `units` > 1 olabilir: maliyeti belge boyutuyla büyüyen
 * araçlar (çeviri) tek bir hakla sınırsız harcama yaptıramaz.
 *
 * NEDEN ÖNEMLİ: Çeviri, belgeyi parçalara bölüp her parça için ayrı model
 * çağrısı yapar. Tek hak düşseydi 200 sayfalık bir belge, bir özetin ~80 katı
 * maliyet çıkarır ve abonelik ücretini kat kat aşardı.
 *
 * @returns rezerve edildiyse hakkın kaynağını tutan makbuz; hak kalmadıysa `false`.
 */
export async function reserveAiQuota(
  userId: string,
  plan?: string,
  role?: string,
  op?: string,
  units = 1,
): Promise<AiReceipt | false> {
  const need = Math.max(1, Math.floor(units));
  if (role !== "ADMIN") {
    const demo = await loadDemoContext(userId);
    if (demo) return reserveDemoAi(userId, demo, role, op, need);
  }
  const account = await resolveAiAccount(userId, plan, role);
  const ok = await reserveFromAccount(account, userId, op, need);
  if (ok && account.teamMember) await recordTeamActivity(userId, `ai-${op ?? "islem"}`);
  return ok;
}

async function reserveFromAccount(
  account: AiAccount,
  userId: string,
  op: string | undefined,
  need: number,
): Promise<AiReceipt | false> {
  const yearMonth = currentYearMonth();
  const { usageUserId, wallets, limit } = account;
  const fromMonthly = (): AiReceipt => ({ monthly: { userId: usageUserId, yearMonth, units: need }, bonus: [] });

  // Sınırsız (admin): yalnızca sayaç ilerlet.
  if (limit === null) {
    await bumpUsageCounters(usageUserId, yearMonth, op, { incrementCount: true, amount: need });
    return fromMonthly();
  }
  if (limit <= 0) {
    // Aylık hak yok; yalnızca satın alınmış ek kredi kullanılabilir.
    return reserveFromBonus(wallets, userId, yearMonth, op, need);
  }

  // 1) Aylık kotadan koşullu düşüm — satır varsa ve TAMAMI sığıyorsa tek adımda artır.
  const claimed = await prisma.aiUsage.updateMany({
    where: { userId: usageUserId, yearMonth, count: { lte: limit - need } },
    data: { count: { increment: need } },
  });
  if (claimed.count === 1) {
    await bumpOperationCounter(usageUserId, yearMonth, op);
    return fromMonthly();
  }

  // 2) Satır henüz yoksa oluştur. Aynı anda başka istek oluşturduysa (benzersizlik
  //    çakışması) 1. adıma geri dön.
  const existing = await prisma.aiUsage.findUnique({
    where: { userId_yearMonth: { userId: usageUserId, yearMonth } },
  });
  if (!existing && need <= limit) {
    try {
      await prisma.aiUsage.create({
        data: { userId: usageUserId, yearMonth, count: need, operationCounts: op ? { [op]: 1 } : undefined },
      });
      return fromMonthly();
    } catch {
      const retry = await prisma.aiUsage.updateMany({
        where: { userId: usageUserId, yearMonth, count: { lte: limit - need } },
        data: { count: { increment: need } },
      });
      if (retry.count === 1) {
        await bumpOperationCounter(usageUserId, yearMonth, op);
        return fromMonthly();
      }
    }
  }

  // 3) Aylık kota yetmedi → satın alınmış ek krediden düş.
  return reserveFromBonus(wallets, userId, yearMonth, op, need);
}

/**
 * AĞIR ARAÇLAR için rezervasyon: YALNIZCA satın alınmış krediden düşer, aylık hakka dokunmaz.
 * Yönetici (ADMIN) bu kuralın DIŞINDADIR: hiçbir şey düşülmez, yalnız kullanım sayacı ilerler.
 *
 * @returns rezerve edildiyse `true`; kredi yetmediyse `false`.
 */
export async function reservePurchasedCredits(
  userId: string,
  role: string | undefined,
  op: string | undefined,
  units: number,
): Promise<AiReceipt | false> {
  const need = Math.max(1, Math.floor(units));
  const yearMonth = currentYearMonth();
  if (role === "ADMIN") {
    await bumpUsageCounters(userId, yearMonth, op, { incrementCount: false });
    return emptyReceipt();
  }
  const demo = await loadDemoContext(userId);
  if (demo) return reserveDemoAi(userId, demo, role, op, need);
  const row = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  const account = await resolveAiAccount(userId, row?.plan, role);
  const ok = await reserveFromBonus(account.wallets, userId, yearMonth, op, need);
  if (ok && account.teamMember) await recordTeamActivity(userId, `ai-${op ?? "islem"}`);
  return ok;
}

/** `reservePurchasedCredits` ile düşülen krediyi (iş hata verirse) geri yükler. Admin: işlem yok. */
export async function refundPurchasedCredits(
  userId: string,
  role: string | undefined,
  units: number,
  receipt?: AiReceipt | null,
): Promise<void> {
  if (role === "ADMIN") return;
  const back = Math.max(1, Math.floor(units));
  if (receipt) return refundToReceipt(receipt, back);
  await prisma.user.updateMany({ where: { id: userId }, data: { bonusAiCredits: { increment: back } } });
}

/**
 * Satın alınmış krediden koşullu düşüm — tamamı yoksa HİÇ düşmez. Tek cüzdan yetmiyorsa
 * cüzdanlar sırayla birlikte kullanılır.
 */
async function reserveFromBonus(
  wallets: string[],
  userId: string,
  yearMonth: string,
  op?: string,
  units = 1,
): Promise<AiReceipt | false> {
  const take = async (id: string, amount: number): Promise<boolean> =>
    (
      await prisma.user.updateMany({
        where: { id, bonusAiCredits: { gte: amount } },
        data: { bonusAiCredits: { decrement: amount } },
      })
    ).count === 1;

  const receipt = emptyReceipt();
  for (const id of wallets) {
    if (await take(id, units)) {
      receipt.bonus.push({ userId: id, units });
      await bumpOperationCounter(userId, yearMonth, op);
      return receipt;
    }
  }
  if (wallets.length < 2) return false;

  let left = units;
  for (const w of await walletBalances(wallets)) {
    const part = Math.min(w.balance, left);
    if (part > 0 && (await take(w.userId, part))) {
      receipt.bonus.push({ userId: w.userId, units: part });
      left -= part;
    }
  }
  if (left > 0) {
    await refundToReceipt(receipt, units - left);
    return false;
  }
  await bumpOperationCounter(userId, yearMonth, op);
  return receipt;
}

/**
 * Rezerve edilmiş hakkı geri verir. Yapay zekâ çağrısı hata verdiğinde çağrılır —
 * kullanıcı, kendisine hizmet verilmeyen bir istek için hak kaybetmez.
 */
export async function refundAiQuota(
  userId: string,
  plan?: string,
  role?: string,
  units = 1,
  receipt?: AiReceipt | null,
): Promise<void> {
  const back = Math.max(1, Math.floor(units));
  if (receipt && (receipt.monthly || receipt.demo || receipt.bonus.length > 0)) return refundToReceipt(receipt, back);
  const yearMonth = currentYearMonth();
  const { usageUserId, limit } = await resolveAiAccount(userId, plan, role);
  if (limit === null) {
    await prisma.aiUsage.updateMany({
      where: { userId: usageUserId, yearMonth, count: { gte: back } },
      data: { count: { decrement: back } },
    });
    return;
  }
  const reverted = await prisma.aiUsage.updateMany({
    where: { userId: usageUserId, yearMonth, count: { gte: back } },
    data: { count: { decrement: back } },
  });
  if (reverted.count === 1) {
    return;
  }
  await prisma.user.updateMany({ where: { id: userId }, data: { bonusAiCredits: { increment: back } } });
}

/** Araç bazlı sayaç (analitik) — hak düşümünden bağımsız, en iyi çaba. */
async function bumpOperationCounter(userId: string, yearMonth: string, op?: string): Promise<void> {
  if (!op) return;
  await bumpUsageCounters(userId, yearMonth, op, { incrementCount: false });
}

async function bumpUsageCounters(
  userId: string,
  yearMonth: string,
  op: string | undefined,
  options: { incrementCount: boolean; amount?: number },
): Promise<void> {
  try {
    const row = await prisma.aiUsage.findUnique({ where: { userId_yearMonth: { userId, yearMonth } } });
    const counts = normalizeOpCounts(row?.operationCounts);
    if (op) counts[op] = (counts[op] ?? 0) + 1;
    await prisma.aiUsage.upsert({
      where: { userId_yearMonth: { userId, yearMonth } },
      create: {
        userId,
        yearMonth,
        count: options.incrementCount ? (options.amount ?? 1) : 0,
        operationCounts: op ? { [op]: 1 } : undefined,
      },
      update: {
        ...(options.incrementCount ? { count: { increment: options.amount ?? 1 } } : {}),
        ...(op ? { operationCounts: counts } : {}),
      },
    });
  } catch {
    /* sayaç analitiktir; hata hizmeti durdurmamalı */
  }
}

/** Top-up: kullanıcıya ek AI kredisi ekle (ödeme başarılı olunca çağrılır). */
export async function grantAiCredits(userId: string, amount: number): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) return;
  await prisma.user.update({ where: { id: userId }, data: { bonusAiCredits: { increment: Math.floor(amount) } } });
}

/** Ek AI kredisi paketleri — tek kaynak `lib/plan-catalogue.ts`. */
export { TOPUP_PACKS } from "../../lib/plan-catalogue.js";

/** Fatura kalem adı — top-up ödeme akışı bağlanınca payment.service basketItemName /
 * triggerInvoiceGeneration'a bu geçilecek (KDV + bireysel/kurumsal fatura zaten destekli). */
export const TOPUP_INVOICE_LABEL = "Ek AI Hizmet Bedeli";
export function topupInvoiceLabel(pack: { credits: number }): string {
  return `${TOPUP_INVOICE_LABEL} (${pack.credits} kredi)`;
}

export function topupPackById(id: string) {
  return TOPUP_PACKS_LIST.find((p) => p.id === id) ?? null;
}
