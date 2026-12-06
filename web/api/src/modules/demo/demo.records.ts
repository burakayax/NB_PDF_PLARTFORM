import { prisma } from "../../lib/prisma.js";

/**
 * DEMO KAYIT ARŞİVİ.
 *
 * Hesap silinince ona bağlı onay, indirme, çıktı özeti ve yapay zekâ istek kayıtları da silinir.
 * Demo hesabında bunlar silinmeden ÖNCE ayrı bir tabloya kopyalanır ve "demoda kullanıldı" diye
 * işaretlenir. Süre, yapay zekâ istek defterinin saklama süresiyle aynıdır (365 gün).
 */
export const DEMO_ARCHIVE_RETENTION_DAYS = 365;

/** Demodan çıkmış (satın almış ya da ücretsize dönmüş) kullanıcıda yalnız demo döneminde oluşan kayıtlar kopyalanır. */
export async function archiveDemoRecordsBeforeDelete(userId: string): Promise<boolean> {
  const account = await prisma.demoAccount.findUnique({ where: { userId } });
  if (!account) return false;
  const where = account.convertedAt || account.releasedAt ? { userId, isDemo: true } : { userId };
  const [legalAcceptances, downloadLogs, outputRecords, aiRequestLogs, contractReviewLogs] = await Promise.all([
    prisma.legalAcceptanceLog.findMany({ where }),
    prisma.downloadLog.findMany({ where }),
    prisma.outputRecord.findMany({ where }),
    prisma.aiRequestLog.findMany({ where }),
    prisma.contractReviewLog.findMany({ where }),
  ]);
  const payload = { legalAcceptances, downloadLogs, outputRecords, aiRequestLogs, contractReviewLogs };
  if (Object.values(payload).every((rows) => rows.length === 0)) return false;

  await prisma.demoRecordArchive.create({
    data: {
      demoAccountId: account.id,
      originalUserId: userId,
      emailSnapshot: account.emailSnapshot,
      retainUntil: new Date(Date.now() + DEMO_ARCHIVE_RETENTION_DAYS * 86_400_000),
      payload: JSON.parse(JSON.stringify(payload)),
    },
  });
  return true;
}
