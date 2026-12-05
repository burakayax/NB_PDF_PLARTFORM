/**
 * Araç puanları — arama sonuçlarındaki yıldızların DAYANAĞI.
 *
 * NEDEN GERÇEK VERİ ŞART: Google'ın yapısal veri kuralları yıldızları yalnızca
 * gerçek kullanıcı puanlarına izin veriyor; uydurma ya da teşvikli puan elle
 * cezaya yol açar ve yıldızlar kalıcı olarak kaybolur. Bu yüzden burada tek bir
 * "başlangıç puanı" ya da varsayılan ortalama YOKTUR — ortalama neyse odur.
 *
 * ÖLÇEK NEDEN 5 YILDIZ: Başparmak (olumlu/olumsuz) daha çok ve daha dürüst oy
 * topluyor; ama sayısal bir ortalama üretmiyor. Google `ratingValue` için
 * dereceli bir ölçek istiyor, o yüzden 5 puanlık ölçek kullanılıyor.
 *
 * KİMLİK: Ham IP saklanmaz. IP + tarayıcı imzası birlikte karmalanır; aynı
 * kişinin aynı aracı tekrar puanlaması böylece engellenir, kimliği ise
 * saklanmaz.
 */

import { createHash } from "node:crypto";

import { prisma } from "../../lib/prisma.js";
import { notifyAdminOfRating } from "./tool-rating.notify.js";

/** Ölçeğin sınırları — Google'ın varsayılanlarıyla aynı (worst 1, best 5). */
export const WORST_RATING = 1;
export const BEST_RATING = 5;

/**
 * Yıldızların yayınlanması için gereken en az puan sayısı.
 *
 * Google bir alt sınır şart koşmuyor. Sınır yine de var, çünkü tek bir oydan
 * "5,0" üretmek hem kırılgan (bir kişi ortalamayı uçurur) hem de ziyaretçiye
 * güven vermiyor. Araç sayfası bu sayıya ulaşana kadar aggregateRating
 * YAYINLANMAZ; puan toplanmaya devam eder.
 */
export const MIN_RATINGS_TO_PUBLISH = 10;

/**
 * Puanlar HERKESE AÇIK mı? Patron kararı (2026-12-02): HAYIR. Site olgunlaşana kadar ortalama
 * ne ziyaretçiye ne Google'a gösterilir; puanlar toplanır, yalnız yönetim panelinde görünür.
 * Geri açmak için ortamda PUBLIC_TOOL_RATINGS=1 verilir (ön yüzde de ratingsPublic.mjs).
 */
export const PUBLIC_RATINGS_ENABLED = process.env.PUBLIC_TOOL_RATINGS === "1";

/** Düşük puanda istenen açıklamanın üst sınırı. */
const MAX_COMMENT = 300;

/** Açıklama bu puanın altında sorulur. 6 = HER puanda sorulur (Patron kararı, 2026-12-02:
 *  eksik ve öneri yüksek puan verenden de gelir). Sunucu da bu sınırla aynı davranır. */
export const COMMENT_ASKED_BELOW = 6;

export type RatingSummary = {
  toolSlug: string;
  /** Ortalama, bir ondalık basamağa yuvarlanmış (Google nokta ayırıcı ister). */
  ratingValue: number;
  ratingCount: number;
  /** Yayınlanabilir mi — MIN_RATINGS_TO_PUBLISH eşiği geçildi mi? */
  publishable: boolean;
};

/**
 * Oy verenin takma kimliği.
 *
 * IP tek başına yetersiz (aynı ev/ofis ağındaki herkes aynı görünür) ve ham
 * haliyle saklanması da gereksiz. IP + User-Agent karması ikisini de çözüyor.
 */
export function voterHashFor(ip: string, userAgent: string): string {
  return createHash("sha256").update(`${ip}|${userAgent}`).digest("hex").slice(0, 32);
}

/** Puanı kaydeder. Aynı kişi aynı aracı yeniden puanlarsa oyu GÜNCELLENİR. */
export async function recordRating(params: {
  toolSlug: string;
  value: number;
  voterHash: string;
  comment?: string | null;
  /** Geri dönüş: giriş yapmış üyenin kimliği (yalnız "haber verin" dediyse). */
  userId?: string | null;
  /** Geri dönüş: kişinin kendi yazdığı e-posta (isteğe bağlı). */
  contactEmail?: string | null;
}): Promise<void> {
  const value = Math.round(params.value);
  if (value < WORST_RATING || value > BEST_RATING) {
    throw new Error("RATING_OUT_OF_RANGE");
  }
  const comment = value < COMMENT_ASKED_BELOW ? (params.comment ?? null) : null;
  // Geri dönüş bilgisi yalnızca yorum varsa anlamlı: yorumsuz puana yanıt verilemez.
  const userId = comment ? (params.userId ?? null) : null;
  const contactEmail = comment ? (params.contactEmail ?? null) : null;
  // Bildirim yalnız yeni bir şey varsa gider: ilk oy, değişen yıldız ya da yeni yorum.
  const before = await prisma.toolRating.findUnique({
    where: { toolSlug_voterHash: { toolSlug: params.toolSlug, voterHash: params.voterHash } },
    select: { value: true, comment: true },
  });
  await prisma.toolRating.upsert({
    where: { toolSlug_voterHash: { toolSlug: params.toolSlug, voterHash: params.voterHash } },
    create: { toolSlug: params.toolSlug, value, voterHash: params.voterHash, comment, userId, contactEmail },
    // Aynı puan yorumsuz yeniden gönderilirse (ör. yıldıza tekrar basmak) eski yorum ve
    // geri dönüş bilgisi SİLİNMEZ; yalnız yeni yorum gelirse güncellenir.
    // Yeni yorum "yeni" sayılır: tarih yenilenir ki en eski yorum temizliğinde hemen silinmesin.
    update: comment ? { value, comment, userId, contactEmail, createdAt: new Date() } : { value },
  });
  if (!before || before.value !== value || (comment && comment !== before.comment)) {
    void notifyAdminOfRating({ toolSlug: params.toolSlug, value, comment });
  }
  if (comment) await pruneOldComments();
}

/** Saklanan yorum üst sınırı (Patron kararı): dolunca en eski yorum silinir, yenisi gelir. */
export const MAX_STORED_COMMENTS = 200;

const CLEARED_COMMENT = {
  comment: null,
  userId: null,
  contactEmail: null,
  repliedAt: null,
  replyText: null,
} as const;

/**
 * En yeni MAX_STORED_COMMENTS yorumdan eskilerinin YALNIZ yorumunu (ve geri dönüş bilgisini) siler.
 * Yıldız (puan) satırı kalır: ortalama ve puan sayısı değişmez.
 */
export async function pruneOldComments(): Promise<number> {
  const stale = await prisma.toolRating.findMany({
    where: { comment: { not: null } },
    orderBy: { createdAt: "desc" },
    skip: MAX_STORED_COMMENTS,
    select: { id: true },
  });
  if (stale.length === 0) return 0;
  const res = await prisma.toolRating.updateMany({
    where: { id: { in: stale.map((r) => r.id) } },
    data: CLEARED_COMMENT,
  });
  return res.count;
}

/** Yöneticinin panelden tek yorumu silmesi: yorum gider, yıldız kalır. */
export async function clearComment(id: string): Promise<boolean> {
  const res = await prisma.toolRating.updateMany({
    where: { id, comment: { not: null } },
    data: CLEARED_COMMENT,
  });
  return res.count > 0;
}

export async function commentCount(): Promise<number> {
  return prisma.toolRating.count({ where: { comment: { not: null } } });
}

/** Son düşük puanlar ve açıklamaları — hangi aracın nerede tökezlediğini gösterir. */
export type RatingComment = {
  id: string;
  toolSlug: string;
  value: number;
  comment: string;
  createdAt: Date;
  /** Yanıt gönderilebilir mi (e-posta yazılmış ya da üye hesabı bağlı). */
  canReply: boolean;
  /** Yanıtın gideceği adres (yalnız yönetici görür). */
  replyTo: string | null;
  repliedAt: Date | null;
  replyText: string | null;
};

/** Yanıtın gideceği adres: önce kişinin kendi yazdığı, yoksa bağlı üyenin hesap e-postası. */
async function replyAddressFor(row: { contactEmail: string | null; userId: string | null }): Promise<string | null> {
  if (row.contactEmail) return row.contactEmail;
  if (!row.userId) return null;
  const user = await prisma.user.findUnique({ where: { id: row.userId }, select: { email: true } });
  return user?.email ?? null;
}

export async function recentComplaints(limit = 50): Promise<RatingComment[]> {
  const rows = await prisma.toolRating.findMany({
    where: { comment: { not: null } },
    orderBy: { createdAt: "desc" },
    take: Math.min(Math.max(limit, 1), 200),
    select: {
      id: true, toolSlug: true, value: true, comment: true, createdAt: true,
      contactEmail: true, userId: true, repliedAt: true, replyText: true,
    },
  });
  return Promise.all(
    rows.map(async (r) => {
      const replyTo = await replyAddressFor(r);
      return {
        id: r.id,
        toolSlug: r.toolSlug,
        value: r.value,
        comment: r.comment ?? "",
        createdAt: r.createdAt,
        canReply: replyTo !== null,
        replyTo,
        repliedAt: r.repliedAt,
        replyText: r.replyText,
      };
    }),
  );
}

/** Yanıt gönderilecek kaydı ve adresi döner; adres yoksa null. */
export async function ratingForReply(id: string): Promise<{ toolSlug: string; comment: string; replyTo: string } | null> {
  const row = await prisma.toolRating.findUnique({
    where: { id },
    select: { toolSlug: true, comment: true, contactEmail: true, userId: true },
  });
  if (!row || !row.comment) return null;
  const replyTo = await replyAddressFor(row);
  return replyTo ? { toolSlug: row.toolSlug, comment: row.comment, replyTo } : null;
}

export async function markReplied(id: string, text: string): Promise<void> {
  await prisma.toolRating.update({ where: { id }, data: { repliedAt: new Date(), replyText: text.slice(0, 4000) } });
}

/** Tek bir aracın özeti. Puanlar herkese açık değilse boş özet döner (sayı sızmaz). */
export async function summaryFor(toolSlug: string): Promise<RatingSummary> {
  if (!PUBLIC_RATINGS_ENABLED) return { toolSlug, ratingValue: 0, ratingCount: 0, publishable: false };
  const agg = await prisma.toolRating.aggregate({
    where: { toolSlug },
    _avg: { value: true },
    _count: { value: true },
  });
  const count = agg._count.value ?? 0;
  return {
    toolSlug,
    ratingValue: Math.round((agg._avg.value ?? 0) * 10) / 10,
    ratingCount: count,
    publishable: count >= MIN_RATINGS_TO_PUBLISH,
  };
}

/**
 * Tüm araçların özeti — SEO üretimi build sırasında bunu okur.
 * Yalnızca eşiği geçenler döner; geçmeyeni yayınlamak yanlış olur.
 */
export async function publishableSummaries(): Promise<RatingSummary[]> {
  if (!PUBLIC_RATINGS_ENABLED) return [];
  const rows = await prisma.toolRating.groupBy({
    by: ["toolSlug"],
    _avg: { value: true },
    _count: { value: true },
  });
  return rows
    .map((r) => ({
      toolSlug: r.toolSlug,
      ratingValue: Math.round((r._avg.value ?? 0) * 10) / 10,
      ratingCount: r._count.value ?? 0,
      publishable: (r._count.value ?? 0) >= MIN_RATINGS_TO_PUBLISH,
    }))
    .filter((r) => r.publishable)
    .sort((a, b) => a.toolSlug.localeCompare(b.toolSlug));
}

/**
 * Yönetim panelinin tablosu: HER aracın durumu — eşiği geçmeyenler dahil.
 *
 * `publishableSummaries` yalnızca yayınlanabilirleri döner (işaretleme için);
 * burada ise yönetici hepsini görür, çünkü asıl değeri olan bilgi düşük puan
 * alan araçtır ve o genellikle az oyludur.
 */
export async function adminBreakdown(): Promise<
  Array<RatingSummary & { distribution: Record<1 | 2 | 3 | 4 | 5, number>; lastAt: Date | null }>
> {
  const rows = await prisma.toolRating.findMany({
    select: { toolSlug: true, value: true, createdAt: true },
  });

  const byTool = new Map<string, { values: number[]; last: Date }>();
  for (const r of rows) {
    const entry = byTool.get(r.toolSlug);
    if (entry) {
      entry.values.push(r.value);
      if (r.createdAt > entry.last) entry.last = r.createdAt;
    } else {
      byTool.set(r.toolSlug, { values: [r.value], last: r.createdAt });
    }
  }

  return [...byTool.entries()]
    .map(([toolSlug, { values, last }]) => {
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
      for (const v of values) {
        const k = Math.min(Math.max(Math.round(v), 1), 5) as 1 | 2 | 3 | 4 | 5;
        distribution[k] += 1;
      }
      const sum = values.reduce((a, b) => a + b, 0);
      return {
        toolSlug,
        ratingValue: Math.round((sum / values.length) * 10) / 10,
        ratingCount: values.length,
        publishable: values.length >= MIN_RATINGS_TO_PUBLISH,
        distribution,
        lastAt: last,
      };
    })
    // En düşük ortalama üstte: dikkat edilmesi gereken yer orası.
    .sort((a, b) => a.ratingValue - b.ratingValue || b.ratingCount - a.ratingCount);
}

/** Açıklama metnini temizler; boşsa null döner. */
export function normalizeComment(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim().slice(0, MAX_COMMENT);
  return text.length > 0 ? text : null;
}
