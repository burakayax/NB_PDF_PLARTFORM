import type { Plan } from "@prisma/client";
import { env } from "../../config/env.js";
import { AI_TOOL_CATALOG, isAiToolOpen } from "../ai/ai-tool-switch.js";
import { isAiConfigured, isAiEnabledByFlag } from "../ai/ai.service.js";
import { arePaymentsEnabled } from "../payment/payments-gate.middleware.js";
import { featureCatalog, type FeatureKey } from "../subscription/subscription.config.js";
import { prisma } from "../../lib/prisma.js";
import { EDITOR_TOOL_ID, PAID_DEMO_PLANS, readDemoConfig } from "./demo.config.js";
import { DEMO_CONSENT_REQUIRED_MESSAGE } from "./demo.consent.js";
import { COUNTER, readCounters } from "./demo.counters.js";
import {
  DEMO_PASSWORD_CHANGE_MESSAGE,
  DEMO_TOOL_CLOSED_MESSAGE,
  isClosedForEveryone,
  isDemoToolOpen,
} from "./demo.guard.js";
import { demoContactAddress } from "./demo.email.js";
import { demoPurchasablePlans } from "./demo.payments.js";
import { demoStatus, demoStatusMessage, isDemoFinished, loadDemoContext, type DemoContext } from "./demo.state.js";

/** Hediye hakkı şu an gerçekten kullanılabilir mi? Kapalıyken ekranda vaat edilmez. */
async function isGiftUsableNow(): Promise<boolean> {
  if (!isAiConfigured() || !(await isAiEnabledByFlag())) return false;
  // Sözleşme Denetçisi tek hediye hakla çalışmaz; sayılmaz.
  for (const tool of AI_TOOL_CATALOG) {
    if (tool.id !== "sozlesme-denetci" && (await isAiToolOpen(tool.id, "USER"))) return true;
  }
  return false;
}

/**
 * Demo kullanıcısının arayüzüne giden bilgi. Yönetici notu, şirket vb. GÖNDERİLMEZ.
 * Ekranda gösterilecek bir şey kalmadıysa (demo değil; satın almış ya da ücretsize dönüp bilgiyi
 * okumuş ve onayları tamam) null.
 */
export async function getDemoView(userId: string) {
  // Süre yeni dolduysa bu okuma hesabı ücretsize çevirir; ardından güncel kayıt okunur.
  await loadDemoContext(userId);
  const account = await prisma.demoAccount.findUnique({ where: { userId } });
  if (!account) return null;
  const status = demoStatus(account);
  const consentRequired = !account.consentAcceptedAt;
  const noticePending = !!account.releasedAt && !account.noticeSeenAt;
  if (!consentRequired) {
    if (status === "CONVERTED") return null;
    if (account.releasedAt && !noticePending) return null;
  }
  const config = readDemoConfig(account.config);
  const finished = isDemoFinished(status);
  const counters = await readCounters(account.id);
  // Biten demo artık sıradan ücretsiz hesaptır: satın alma site kuralına göre.
  const plans = finished ? [...PAID_DEMO_PLANS] : demoPurchasablePlans({ account, config, status });
  const sitewide = await arePaymentsEnabled();
  return {
    status,
    consentRequired,
    noticePending,
    /** Bitiş ekranında söz edilecek hediye yapay zekâ hakkı; 0 ise hiç anılmaz. */
    giftCredits: finished && account.trialGrantedAt && (await isGiftUsableNow()) ? env.AI_TRIAL_CREDITS : 0,
    plan: account.plan as Plan,
    startsAt: account.startsAt,
    // Yönetici erken bitirdiyse gösterilen bitiş, planlanan değil gerçek bitiştir.
    endsAt: account.endedAt ?? account.endsAt,
    message: status === "ACTIVE" ? null : demoStatusMessage(status, account),
    mustChangePassword: !finished && status !== "CONVERTED" && account.mustChangePassword,
    tools: { open: config.tools.open, lockedDisplay: config.tools.lockedDisplay, lockedMessage: config.tools.lockedMessage },
    ai: {
      enabled: config.ai.enabled,
      tools: config.ai.tools,
      contractQuick: config.ai.contractQuick,
      contractDeep: config.ai.contractDeep,
    },
    usage: {
      opsUsed: counters[COUNTER.ops] ?? 0,
      opsTotal: config.ops.total,
      opsDaily: config.ops.daily,
      aiUsed: counters[COUNTER.ai] ?? 0,
      aiTotal: config.ai.enabled ? config.ai.totalCredits : 0,
      deepUsed: counters[COUNTER.deep] ?? 0,
      deepTotal: config.ai.enabled && config.ai.contractDeep ? config.ai.deepCredits : 0,
    },
    payments: { open: sitewide && plans.length > 0, plans: sitewide ? plans : [] },
    security: config.security,
    contactEmail: demoContactAddress(),
  };
}

/** Demo etkinse açık olan sunucu araçları (herkese kapalı olanlar çıkarılır). */
export async function demoAllowedFeatures(ctx: DemoContext): Promise<FeatureKey[]> {
  if (ctx.status !== "ACTIVE") return [];
  const out: FeatureKey[] = [];
  for (const key of featureCatalog) {
    if (ctx.config.tools.open.includes(key) && !(await isClosedForEveryone(key))) out.push(key);
  }
  return out;
}

/** PDF sunucusu için: PDF Düzenle bu demoda kullanılabilir mi? Demo değilse null. */
export async function demoEditorAccess(
  userId: string,
): Promise<{ allowed: boolean; translateAllowed: boolean; message: string | null } | null> {
  const ctx = await loadDemoContext(userId);
  if (!ctx) return null;
  const closed = (message: string) => ({ allowed: false, translateAllowed: false, message });
  if (ctx.status !== "ACTIVE") return closed(demoStatusMessage(ctx.status, ctx.account));
  if (!ctx.account.consentAcceptedAt) return closed(DEMO_CONSENT_REQUIRED_MESSAGE);
  if (ctx.account.mustChangePassword) return closed(DEMO_PASSWORD_CHANGE_MESSAGE);
  const allowed = await isDemoToolOpen(ctx.config, EDITOR_TOOL_ID);
  return {
    allowed,
    // PDF Çeviri sonucu da aynı sunucu ucunu kullanır.
    translateAllowed: ctx.config.ai.enabled && ctx.config.ai.tools.includes("pdf-ceviri"),
    message: allowed ? null : DEMO_TOOL_CLOSED_MESSAGE,
  };
}
