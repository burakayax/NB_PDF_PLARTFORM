import cron from "node-cron";
import { logError } from "../lib/app-logger.js";
import { logger } from "../lib/file-log.js";
import { env } from "../config/env.js";
import { anonymizeDeletedDemoRecords, purgeExpiredDemoArchives, releaseFinishedDemos } from "../modules/demo/demo.lifecycle.js";
import { trimFinishedDemoRecords } from "../modules/demo/demo.retention.js";
import { sendDueDemoReminders } from "../modules/demo/demo.reminder.js";

function safeRun(name: string, fn: () => Promise<number>, label: string) {
  fn()
    .then((n) => {
      if (n > 0) logger.info("demo", `${label}: ${n}`);
    })
    .catch((err) => {
      logError({
        category: "unhandled",
        message: `[cron/${name}] ${err instanceof Error ? err.message : String(err)}`,
        status: 500,
        method: "CRON",
        path: `/${name}`,
      });
    });
}

export function registerDemoJobs() {
  // Veritabanı düzenlemeleri her ortamda çalışır.
  cron.schedule("20 * * * *", () => safeRun("releaseFinishedDemos", () => releaseFinishedDemos(), "ücretsize dönen demo"));
  cron.schedule("25 * * * *", () => safeRun("trimFinishedDemoRecords", () => trimFinishedDemoRecords(), "biten demo kayıtları listeden düzenlendi"));
  cron.schedule("40 3 * * *", () => safeRun("purgeExpiredDemoArchives", () => purgeExpiredDemoArchives(), "süresi dolan demo arşivi"));
  cron.schedule("50 3 * * *", () => safeRun("anonymizeDeletedDemoRecords", () => anonymizeDeletedDemoRecords(), "anonimleştirilen silinmiş demo kaydı"));
  // E-posta yalnız canlıda: yerel veritabanındaki deneme hesaplarına gerçek e-posta gitmesin.
  if (env.NODE_ENV !== "production") return;
  cron.schedule("*/15 * * * *", () => safeRun("sendDueDemoReminders", () => sendDueDemoReminders(), "demo hatırlatması"));
}
