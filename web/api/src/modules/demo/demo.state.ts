import type { DemoAccount, Prisma } from "@prisma/client";
import { HttpError } from "../../lib/http-error.js";
import { prisma } from "../../lib/prisma.js";
import { readDemoConfig, type DemoConfig } from "./demo.config.js";
import { releaseFinishedDemo } from "./demo.release.js";

/**
 * Demo durumu SAKLANMAZ, tarihlerden HESAPLANIR: zamanlanmış görev gecikse bile süre dolduğu anda
 * kilit devreye girer.
 */
export type DemoStatus =
  | "AWAITING_LOGIN" // süre ilk girişte başlayacak
  | "SCHEDULED" // başlangıç tarihi henüz gelmedi
  | "ACTIVE"
  | "SUSPENDED"
  | "EXPIRED" // süre doldu ya da ilk giriş için son tarih geçti
  | "ENDED" // yönetici bitirdi
  | "CONVERTED"; // satın aldı → artık demo değil

export type DemoStateFields = Pick<
  DemoAccount,
  "convertedAt" | "endedAt" | "suspendedAt" | "startsAt" | "endsAt" | "firstLoginDeadline"
>;

export function demoStatus(a: DemoStateFields, now: Date = new Date()): DemoStatus {
  if (a.convertedAt) return "CONVERTED";
  if (a.endedAt) return "ENDED";
  if (a.suspendedAt) return "SUSPENDED";
  if (!a.startsAt) {
    return a.firstLoginDeadline && a.firstLoginDeadline <= now ? "EXPIRED" : "AWAITING_LOGIN";
  }
  if (a.startsAt > now) return "SCHEDULED";
  if (a.endsAt && a.endsAt <= now) return "EXPIRED";
  return "ACTIVE";
}

export type DemoContext = { account: DemoAccount; config: DemoConfig; status: DemoStatus };

type Db = Pick<Prisma.TransactionClient, "demoAccount">;

export const isDemoFinished = (status: DemoStatus) => status === "EXPIRED" || status === "ENDED";

/**
 * Kullanıcı şu an demo kurallarına tabiyse bağlamı döner. Demo değilse, satın almışsa ya da süresi
 * bitip ÜCRETSİZ hesaba dönmüşse null.
 *
 * Süre yeni dolmuşsa dönüş burada yapılır ve o istek yine "bitti" bağlamıyla REDDEDİLİR: çağıran,
 * paketi bu çağrıdan önce okumuş olabilir; eski ücretli hak o istekte kullanılamaz.
 */
export async function loadDemoContext(userId: string, db: Db = prisma): Promise<DemoContext | null> {
  const account = await db.demoAccount.findUnique({ where: { userId } });
  if (!account || account.convertedAt) return null;
  const status = demoStatus(account);
  if (isDemoFinished(status)) {
    if (account.releasedAt) return null;
    // Açık bir veritabanı işlemi içindeyken yazılmaz (kilitlenme); dışarıdaki ilk okuma çevirir.
    if (db === prisma) await releaseFinishedDemo(account);
  }
  return { account, config: readDemoConfig(account.config), status };
}

/** Panelin genel hak/limit işlemleri demo hesaba uygulanmaz: demonun sınırları tek yerden yönetilir. */
export async function assertNotDemoAccount(userId: string): Promise<void> {
  if (await loadDemoContext(userId)) {
    throw new HttpError(400, "Bu bir demo hesabı. Haklarını ve limitlerini Demo hesapları bölümünden ayarlayın.");
  }
}

/** Yasal kayıtlara yazılan "demoda kullanıldı" belirteci. Okunamazsa işlem bozulmaz. */
export async function isDemoUser(userId: string): Promise<boolean> {
  try {
    return (await loadDemoContext(userId)) !== null;
  } catch {
    return false;
  }
}

const DATE_TR = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const DATE_EN = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Istanbul",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** İngilizce: "6 Dec 2026, 14:30 (Istanbul time)". */
export function formatDemoDate(d: Date, lang: "tr" | "en" = "tr"): string {
  if (lang === "en") return `${DATE_EN.format(d).replace(/^(\d+ \w+ \d{4}) /, "$1, ")} (Istanbul time)`;
  return DATE_TR.format(d);
}

/** Demo kullanıcısına gösterilen, duruma göre Türkçe ret mesajı. */
export function demoStatusMessage(status: DemoStatus, account?: Pick<DemoAccount, "startsAt">): string {
  switch (status) {
    case "EXPIRED":
    case "ENDED":
      return "Demo süreniz sona erdi; hesabınız ücretsiz hesaba döndü. Sayfayı yenileyip yeniden deneyin.";
    case "SUSPENDED":
      return "Demo hesabınız geçici olarak durduruldu. Bizimle iletişime geçin.";
    case "SCHEDULED":
      return account?.startsAt
        ? `Demo süreniz ${formatDemoDate(account.startsAt)} tarihinde başlayacak.`
        : "Demo süreniz henüz başlamadı.";
    case "AWAITING_LOGIN":
      return "Demo süreniz başlamadı. Çıkış yapıp yeniden giriş yapın.";
    default:
      return "Bu işlem demo hesabınızda kapalı.";
  }
}
