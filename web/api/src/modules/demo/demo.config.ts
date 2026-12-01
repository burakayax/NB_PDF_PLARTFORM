import type { Plan } from "@prisma/client";
import { z } from "zod";
import { PLAN_LIMITS, MAX_SERVER_BATCH } from "../../lib/plan-catalogue.js";
import { AI_TOOL_CATALOG, type AiToolId } from "../ai/ai-tool-switch.js";
import { planDefinitions, isFeatureKey } from "../subscription/subscription.config.js";

/**
 * Bir demo hesabının AYARLARI. Veritabanında `DemoAccount.config` (Json) içinde durur.
 * Sunucu her istekte bu ayarlardan karar verir: panelde yapılan değişiklik anında geçerlidir.
 */

export const DEMO_PLANS = ["FREE", "STARTER", "PLUS", "PRO", "BUSINESS"] as const;
export const PAID_DEMO_PLANS = ["STARTER", "PLUS", "PRO", "BUSINESS"] as const;

/** PDF Düzenle sunucu anahtarlarından biri değildir; demo için ayrıca denetlenir. */
export const EDITOR_TOOL_ID = "pdf-duzenle";

/** Araç, sunucu tarafında kapatılabilir mi? (Diğerleri tarayıcıda çalışır; kilit yalnız ekrandadır.) */
export function isServerGatedTool(toolId: string): boolean {
  return isFeatureKey(toolId) || toolId === EDITOR_TOOL_ID;
}

const aiToolIds = AI_TOOL_CATALOG.map((t) => t.id) as [AiToolId, ...AiToolId[]];
const toolId = z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/);
const limit = (max: number) => z.number().int().min(1).max(max).nullable();

export const demoConfigSchema = z.object({
  tools: z.object({
    /** Açık araçlar (sitedeki araç kimlikleri). Herkese kapalı olan araç burada olsa da açılmaz. */
    open: z.array(toolId).max(200),
    /** Kapalı araç: menüde gizlensin mi, kilitli mi görünsün? */
    lockedDisplay: z.enum(["locked", "hidden"]),
    lockedMessage: z.string().trim().max(200),
    /** Araç başına TOPLAM işlem sınırı (yalnız sunucuda işlenen araçlar). */
    perToolLimits: z.record(toolId, z.number().int().min(1).max(100000)),
  }),
  ops: z.object({
    /** Günlük işlem sınırı; null = sınırsız. */
    daily: limit(100000),
    /** Demo boyunca TOPLAM işlem sınırı; null = sınırsız. */
    total: limit(1000000),
  }),
  fileSizeLimitMB: z.number().int().min(1).max(2000),
  /** Tek seferde en çok dosya; 0 = toplu işlem kapalı. */
  batchLimit: z.number().int().min(0).max(MAX_SERVER_BATCH),
  ai: z.object({
    enabled: z.boolean(),
    tools: z.array(z.enum(aiToolIds)).max(aiToolIds.length),
    /** Demo boyunca TOPLAM yapay zekâ hakkı (ay başında yenilenmez). */
    totalCredits: z.number().int().min(0).max(100000),
    perToolLimits: z.record(z.string(), z.number().int().min(1).max(100000)),
    contractQuick: z.boolean(),
    contractDeep: z.boolean(),
    /** Sözleşme detaylı denetimi için ayrı hak (kredi). */
    deepCredits: z.number().int().min(0).max(100000),
  }),
  payments: z.object({
    /** false → yükselt düğmesi görünür ama "bizimle iletişime geçin"e götürür. */
    enabled: z.boolean(),
    /** Boş liste = tüm ücretli paketler satın alınabilir. */
    plans: z.array(z.enum(PAID_DEMO_PLANS)).max(PAID_DEMO_PLANS.length),
  }),
  /** Bitişe yakın hatırlatma e-postası. */
  reminder: z
    .object({ enabled: z.boolean(), hoursBefore: z.number().int().min(1).max(720) })
    .default({ enabled: true, hoursBefore: 48 }),
  security: z.object({
    maxSessions: z.number().int().min(1).max(10),
    canChangePassword: z.boolean(),
    canDeleteAccount: z.boolean(),
    canSignatureRequest: z.boolean(),
    canApiKeys: z.boolean(),
  }),
});

export type DemoConfig = z.infer<typeof demoConfigSchema>;

export function defaultDemoConfig(plan: Plan): DemoConfig {
  const limits = PLAN_LIMITS[plan];
  return {
    tools: {
      // PDF Düzenle paket listesinde değil, ayrı sayaçla her pakete açık → demoda da açık başlar.
      open: [...planDefinitions[plan].allowedFeatures, EDITOR_TOOL_ID],
      lockedDisplay: "locked",
      lockedMessage: "",
      perToolLimits: {},
    },
    ops: { daily: null, total: 100 },
    fileSizeLimitMB: Math.min(2000, limits.fileSizeLimitMB),
    batchLimit: Math.min(MAX_SERVER_BATCH, limits.batchLimit),
    ai: {
      enabled: true,
      tools: AI_TOOL_CATALOG.filter((t) => t.defaultOpen).map((t) => t.id),
      totalCredits: 10,
      perToolLimits: {},
      contractQuick: false,
      contractDeep: false,
      deepCredits: 0,
    },
    payments: { enabled: true, plans: [] },
    reminder: { enabled: true, hoursBefore: 48 },
    security: {
      maxSessions: 2,
      canChangePassword: true,
      canDeleteAccount: false,
      canSignatureRequest: false,
      canApiKeys: false,
    },
  };
}

/** Veritabanından okunan ayar. Bozuk/eksikse HER ŞEY KAPALI güvenli ayar döner (hak sızmaz). */
export function readDemoConfig(raw: unknown): DemoConfig {
  const parsed = demoConfigSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const safe = defaultDemoConfig("FREE");
  return {
    ...safe,
    tools: { ...safe.tools, open: [] },
    ops: { daily: 1, total: 1 },
    ai: { ...safe.ai, enabled: false, tools: [], totalCredits: 0 },
    payments: { enabled: false, plans: [] },
    reminder: { enabled: false, hoursBefore: 48 },
  };
}
