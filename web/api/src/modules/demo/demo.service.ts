import { randomInt } from "node:crypto";
import type { DemoAccount, Plan, Prisma } from "@prisma/client";
import { z } from "zod";
import { normalizeEmailForStorage } from "../../lib/email-identity-normalize.js";
import { logger } from "../../lib/file-log.js";
import { HttpError } from "../../lib/http-error.js";
import { sendMail } from "../../lib/mailer.js";
import { hashPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { resolveRoleFromEmail } from "../../lib/role-policy.js";
import type { AdminActor } from "../admin/admin-audit.service.js";
import { logAdminAudit } from "../admin/admin-audit.service.js";
import { deleteUserForAdmin, updateUserForAdmin } from "../admin/admin.service.js";
import { AI_TOOL_CATALOG, isAiToolOpen } from "../ai/ai-tool-switch.js";
import { isAiConfigured, isAiEnabledByFlag } from "../ai/ai.service.js";
import { readUploadedUntil } from "../email/iys-export.service.js";
import { strongNewPasswordField } from "../auth/auth.schema.js";
import { createOrganizationForUser } from "../organization/organization.service.js";
import { arePaymentsEnabled } from "../payment/payments-gate.middleware.js";
import { featureCatalog } from "../subscription/subscription.config.js";
import { getPlanDefinitionsResolved } from "../subscription/plan-runtime.js";
import { DEMO_PLANS, defaultDemoConfig, demoConfigSchema, readDemoConfig, EDITOR_TOOL_ID, type DemoConfig } from "./demo.config.js";
import { COUNTER, readCounters } from "./demo.counters.js";
import { renderDemoEmail, renderDemoInviteText, type DemoEmailInput } from "./demo.email.js";
import { isClosedForEveryone } from "./demo.guard.js";
import { convertDemoOnPurchase } from "./demo.lifecycle.js";
import { releaseFinishedDemo, syncDemoPlan } from "./demo.release.js";
import { canHideRecord, getFinishedKeep, trimFinishedDemoRecords } from "./demo.retention.js";
import { demoStatus, isDemoFinished, type DemoStatus } from "./demo.state.js";

const HOUR_MS = 3_600_000;
const MAX_DURATION_HOURS = 24 * 365;

const planField = z.enum(DEMO_PLANS);
const text = (max: number) => z.string().trim().max(max);
const dateField = z.coerce.date();

const baseFields = {
  email: z.string().trim().email("Geçerli bir e-posta adresi yazın.").max(200),
  firstName: text(60).min(1, "Ad gerekli."),
  lastName: text(60).default(""),
  plan: planField,
  startMode: z.enum(["NOW", "FIRST_LOGIN", "SCHEDULED"]),
  startsAt: dateField.nullish(),
  /** Süre ya saat olarak ya da kesin bitiş anı olarak verilir. */
  durationHours: z.number().int().min(1).max(MAX_DURATION_HOURS).nullish(),
  endsAt: dateField.nullish(),
  firstLoginDeadline: dateField.nullish(),
  forcePasswordChange: z.boolean().default(false),
  /** Boşsa güçlü bir şifre üretilir. */
  password: z.string().max(128).nullish(),
  /** E-posta ve kullanıcı dili. Varsayılan Türkçe. */
  emailLanguage: z.enum(["tr", "en"]).default("tr"),
};

export const createDemoSchema = z.object({
  ...baseFields,
  company: text(120).default(""),
  note: text(1000).default(""),
  config: demoConfigSchema,
  sendEmail: z.boolean().default(true),
});
export type CreateDemoInput = z.infer<typeof createDemoSchema>;

export const previewDemoSchema = z.object({ ...baseFields, firstName: text(60).default(""), email: text(200).default(""), config: demoConfigSchema });
export type PreviewDemoInput = z.infer<typeof previewDemoSchema>;

export const updateDemoSchema = z.object({
  firstName: text(60).min(1).optional(),
  lastName: text(60).optional(),
  company: text(120).optional(),
  note: text(1000).optional(),
  plan: planField.optional(),
  config: demoConfigSchema.optional(),
});

export const demoActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("extend"), hours: z.number().int().min(1).max(MAX_DURATION_HOURS) }),
  z.object({ action: z.literal("set-end"), endsAt: dateField }),
  z.object({ action: z.literal("suspend") }),
  z.object({ action: z.literal("resume") }),
  z.object({ action: z.literal("end") }),
]);
export type DemoAction = z.infer<typeof demoActionSchema>;

export const resetPasswordSchema = z.object({
  password: z.string().max(128).nullish(),
  forcePasswordChange: z.boolean().default(false),
  sendEmail: z.boolean().default(true),
});

/** Karışan karakterler (0/O, 1/l/I) kullanılmaz: şifre telefonda okunabilsin. */
export function generateDemoPassword(): string {
  const sets = ["abcdefghjkmnpqrstuvwxyz", "ABCDEFGHJKMNPQRSTUVWXYZ", "23456789", "!#%+=?@"];
  const pick = (s: string) => s[randomInt(s.length)]!;
  const chars = sets.map(pick);
  const all = sets.slice(0, 3).join("");
  while (chars.length < 14) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}

function resolvePassword(raw: string | null | undefined): string {
  if (!raw) return generateDemoPassword();
  const parsed = strongNewPasswordField.safeParse(raw);
  if (!parsed.success) {
    throw new HttpError(400, "Şifre en az 10 karakter olmalı; büyük harf, küçük harf, rakam ve işaret içermeli.");
  }
  return parsed.data;
}

export type DemoSchedule = {
  startsAt: Date | null;
  endsAt: Date | null;
  durationHours: number | null;
  firstLoginDeadline: Date | null;
};

export function resolveSchedule(
  i: Pick<CreateDemoInput, "startMode" | "startsAt" | "endsAt" | "durationHours" | "firstLoginDeadline">,
  now: Date = new Date(),
): DemoSchedule {
  if (i.startMode === "FIRST_LOGIN") {
    if (!i.durationHours) throw new HttpError(400, "İlk girişte başlayan demo için süre gerekli.");
    if (i.firstLoginDeadline && i.firstLoginDeadline <= now) {
      throw new HttpError(400, "Son ilk giriş tarihi gelecekte olmalı.");
    }
    return { startsAt: null, endsAt: null, durationHours: i.durationHours, firstLoginDeadline: i.firstLoginDeadline ?? null };
  }
  let startsAt = now;
  if (i.startMode === "SCHEDULED") {
    if (!i.startsAt || i.startsAt <= now) throw new HttpError(400, "Başlangıç tarihi gelecekte olmalı.");
    startsAt = i.startsAt;
  }
  const endsAt = i.endsAt ?? (i.durationHours ? new Date(startsAt.getTime() + i.durationHours * HOUR_MS) : null);
  if (!endsAt) throw new HttpError(400, "Demo süresi ya da bitiş tarihi gerekli.");
  if (endsAt <= startsAt || endsAt <= now) throw new HttpError(400, "Bitiş tarihi başlangıçtan sonra olmalı.");
  if (endsAt.getTime() - startsAt.getTime() > MAX_DURATION_HOURS * HOUR_MS) {
    throw new HttpError(400, "Demo en fazla 1 yıl olabilir.");
  }
  return { startsAt, endsAt, durationHours: i.durationHours ?? null, firstLoginDeadline: null };
}

async function emailInputFor(args: {
  fullName: string;
  email: string;
  password: string;
  plan: Plan;
  startMode: string;
  schedule: DemoSchedule;
  forcePasswordChange: boolean;
  config: DemoConfig;
  lang?: "tr" | "en";
}): Promise<DemoEmailInput> {
  return {
    lang: args.lang ?? "tr",
    fullName: args.fullName,
    email: args.email,
    password: args.password,
    plan: args.plan,
    startMode: args.startMode as DemoEmailInput["startMode"],
    ...args.schedule,
    forcePasswordChange: args.forcePasswordChange,
    paymentsOpen: args.config.payments.enabled && (await arePaymentsEnabled()),
  };
}

export async function previewDemoEmail(input: PreviewDemoInput) {
  let schedule: DemoSchedule;
  try {
    schedule = resolveSchedule(input);
  } catch {
    schedule = { startsAt: null, endsAt: null, durationHours: input.durationHours ?? null, firstLoginDeadline: null };
  }
  return renderDemoEmail(
    await emailInputFor({
      fullName: `${input.firstName} ${input.lastName}`.trim() || "[Ad Soyad]",
      email: input.email || "[e-posta adresi]",
      password: input.password || "[oluşturulunca üretilir]",
      plan: input.plan,
      startMode: input.startMode,
      schedule,
      forcePasswordChange: input.forcePasswordChange,
      config: input.config,
      lang: input.emailLanguage,
    }),
  );
}

/** E-posta gönderir ve sonucu hesaba yazar. "SENT" sunucunun kabul ettiği anlamına gelir; teslim garantisi değildir. */
async function deliver(demoId: string, to: string, input: DemoEmailInput): Promise<{ status: "SENT" | "FAILED"; error: string | null }> {
  const mail = renderDemoEmail(input);
  try {
    await sendMail({ to, ...mail });
    await prisma.demoAccount.update({ where: { id: demoId }, data: { emailStatus: "SENT", emailSentAt: new Date(), emailError: null } });
    return { status: "SENT", error: null };
  } catch (e) {
    const error = (e instanceof Error ? e.message : String(e)).slice(0, 300);
    await prisma.demoAccount.update({ where: { id: demoId }, data: { emailStatus: "FAILED", emailError: error } });
    logger.error("demo", `demo e-postası gönderilemedi (${demoId}): ${error}`);
    return { status: "FAILED", error };
  }
}

export async function createDemo(input: CreateDemoInput, actor: AdminActor) {
  let email: string;
  try {
    email = normalizeEmailForStorage(input.email);
  } catch {
    throw new HttpError(400, "Geçerli bir e-posta adresi yazın.");
  }
  if (resolveRoleFromEmail(email) === "ADMIN") throw new HttpError(400, "Yönetici adresine demo açılamaz.");
  if (await prisma.blockedEmail.findUnique({ where: { email } })) throw new HttpError(403, "Bu e-posta adresi engelli.");
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new HttpError(409, "Bu e-posta ile zaten bir hesap var. Demo yalnız yeni adrese açılır.");
  }
  const schedule = resolveSchedule(input);
  const password = resolvePassword(input.password);
  const fullName = `${input.firstName} ${input.lastName}`.trim();

  const user = await prisma.user
    .create({
    data: {
      email,
      firstName: input.firstName,
      lastName: input.lastName || null,
      name: fullName,
      passwordHash: await hashPassword(password),
      authProvider: "local",
      role: "USER",
      // Demo kullanıcısı e-posta onayına takılmaz.
      isVerified: true,
      verifiedAt: new Date(),
      plan: input.plan,
      preferredLanguage: input.emailLanguage,
      marketingConsent: false,
    },
  })
    .catch((e: unknown) => {
      // İki yönetici aynı anda aynı adrese demo açarsa ikincisi anlaşılır bir cevap alır.
      if (typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002") {
        throw new HttpError(409, "Bu e-posta ile zaten bir hesap var. Demo yalnız yeni adrese açılır.");
      }
      throw e;
    });
  let account: DemoAccount;
  try {
    await createOrganizationForUser(user.id, fullName || email, input.plan);
    account = await prisma.demoAccount.create({
      data: {
        userId: user.id,
        emailSnapshot: email,
        nameSnapshot: fullName,
        company: input.company || null,
        note: input.note || null,
        plan: input.plan,
        config: input.config,
        startMode: input.startMode,
        ...schedule,
        mustChangePassword: input.forcePasswordChange,
        createdByEmail: actor.email,
      },
    });
    await syncDemoPlan(account);
  } catch (e) {
    await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
    throw e;
  }
  await logAdminAudit(actor, "user.update", user.id, `Demo hesabı oluşturuldu: ${email}`, { plan: input.plan, startMode: input.startMode });

  const mailInput = await emailInputFor({
    fullName,
    email,
    password,
    plan: input.plan,
    startMode: input.startMode,
    schedule,
    forcePasswordChange: input.forcePasswordChange,
    config: input.config,
    lang: input.emailLanguage,
  });
  const delivery = input.sendEmail ? await deliver(account.id, email, mailInput) : { status: "NOT_SENT" as const, error: null };
  // Şifre YALNIZ bu yanıtta döner; sunucuda düz metin saklanmaz.
  return { id: account.id, email, password, inviteText: renderDemoInviteText(mailInput), email_status: delivery.status, email_error: delivery.error };
}

export type DemoListStatus = DemoStatus | "DELETED";
const ENDING_SOON_MS = 48 * HOUR_MS;

function listStatus(a: DemoAccount, now: Date): DemoListStatus {
  if (a.purgedAt || (!a.userId && !a.convertedAt)) return "DELETED";
  return demoStatus(a, now);
}

/** Ticari ileti izni ve İYS durumu. "pending": son kayıt henüz İYS'ye yüklenmedi. */
export type DemoMarketing = { permission: "granted" | "revoked" | "none"; iys: "pending" | "uploaded" | null };
const NO_MARKETING: DemoMarketing = { permission: "none", iys: null };

/** İzin defteri e-posta adresine göre okunur: İYS dosyası da bu defterden üretilir. */
async function marketingByEmail(emails: string[]): Promise<Map<string, DemoMarketing>> {
  const out = new Map<string, DemoMarketing>();
  if (emails.length === 0) return out;
  const [logs, uploadedUntil] = await Promise.all([
    prisma.marketingConsentLog.findMany({
      where: { email: { in: emails } },
      orderBy: { createdAt: "asc" },
      select: { email: true, granted: true, createdAt: true },
    }),
    readUploadedUntil(),
  ]);
  for (const log of logs) {
    out.set(log.email, {
      permission: log.granted ? "granted" : "revoked",
      iys: !uploadedUntil || log.createdAt > uploadedUntil ? "pending" : "uploaded",
    });
  }
  return out;
}

function summarize(a: DemoAccount, counters: Record<string, number>, marketing: DemoMarketing, now: Date) {
  const config = readDemoConfig(a.config);
  const status = listStatus(a, now);
  return {
    id: a.id,
    userId: a.userId,
    email: a.emailSnapshot,
    name: a.nameSnapshot,
    company: a.company,
    plan: a.plan,
    status,
    endingSoon: status === "ACTIVE" && !!a.endsAt && a.endsAt.getTime() - now.getTime() <= ENDING_SOON_MS,
    startMode: a.startMode,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    durationHours: a.durationHours,
    firstLoginDeadline: a.firstLoginDeadline,
    lastLoginAt: a.lastLoginAt,
    convertedAt: a.convertedAt,
    convertedPlan: a.convertedPlan,
    emailStatus: a.emailStatus,
    emailSentAt: a.emailSentAt,
    emailError: a.emailError,
    /** Süre bitti ve hesap ücretsiz hesaba döndü. */
    releasedAt: a.releasedAt,
    consentAcceptedAt: a.consentAcceptedAt,
    reminderSentAt: a.reminderSentAt,
    trialGrantedAt: a.trialGrantedAt,
    marketing,
    createdAt: a.createdAt,
    usage: {
      ops: counters[COUNTER.ops] ?? 0,
      opsTotal: config.ops.total,
      ai: counters[COUNTER.ai] ?? 0,
      aiTotal: config.ai.enabled ? config.ai.totalCredits : 0,
      blocked: Object.entries(counters).reduce((n, [k, v]) => (k.startsWith("blocked:") ? n + v : n), 0),
    },
  };
}

export async function listDemos(now: Date = new Date(), opts: { hidden?: boolean } = {}) {
  // Yeni biten kayıt en eskisinin yerini alsın: liste açılırken de uygulanır (hata listeyi bozmaz).
  await trimFinishedDemoRecords(now).catch((e: unknown) =>
    logger.error("demo", `biten demo kayıtları düzenlenemedi: ${e instanceof Error ? e.message : String(e)}`),
  );
  const rows = await prisma.demoAccount.findMany({
    where: opts.hidden ? { listHiddenAt: { not: null } } : { listHiddenAt: null },
    orderBy: { createdAt: "desc" },
    include: { counters: true },
  });
  const marketing = await marketingByEmail(rows.map((r) => r.emailSnapshot));
  return rows.map(({ counters, ...a }) =>
    summarize(a, Object.fromEntries(counters.map((c) => [c.key, c.count])), marketing.get(a.emailSnapshot) ?? NO_MARKETING, now),
  );
}

/** Form için sabit bilgiler: araç/yapay zekâ listesi, paket varsayılanları, herkese kapalı araçlar. */
export async function demoMeta() {
  const defs = await getPlanDefinitionsResolved();
  const closed: string[] = [];
  for (const key of featureCatalog) if (await isClosedForEveryone(key)) closed.push(key);
  const defaults = Object.fromEntries(
    DEMO_PLANS.map((plan) => {
      const config = defaultDemoConfig(plan);
      config.tools.open = [...defs[plan].allowedFeatures, EDITOR_TOOL_ID];
      return [plan, config];
    }),
  );
  return {
    plans: DEMO_PLANS,
    serverTools: [...featureCatalog, EDITOR_TOOL_ID],
    closedForEveryone: closed,
    aiTools: await Promise.all(
      AI_TOOL_CATALOG.map(async (t) => ({ id: t.id, label: t.label, closedSitewide: !(await isAiToolOpen(t.id, "USER")) })),
    ),
    aiDisabledSitewide: !(await isAiEnabledByFlag()),
    aiConfigured: isAiConfigured(),
    defaults,
    paymentsEnabledSitewide: await arePaymentsEnabled(),
    finishedKeep: await getFinishedKeep(),
  };
}

async function mustFind(id: string): Promise<DemoAccount> {
  const a = await prisma.demoAccount.findUnique({ where: { id } });
  if (!a) throw new HttpError(404, "Demo hesabı bulunamadı.");
  return a;
}

/** Değiştirilebilir demo: silinmemiş ve satın alma ile bitmemiş. */
async function mustBeEditable(id: string): Promise<DemoAccount & { userId: string }> {
  const a = await mustFind(id);
  if (a.convertedAt) throw new HttpError(409, "Bu hesap artık gerçek müşteri; demo ayarları değiştirilemez.");
  if (a.purgedAt || !a.userId) throw new HttpError(409, "Bu demo hesabı silinmiş.");
  return a as DemoAccount & { userId: string };
}

export async function getDemoDetail(id: string, now: Date = new Date()) {
  const a = await mustFind(id);
  const counters = await readCounters(a.id);
  const userId = a.userId;
  const [user, operations, aiRequests, sessions, payments] = userId
    ? await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { firstName: true, lastName: true } }),
        prisma.operationLog.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20, select: { toolType: true, createdAt: true } }),
        prisma.aiRequestLog.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 20,
          select: { op: true, units: true, status: true, createdAt: true, inputTokens: true, outputTokens: true },
        }),
        prisma.refreshToken.count({ where: { userId, revokedAt: null, expiresAt: { gt: now } } }),
        prisma.paymentCheckout.findMany({
          where: { userId, status: { in: ["completed", "refunded"] } },
          select: { plan: true, priceTry: true, status: true, completedAt: true },
        }),
      ])
    : [null, [], [], 0, []];
  const byPrefix = (prefix: string) =>
    Object.entries(counters)
      .filter(([k, v]) => k.startsWith(prefix) && v > 0)
      .map(([k, v]) => ({ tool: k.slice(prefix.length), count: v }))
      .sort((x, y) => y.count - x.count);
  return {
    ...summarize(a, counters, (await marketingByEmail([a.emailSnapshot])).get(a.emailSnapshot) ?? NO_MARKETING, now),
    cookieChoice: a.cookieChoice,
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    note: a.note,
    config: readDemoConfig(a.config),
    mustChangePassword: a.mustChangePassword,
    firstLoginAt: a.firstLoginAt,
    suspendedAt: a.suspendedAt,
    endedAt: a.endedAt,
    createdByEmail: a.createdByEmail,
    deepUsed: counters[COUNTER.deep] ?? 0,
    toolUsage: byPrefix("tool:"),
    aiToolUsage: byPrefix("ai:"),
    blockedAttempts: byPrefix("blocked:"),
    operations,
    aiRequests,
    openSessions: sessions,
    payments,
  };
}

export async function updateDemo(id: string, input: z.infer<typeof updateDemoSchema>, actor: AdminActor) {
  const a = await mustBeEditable(id);
  const firstName = input.firstName;
  const lastName = input.lastName;
  let fullName: string | undefined;
  if (firstName !== undefined || lastName !== undefined) {
    const user = await prisma.user.findUnique({ where: { id: a.userId }, select: { firstName: true, lastName: true } });
    const f = firstName ?? user?.firstName ?? "";
    const l = lastName ?? user?.lastName ?? "";
    fullName = `${f} ${l}`.trim();
    await prisma.user.update({ where: { id: a.userId }, data: { firstName: f, lastName: l || null, name: fullName } });
  }
  const updated = await prisma.demoAccount.update({
    where: { id },
    data: {
      ...(fullName !== undefined ? { nameSnapshot: fullName } : {}),
      ...(input.company !== undefined ? { company: input.company || null } : {}),
      ...(input.note !== undefined ? { note: input.note || null } : {}),
      ...(input.plan !== undefined ? { plan: input.plan } : {}),
      ...(input.config !== undefined ? { config: input.config } : {}),
    },
  });
  // Ücretsize dönmüş hesapta paket yazılmaz; seçim demo yeniden açılırsa uygulanır.
  if (input.plan !== undefined && !updated.releasedAt) await syncDemoPlan(updated);
  await logAdminAudit(actor, "user.update", a.userId, `Demo güncellendi: ${a.emailSnapshot}`, { fields: Object.keys(input) });
  return getDemoDetail(id);
}

export async function applyDemoAction(id: string, input: DemoAction, actor: AdminActor, now: Date = new Date()) {
  const a = await mustBeEditable(id);
  const status = demoStatus(a, now);
  const finished = status === "ENDED" || status === "EXPIRED";
  let data: Prisma.DemoAccountUpdateInput;
  let summary: string;

  if (input.action === "extend") {
    summary = `Demo uzatıldı (+${input.hours} saat)`;
    const add = input.hours * HOUR_MS;
    if (!a.startsAt) {
      // Henüz başlamamış ilk-giriş demosu: süresi uzar; son giriş tarihi geçtiyse yeniden açılır.
      data = {
        durationHours: (a.durationHours ?? 0) + input.hours,
        endedAt: null,
        ...(a.firstLoginDeadline && a.firstLoginDeadline <= now ? { firstLoginDeadline: new Date(now.getTime() + add) } : {}),
      };
    } else {
      // Bitmiş demoda süre ŞİMDİDEN itibaren eklenir.
      const base = finished || !a.endsAt ? now : a.endsAt;
      data = { endsAt: new Date(base.getTime() + add), endedAt: null };
    }
  } else if (input.action === "set-end") {
    if (input.endsAt <= now) throw new HttpError(400, "Bitiş tarihi gelecekte olmalı.");
    if (a.startsAt && input.endsAt <= a.startsAt) throw new HttpError(400, "Bitiş tarihi başlangıçtan sonra olmalı.");
    // Yeni demo açarken uygulanan "en fazla 1 yıl" sınırı burada da geçerli.
    if (input.endsAt.getTime() - (a.startsAt ?? now).getTime() > MAX_DURATION_HOURS * HOUR_MS) {
      throw new HttpError(400, "Demo en fazla 1 yıl olabilir.");
    }
    summary = "Demo bitiş tarihi değiştirildi";
    data = { endsAt: input.endsAt, endedAt: null, ...(a.startsAt ? {} : { startsAt: now }) };
  } else if (input.action === "suspend") {
    if (finished || status === "SUSPENDED") throw new HttpError(409, "Bu demo durdurulamaz.");
    summary = "Demo durduruldu";
    data = { suspendedAt: now };
  } else if (input.action === "resume") {
    if (!a.suspendedAt) throw new HttpError(409, "Bu demo durdurulmuş değil.");
    summary = "Demo devam ettirildi";
    // Durdurulan süre kullanıcıya geri verilir.
    const startedEnd = a.startsAt && a.endsAt && a.endsAt > a.suspendedAt ? a.endsAt : null;
    data = {
      suspendedAt: null,
      ...(startedEnd ? { endsAt: new Date(startedEnd.getTime() + (now.getTime() - a.suspendedAt.getTime())) } : {}),
    };
  } else {
    if (status === "ENDED") throw new HttpError(409, "Bu demo zaten bitirilmiş.");
    summary = "Demo sonlandırıldı";
    data = { endedAt: now, suspendedAt: null };
  }

  let updated = await prisma.demoAccount.update({ where: { id }, data });
  if (isDemoFinished(demoStatus(updated, now))) {
    await releaseFinishedDemo(updated, now);
  } else {
    // Yeniden açıldı: listeden kaldırılmış kayıt da ana listeye döner (süren demo gizli kalmasın).
    if (updated.listHiddenAt) updated = await prisma.demoAccount.update({ where: { id }, data: { listHiddenAt: null } });
    // Yeniden açıldı: ücretsiz hesap tekrar demo olur; yeni bitişte bilgi ekranı yine gösterilir.
    if (updated.releasedAt) {
      updated = await prisma.demoAccount.update({ where: { id }, data: { releasedAt: null, noticeSeenAt: null } });
    }
    await syncDemoPlan(updated);
  }
  await logAdminAudit(actor, "user.update", a.userId, `${summary}: ${a.emailSnapshot}`, {});
  return getDemoDetail(id);
}

/** Yeni şifre üretir (eskisi geçersiz olur, açık oturumlar kapanır) ve istenirse daveti yeniden gönderir. */
export async function resetDemoPassword(id: string, input: z.infer<typeof resetPasswordSchema>, actor: AdminActor) {
  const a = await mustBeEditable(id);
  const password = resolvePassword(input.password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: a.userId }, data: { passwordHash: await hashPassword(password) } }),
    prisma.refreshToken.deleteMany({ where: { userId: a.userId } }),
    prisma.passwordResetCode.deleteMany({ where: { userId: a.userId } }),
    prisma.demoAccount.update({ where: { id }, data: { mustChangePassword: input.forcePasswordChange } }),
  ]);
  await logAdminAudit(actor, "user.update", a.userId, `Demo şifresi yenilendi: ${a.emailSnapshot}`, {});
  const mailInput = await emailInputFor({
    fullName: a.nameSnapshot ?? "",
    email: a.emailSnapshot,
    password,
    plan: a.plan,
    startMode: a.startsAt ? "NOW" : a.startMode,
    schedule: { startsAt: a.startsAt, endsAt: a.endsAt, durationHours: a.durationHours, firstLoginDeadline: a.firstLoginDeadline },
    forcePasswordChange: input.forcePasswordChange,
    config: readDemoConfig(a.config),
    lang: (await prisma.user.findUnique({ where: { id: a.userId }, select: { preferredLanguage: true } }))?.preferredLanguage === "en" ? "en" : "tr",
  });
  const delivery = input.sendEmail ? await deliver(id, a.emailSnapshot, mailInput) : { status: "NOT_SENT" as const, error: null };
  return { id, email: a.emailSnapshot, password, inviteText: renderDemoInviteText(mailInput), email_status: delivery.status, email_error: delivery.error };
}

/** "Gerçek müşteriye çevir": demo kuralları kalkar; seçilen paket yönetici hediyesi olarak tanımlanır. */
export async function convertDemoByAdmin(id: string, plan: Plan, actor: AdminActor) {
  const a = await mustBeEditable(id);
  await prisma.$transaction((tx) => convertDemoOnPurchase(tx, a.userId, plan));
  await updateUserForAdmin(a.userId, { plan }, actor);
  await logAdminAudit(actor, "user.update", a.userId, `Demo gerçek müşteriye çevrildi (${plan}): ${a.emailSnapshot}`, { plan });
  return getDemoDetail(id);
}

export async function deleteDemo(id: string, actor: AdminActor) {
  const a = await mustBeEditable(id);
  await deleteUserForAdmin(a.userId, actor, false);
  await prisma.demoAccount.update({ where: { id }, data: { purgedAt: new Date(), nameSnapshot: null, company: null, note: null } });
  await trimFinishedDemoRecords().catch(() => undefined);
  return { ok: true };
}

/**
 * Biten ya da silinen kaydı yönetici listesinden kaldırır. Satır silinmez: hesap ve demo geçmişi
 * (veri dışa aktarma, itiraz) yerinde kalır. Süren, bekleyen ve müşteri olan kayıt kaldırılamaz.
 */
export async function hideDemoRecord(id: string, actor: AdminActor, now: Date = new Date()) {
  const a = await mustFind(id);
  if (!canHideRecord(a, now)) {
    throw new HttpError(409, "Yalnız süresi biten ya da silinen kayıt listeden kaldırılabilir.");
  }
  await prisma.demoAccount.updateMany({ where: { id, listHiddenAt: null }, data: { listHiddenAt: now } });
  await logAdminAudit(actor, "user.update", a.userId ?? a.id, `Demo kaydı listeden kaldırıldı: ${a.emailSnapshot}`, { demoId: a.id });
  return { ok: true };
}

/** Listeden kaldırılmış kaydı yeniden listeye alır. Sınır doluysa en eski kayıt yine kalkacağından bu durumda geri alınmaz. */
export async function restoreDemoRecord(id: string, actor: AdminActor, now: Date = new Date()) {
  const a = await mustFind(id);
  if (!a.listHiddenAt) return { ok: true };
  await prisma.demoAccount.update({ where: { id }, data: { listHiddenAt: null } });
  await trimFinishedDemoRecords(now).catch(() => undefined);
  const after = await prisma.demoAccount.findUnique({ where: { id }, select: { listHiddenAt: true } });
  if (after?.listHiddenAt) {
    throw new HttpError(409, "Liste dolu: bu kayıt en eski kayıt olduğu için yeniden kalktı. Önce “Biten kayıt sınırı” sayısını artırın.");
  }
  await logAdminAudit(actor, "user.update", a.userId ?? a.id, `Demo kaydı listeye geri alındı: ${a.emailSnapshot}`, { demoId: a.id });
  return { ok: true };
}

/**
 * Yönetici için tek demo kaydının dökümü (JSON): süre/durum, sınırlar, kullanım sayaçları ve işlem geçmişi.
 * Şifre ya da gizli anahtar içermez. Silinmiş hesapta kullanıcı geçmişi yoktur; yalnız kayıt bilgisi döner.
 */
export async function exportDemoRecord(id: string, actor: AdminActor, now: Date = new Date()) {
  const a = await mustFind(id);
  // Kişisel veri içeren döküm: kim, ne zaman indirdi denetim günlüğüne yazılır.
  await logAdminAudit(actor, "demo.export", a.userId ?? a.id, `Demo kaydı dökümü indirildi: ${a.emailSnapshot}`, { demoId: a.id });
  const counters = await readCounters(a.id);
  const userId = a.userId;
  const [operations, downloads, aiRequests] = userId
    ? await Promise.all([
        prisma.operationLog.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          select: { toolType: true, fileCount: true, status: true, createdAt: true },
        }),
        prisma.downloadLog.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { toolId: true, status: true, createdAt: true, isDemo: true } }),
        prisma.aiRequestLog.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { op: true, units: true, status: true, createdAt: true } }),
      ])
    : [[], [], []];
  const status = listStatus(a, now);
  return {
    exportedAt: now.toISOString(),
    kind: "DEMO_RECORD",
    status,
    email: a.emailSnapshot,
    name: a.nameSnapshot,
    company: a.company,
    grantedPlanForDemo: a.plan,
    startMode: a.startMode,
    createdAt: a.createdAt,
    createdByEmail: a.createdByEmail,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    firstLoginAt: a.firstLoginAt,
    lastLoginAt: a.lastLoginAt,
    suspendedAt: a.suspendedAt,
    endedAt: a.endedAt,
    releasedAt: a.releasedAt,
    convertedAt: a.convertedAt,
    convertedPlan: a.convertedPlan,
    purgedAt: a.purgedAt,
    consentAcceptedAt: a.consentAcceptedAt,
    cookieChoice: a.cookieChoice,
    invitationEmail: { status: a.emailStatus, sentAt: a.emailSentAt, error: a.emailError },
    listHiddenAt: a.listHiddenAt,
    config: readDemoConfig(a.config),
    counters,
    operations,
    downloads,
    aiRequests,
  };
}
