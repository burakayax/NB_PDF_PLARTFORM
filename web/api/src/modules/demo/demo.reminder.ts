import type { DemoAccount } from "@prisma/client";
import { logger } from "../../lib/file-log.js";
import { sendMail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";
import { arePaymentsEnabled } from "../payment/payments-gate.middleware.js";
import { readDemoConfig } from "./demo.config.js";
import { renderDemoReminderEmail } from "./demo.email.js";

const HOUR_MS = 3_600_000;

/**
 * Hatırlatmanın gideceği an. Kısa demolarda (ayardaki süre demonun yarısından uzunsa) demonun
 * ortasında gider; hatırlatma, davet e-postasının hemen peşinden gelmez.
 */
export function demoReminderDueAt(startsAt: Date, endsAt: Date, hoursBefore: number): Date {
  const lead = Math.min(hoursBefore * HOUR_MS, (endsAt.getTime() - startsAt.getTime()) / 2);
  return new Date(endsAt.getTime() - lead);
}

/** Her bitiş tarihi için EN ÇOK bir hatırlatma gider; süre uzatılırsa yeni tarih için yeniden gider. */
export async function sendDueDemoReminders(now: Date = new Date()): Promise<number> {
  const rows = await prisma.demoAccount.findMany({
    where: {
      convertedAt: null,
      endedAt: null,
      suspendedAt: null,
      purgedAt: null,
      userId: { not: null },
      startsAt: { lte: now },
      endsAt: { gt: now },
    },
  });
  let sent = 0;
  for (const row of rows) if (await sendOne(row, now)) sent++;
  return sent;
}

async function sendOne(row: DemoAccount, now: Date): Promise<boolean> {
  const config = readDemoConfig(row.config);
  const { startsAt, endsAt } = row;
  if (!config.reminder.enabled || !startsAt || !endsAt) return false;
  if (row.reminderSentFor?.getTime() === endsAt.getTime()) return false;
  if (now < demoReminderDueAt(startsAt, endsAt, config.reminder.hoursBefore)) return false;
  // Önce sahiplenilir: aynı anda çalışan iki görev iki e-posta göndermesin.
  const claim = await prisma.demoAccount.updateMany({
    where: { id: row.id, OR: [{ reminderSentFor: null }, { reminderSentFor: { not: endsAt } }] },
    data: { reminderSentFor: endsAt },
  });
  if (claim.count === 0) return false;
  try {
    const owner = row.userId ? await prisma.user.findUnique({ where: { id: row.userId }, select: { preferredLanguage: true } }) : null;
    const mail = renderDemoReminderEmail({
      lang: owner?.preferredLanguage === "en" ? "en" : "tr",
      fullName: row.nameSnapshot ?? "",
      endsAt,
      paymentsOpen: config.payments.enabled && (await arePaymentsEnabled()),
    });
    await sendMail({ to: row.emailSnapshot, ...mail });
    await prisma.demoAccount.update({ where: { id: row.id }, data: { reminderSentAt: now } });
    return true;
  } catch (e) {
    // Gönderilemediyse sahiplik geri bırakılır: sonraki turda yeniden denenir.
    await prisma.demoAccount.update({ where: { id: row.id }, data: { reminderSentFor: row.reminderSentFor } });
    logger.error("demo", `demo hatırlatması gönderilemedi (${row.id}): ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}
