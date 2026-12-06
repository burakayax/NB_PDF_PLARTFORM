/**
 * DEMO HESAPLARI — gerçek (geçici) veritabanında uçtan uca kurallar.
 * E-posta gönderimi taklit edilir: hiçbir gerçek e-posta gitmez.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const sentMails: Array<{ to: string; subject: string; html: string; text: string }> = [];
let failMail = false;
vi.mock("../lib/mailer.js", () => ({
  sendMail: vi.fn(async (m: { to: string; subject: string; html: string; text: string }) => {
    if (failMail) throw new Error("SMTP kapali");
    sentMails.push(m);
  }),
}));

// "Herkese kapalı araç" senaryosu: filigran aracı site genelinde kapalı.
vi.mock("../lib/tools-feature-policy.js", () => ({
  isFeatureGloballyDisabled: vi.fn(async (k: string) => k === "watermark"),
  isFeatureAdminOnly: vi.fn(async () => false),
}));

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dbDir = mkdtempSync(join(tmpdir(), "nbpdf-demo-"));
process.env.DATABASE_URL = `file:${join(dbDir, "demo.db").split(sep).join("/")}`;
execFileSync(process.execPath, [join(apiRoot, "node_modules", "prisma", "build", "index.js"), "db", "push"], {
  cwd: apiRoot,
  env: process.env,
  stdio: "pipe",
});

const { prisma } = await import("../lib/prisma.js");
const demo = await import("../modules/demo/demo.service.js");
const { defaultDemoConfig } = await import("../modules/demo/demo.config.js");
const { demoStatus } = await import("../modules/demo/demo.state.js");
const lifecycle = await import("../modules/demo/demo.lifecycle.js");
const { assertDemoMay } = await import("../modules/demo/demo.guard.js");
const { assertDemoPaymentAllowed } = await import("../modules/demo/demo.payments.js");
const { getDemoView, demoEditorAccess } = await import("../modules/demo/demo.view.js");
const { REAL_USERS } = await import("../modules/demo/demo.stats.js");
const { checkQuota, checkAndIncrementQuota, chargeExtraOperations, getQuotaSummary } = await import("../lib/quota.js");
const { getAiQuota, reserveAiQuota, refundAiQuota, reservePurchasedCredits, refundPurchasedCredits, grantAiCredits } =
  await import("../modules/ai/ai.quota.js");
const { getSubscriptionSummary } = await import("../modules/subscription/subscription.service.js");
const { loginUser, changeUserPassword, deleteUserAccount } = await import("../modules/auth/auth.service.js");
const { fulfillPaidCheckout } = await import("../modules/payment/payment.service.js");
const { createUserForAdmin, updateUserForAdmin, deleteUserForAdmin, getAdminOverview, getTOOLSAdminPayload: getToolsAdmin } = await import("../modules/admin/admin.service.js");
const grants = await import("../modules/admin/admin.controller.js");

const { PLAN_LIMITS } = await import("../lib/plan-catalogue.js");
const { renderDemoEmail, renderDemoReminderEmail } = await import("../modules/demo/demo.email.js");
const { setSetting, SITE_SETTING_KEYS } = await import("../lib/site-config.service.js");
const { acceptDemoConsent, markDemoNoticeSeen } = await import("../modules/demo/demo.consent.js");
const { sendDueDemoReminders, demoReminderDueAt } = await import("../modules/demo/demo.reminder.js");
const { demoAiToolDecision } = await import("../modules/demo/demo.ai-access.js");
const { releasedDemoPlan } = await import("../modules/demo/demo.release.js");
const { requireAiTool } = await import("../modules/ai/ai-tool-switch.js");
const { readPendingBatch } = await import("../modules/email/iys-export.service.js");
// Canlıda paket tanımları her yayında yüklenir (prisma/seed.ts).
for (const plan of ["FREE", "STARTER", "PLUS", "PRO", "BUSINESS"] as const) {
  await prisma.planConfig.create({
    data: {
      plan,
      ...PLAN_LIMITS[plan],
      watermarkEnabled: false,
      queuePriority: "LOW",
      maxSeats: 1,
      monthlyPriceTry: 0,
      monthlyPriceUsd: 0,
      yearlyPriceTry: 0,
      yearlyPriceUsd: 0,
    },
  });
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// İşlem günlüğü gerçek bir yönetici kaydı ister.
await prisma.user.create({
  data: { id: "admin-1", email: "admin@example.test", passwordHash: "x", plan: "FREE", role: "ADMIN" },
});
const actor = { userId: "admin-1", email: "admin@example.test" };
let seq = 0;

type CreateOverrides = Partial<Parameters<typeof demo.createDemo>[0]>;

async function makeDemo(
  overrides: CreateOverrides = {},
  tweak?: (c: ReturnType<typeof defaultDemoConfig>) => void,
  keepConsentPending = false,
) {
  seq += 1;
  const plan = overrides.plan ?? "PRO";
  const config = defaultDemoConfig(plan);
  tweak?.(config);
  const result = await demo.createDemo(
    demo.createDemoSchema.parse({
      email: `demo${seq}@example.test`,
      firstName: "Deneme",
      lastName: `Kisi${seq}`,
      plan,
      startMode: "NOW",
      durationHours: 7 * 24,
      config,
      ...overrides,
    }),
    actor,
  );
  // Kuralları sınayan testler ilk giriş onayı tamamlanmış kullanıcıyla çalışır.
  if (!keepConsentPending) {
    await prisma.demoAccount.update({ where: { id: result.id }, data: { consentAcceptedAt: new Date() } });
  }
  const account = await prisma.demoAccount.findUniqueOrThrow({ where: { id: result.id } });
  return { ...result, account, userId: account.userId! };
}

const accountOf = (id: string) => prisma.demoAccount.findUniqueOrThrow({ where: { id } });
const userOf = (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, include: { organization: true } });
const login = (email: string, password: string) => loginUser({ email, password } as Parameters<typeof loginUser>[0]);

beforeEach(() => {
  failMail = false;
});

afterAll(async () => {
  await prisma.$disconnect();
  try {
    rmSync(dbDir, { recursive: true, force: true });
  } catch {
    /* Windows dosyayı kısa süre kilitli tutabilir */
  }
});

describe("varsayılan ayar", () => {
  it("PDF Düzenle her pakette açık başlar", () => {
    for (const plan of ["FREE", "STARTER", "PLUS", "PRO", "BUSINESS"] as const) {
      expect(defaultDemoConfig(plan).tools.open).toContain("pdf-duzenle");
    }
  });

  it("yönetim panelinin forma doldurduğu varsayılanlarda da açık", async () => {
    const meta = await demo.demoMeta();
    for (const config of Object.values(meta.defaults)) expect(config.tools.open).toContain("pdf-duzenle");
  });
});

describe("oluşturma ve davet e-postası", () => {
  it("hesap onaylı açılır, paket kaydı oluşur, e-posta adım adım gider ve giriş çalışır", async () => {
    const d = await makeDemo();
    const user = await userOf(d.userId);
    expect(user.isVerified).toBe(true);
    expect(user.marketingConsent).toBe(false);
    expect(user.bonusAiCredits).toBe(0);
    expect(user.organization?.plan).toBe("PRO");
    expect(user.organization?.subscriptionExpiry).toBeNull();
    expect(d.email_status).toBe("SENT");

    const mail = sentMails.at(-1)!;
    expect(mail.to).toBe(d.email);
    expect(mail.subject).toBe("PDF PLATFORM demo hesabınız hazır");
    for (const part of ["pdfplatform.app", "Giriş Yap", d.email, "Demo Hesabıma Giriş Yap", "Bitiş", "Güvenliğiniz için"]) {
      expect(mail.html + mail.text).toContain(part);
    }
    expect(mail.text).toContain("1. İnternet tarayıcınızda pdfplatform.app adresini açın.");
    expect(mail.text).toContain("2. Sağ üstteki “Giriş Yap” düğmesine basın (telefonda düğmede “Giriş / Kayıt” yazar).");
    expect(mail.text).toContain(`Şifre: ${d.password}`);

    await expect(login(d.email, d.password)).resolves.toBeTruthy();
    expect((await accountOf(d.id)).lastLoginAt).not.toBeNull();
  });

  it("ödeme açıkken e-posta Yükselt'i anlatır, kapalıyken iletişime yönlendirir; kullanıcı metni kaçışlanır", () => {
    const base = {
      fullName: "<script>x</script>",
      email: "a@example.test",
      password: "Sifre<&>1234",
      plan: "Pro",
      startMode: "NOW" as const,
      startsAt: new Date(),
      endsAt: new Date(Date.now() + 7 * 24 * 3_600_000),
      durationHours: 168,
      firstLoginDeadline: null,
      forcePasswordChange: false,
    };
    const open = renderDemoEmail({ ...base, paymentsOpen: true });
    const closed = renderDemoEmail({ ...base, paymentsOpen: false });
    expect(open.text).toContain("“Yükselt” düğmesiyle");
    expect(closed.text).toContain("Devam etmek için bizimle iletişime geçin.");
    expect(closed.text).not.toContain("“Yükselt” düğmesiyle");
    expect(open.html).not.toContain("<script>");
    expect(open.html).toContain("Sifre&lt;&amp;&gt;1234");
  });

  it("e-posta gönderilemezse hesap yine açılır ve durum 'gönderilemedi' olur", async () => {
    failMail = true;
    const d = await makeDemo();
    expect(d.email_status).toBe("FAILED");
    expect((await accountOf(d.id)).emailStatus).toBe("FAILED");
  });

  it("aynı e-postaya ikinci hesap ve zayıf şifre reddedilir", async () => {
    const d = await makeDemo();
    await expect(makeDemo({ email: d.email })).rejects.toMatchObject({ statusCode: 409 });
    await expect(makeDemo({ password: "kisa" })).rejects.toMatchObject({ statusCode: 400 });
  });
});

describe("süre başlangıcı", () => {
  it("ilk girişte başlayan demo, girişte başlar ve ikinci giriş süreyi yenilemez", async () => {
    const d = await makeDemo({ startMode: "FIRST_LOGIN", durationHours: 72 });
    expect(demoStatus(d.account)).toBe("AWAITING_LOGIN");
    expect(sentMails.at(-1)!.text).toContain("Süreniz ilk girişinizde başlar");
    await login(d.email, d.password);
    const first = await accountOf(d.id);
    expect(demoStatus(first)).toBe("ACTIVE");
    expect(first.endsAt!.getTime() - first.startsAt!.getTime()).toBe(72 * HOUR);
    await login(d.email, d.password);
    expect((await accountOf(d.id)).endsAt!.getTime()).toBe(first.endsAt!.getTime());
  });

  it("son ilk giriş tarihi geçtiyse giriş süreyi başlatmaz", async () => {
    const d = await makeDemo({ startMode: "FIRST_LOGIN", durationHours: 24, firstLoginDeadline: new Date(Date.now() + HOUR) });
    await prisma.demoAccount.update({ where: { id: d.id }, data: { firstLoginDeadline: new Date(Date.now() - 1000) } });
    await login(d.email, d.password);
    const a = await accountOf(d.id);
    expect(a.startsAt).toBeNull();
    expect(demoStatus(a)).toBe("EXPIRED");
    // Süre hiç başlamadan düşen demo da ücretsiz hesaba döner.
    expect(a.releasedAt).not.toBeNull();
    expect((await userOf(d.userId)).plan).toBe("FREE");
  });

  it("ileri tarihli demo o tarihe kadar işlem yaptırmaz", async () => {
    const d = await makeDemo({ startMode: "SCHEDULED", startsAt: new Date(Date.now() + DAY) });
    const r = await checkQuota(d.userId, "merge", 1, 1);
    expect(r.reason).toBe("demo_not_started");
    expect(r.message).toContain("başlayacak");
  });
});

describe("araç ve işlem sınırları sunucuda uygulanır", () => {
  it("kapalı araç, herkese kapalı araç, dosya boyutu ve toplu işlem reddedilir", async () => {
    const d = await makeDemo({}, (c) => {
      c.tools.open = ["merge", "watermark"];
      c.fileSizeLimitMB = 10;
      c.batchLimit = 0;
    });
    expect((await checkQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
    expect((await checkQuota(d.userId, "split", 1, 1)).reason).toBe("tool_not_allowed_on_plan");
    // Demo ayarında açık olsa bile site genelinde kapalı araç AÇILMAZ.
    expect((await checkQuota(d.userId, "watermark", 1, 1)).reason).toBe("tool_not_allowed_on_plan");
    expect((await checkAndIncrementQuota(d.userId, "watermark", 1, 1)).allowed).toBe(false);
    expect((await checkAndIncrementQuota(d.userId, "split", 1, 1)).allowed).toBe(false);
    expect((await checkQuota(d.userId, "merge", 1, 11)).reason).toBe("file_size_exceeded");
    expect((await checkQuota(d.userId, "merge", 2, 1)).reason).toBe("batch_not_allowed_on_plan");
    expect((await getSubscriptionSummary(d.userId)).allowedFeatures).toEqual(["merge"]);
    expect((await demo.getDemoDetail(d.id)).blockedAttempts.map((b) => b.tool)).toContain("split");
  });

  it("toplam işlem hakkı eşzamanlı isteklerde bile aşılmaz", async () => {
    const d = await makeDemo({}, (c) => {
      c.ops.total = 3;
    });
    const results = [];
    for (let i = 0; i < 6; i += 1) results.push(checkAndIncrementQuota(d.userId, "merge", 1, 1));
    const done = await Promise.all(results);
    expect(done.filter((r) => r.allowed)).toHaveLength(3);
    const after = await checkQuota(d.userId, "merge", 1, 1);
    expect(after.reason).toBe("demo_total_limit_reached");
    expect((await getQuotaSummary(d.userId))!.monthly).toEqual({ used: 3, limit: 3 });
  });

  it("günlük sınır ve araç başına sınır ayrı ayrı uygulanır", async () => {
    const d = await makeDemo({}, (c) => {
      c.ops = { daily: 2, total: null };
      c.tools.perToolLimits = { compress: 1 };
    });
    expect((await checkAndIncrementQuota(d.userId, "compress", 1, 1)).allowed).toBe(true);
    expect((await checkAndIncrementQuota(d.userId, "compress", 1, 1)).reason).toBe("demo_tool_limit_reached");
    expect((await checkAndIncrementQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
    expect((await checkAndIncrementQuota(d.userId, "merge", 1, 1)).reason).toBe("daily_limit_reached");
  });

  it("toplu işlemin ek dosyaları demo hakkından düşer", async () => {
    const d = await makeDemo({}, (c) => {
      c.ops.total = 10;
    });
    await chargeExtraOperations(d.userId, 4);
    expect((await getDemoView(d.userId))!.usage.opsUsed).toBe(4);
  });

  it("PDF Düzenle kapalıysa PDF sunucusuna ret bildirilir", async () => {
    const d = await makeDemo({}, (c) => {
      c.tools.open = ["merge"];
    });
    expect(await demoEditorAccess(d.userId)).toMatchObject({ allowed: false });
    await demo.updateDemo(d.id, { config: { ...defaultDemoConfig("PRO"), tools: { ...defaultDemoConfig("PRO").tools, open: ["pdf-duzenle"] } } }, actor);
    expect(await demoEditorAccess(d.userId)).toMatchObject({ allowed: true });
  });
});

describe("yapay zekâ sınırları", () => {
  it("yalnız açık araç çalışır, toplam hak aşılmaz, iade geri döner", async () => {
    const d = await makeDemo({ plan: "FREE" }, (c) => {
      c.ai = { ...c.ai, enabled: true, tools: ["pdf-ozetle", "pdf-sohbet"], totalCredits: 3, perToolLimits: { "pdf-sohbet": 1 } };
    });
    await expect(reserveAiQuota(d.userId, "FREE", "USER", "translate")).rejects.toMatchObject({ statusCode: 403 });
    const first = await reserveAiQuota(d.userId, "FREE", "USER", "summarize", 2);
    expect(first).toBeTruthy();
    const chat = await reserveAiQuota(d.userId, "FREE", "USER", "chat", 1);
    expect(chat).toBeTruthy();
    expect(await reserveAiQuota(d.userId, "FREE", "USER", "summarize", 1)).toBe(false);
    await refundAiQuota(d.userId, "FREE", "USER", 2, first || undefined);
    expect((await getAiQuota(d.userId, "FREE", "USER")).remaining).toBe(2);
    // Araç başına sınır: sohbet 1 hak.
    expect(await reserveAiQuota(d.userId, "FREE", "USER", "chat", 1)).toBe(false);
    expect((await getAiQuota(d.userId, "FREE", "USER")).remaining).toBe(2);
  });

  it("detaylı denetim ayrı izin ve ayrı hak ister", async () => {
    const closed = await makeDemo({}, (c) => {
      c.ai.tools = ["sozlesme-denetci"];
    });
    await expect(reservePurchasedCredits(closed.userId, "USER", "contract-review", 5)).rejects.toMatchObject({
      statusCode: 403,
    });
    const open = await makeDemo({}, (c) => {
      c.ai = { ...c.ai, enabled: true, tools: ["sozlesme-denetci"], contractDeep: true, deepCredits: 40, totalCredits: 0 };
    });
    expect((await getAiQuota(open.userId, "PRO", "USER")).demo).toEqual({ deepRemaining: 40 });
    // Sözleşme Denetçisi sitede KAPALI (varsayılan): seçilen demoda yine de çalışır.
    const r = await reservePurchasedCredits(open.userId, "USER", "contract-review", 36);
    expect(r).toBeTruthy();
    expect(await reservePurchasedCredits(open.userId, "USER", "contract-review", 36)).toBe(false);
    await refundPurchasedCredits(open.userId, "USER", 36, r || undefined);
    expect((await getAiQuota(open.userId, "PRO", "USER")).demo).toEqual({ deepRemaining: 40 });
  });

  it("sitede kapalı yapay zekâ araç kapısından yalnız izin verilen demoya açılır", async () => {
    await setSetting(SITE_SETTING_KEYS.GLOBAL_FLAGS, {
      aiToolStates: { "pdf-ozetle": "closed", "pdf-sohbet": "open", "sozlesme-denetci": "closed" },
      featureFlags: { aiDisabled: true },
    });
    const d = await makeDemo({}, (c) => {
      c.ai = { ...c.ai, enabled: true, tools: ["pdf-ozetle"], totalCredits: 5 };
    });
    const pass = async (tool: "pdf-ozetle" | "pdf-sohbet", userId: string) => {
      let status = 0;
      let passed = false;
      const res = { status: (n: number) => ((status = n), { json: () => undefined }) };
      await requireAiTool(tool)(
        { authUser: { id: userId, role: "USER" } } as never,
        res as never,
        (() => {
          passed = true;
        }) as never,
      );
      return passed ? 200 : status;
    };
    expect(await pass("pdf-ozetle", d.userId)).toBe(200); // sitede kapalı, demoda açık
    expect(await pass("pdf-sohbet", d.userId)).toBe(403); // sitede açık, demoda kapalı
    expect(await pass("pdf-ozetle", "admin-1x")).toBe(503); // demo olmayan: site kuralı
    expect(await reserveAiQuota(d.userId, "PRO", "USER", "summarize")).toBeTruthy();
    // Sözleşme: araç seçili ama iki denetim türü de kapalıysa açık sayılmaz.
    const noMode = await makeDemo({}, (c) => {
      c.ai.tools = ["sozlesme-denetci"];
    });
    expect((await demoAiToolDecision(noMode.userId, "USER", "sozlesme-denetci"))!.open).toBe(false);
    expect(await demoAiToolDecision("admin-1", "ADMIN", "pdf-ozetle")).toBeNull();
    await setSetting(SITE_SETTING_KEYS.GLOBAL_FLAGS, {});
  });

  it("yapay zekâ tamamen kapalıysa hiçbir işlem yapılmaz; satın alınan kredi ancak açık araçta kullanılır", async () => {
    const d = await makeDemo({}, (c) => {
      c.ai.enabled = false;
    });
    await grantAiCredits(d.userId, 5);
    await expect(reserveAiQuota(d.userId, "PRO", "USER", "summarize")).rejects.toMatchObject({ statusCode: 403 });
    const open = await makeDemo({}, (c) => {
      c.ai = { ...c.ai, tools: ["pdf-ozetle"], totalCredits: 0 };
    });
    await grantAiCredits(open.userId, 2);
    const r = await reserveAiQuota(open.userId, "PRO", "USER", "summarize", 2);
    expect(r).toBeTruthy();
    await refundPurchasedCredits(open.userId, "USER", 2, r || undefined);
    expect((await userOf(open.userId)).bonusAiCredits).toBe(2);
  });
});

describe("süre bitimi ve yönetici işlemleri", () => {
  it("süre dolunca ücretsiz hesaba döner; bilgi bir kez gösterilir; uzatınca demo geri gelir", async () => {
    const d = await makeDemo();
    await checkAndIncrementQuota(d.userId, "merge", 1, 1);
    await prisma.demoAccount.update({
      where: { id: d.id },
      data: { startsAt: new Date(Date.now() - 2 * DAY), endsAt: new Date(Date.now() - 1000) },
    });
    // Görev henüz çalışmadı: ilk istek yine de ücretli hakla geçmez.
    const first = await checkQuota(d.userId, "merge", 1, 1);
    expect(first.allowed).toBe(false);
    expect(first.reason).toBe("demo_not_active");
    expect(first.message).toContain("ücretsiz hesaba döndü");
    let user = await userOf(d.userId);
    expect(user.plan).toBe("FREE");
    expect(user.organization?.plan).toBe("FREE");
    expect(user.organization?.currentDayOperations).toBe(0);
    expect(await releasedDemoPlan(d.userId)).toBe("FREE");
    // Artık sıradan ücretsiz üye: ücretsiz hak çalışır, demo kilidi kalkmıştır, giriş serbest.
    expect((await checkQuota(d.userId, "merge", 1, 1)).reason).not.toBe("demo_not_active");
    expect((await getSubscriptionSummary(d.userId)).currentPlan.name).toBeTruthy();
    expect((await getSubscriptionSummary(d.userId)).allowedFeatures.length).toBeGreaterThan(0);
    await expect(assertDemoMay(d.userId, "canDeleteAccount")).resolves.toBeUndefined();
    await expect(login(d.email, d.password)).resolves.toBeTruthy();
    expect((await accountOf(d.id)).lastLoginAt).not.toBeNull();
    // Hesap silinmez.
    await lifecycle.releaseFinishedDemos(new Date(Date.now() + 400 * DAY));
    await lifecycle.purgeExpiredDemoArchives(new Date(Date.now() + 400 * DAY));
    expect(await prisma.user.findUnique({ where: { id: d.userId } })).not.toBeNull();
    // "Demo süreniz bitti" bilgisi okunana kadar gösterilir, sonra bir daha gelmez.
    expect(await getDemoView(d.userId)).toMatchObject({ status: "EXPIRED", noticePending: true, mustChangePassword: false });
    await markDemoNoticeSeen(d.userId);
    expect(await getDemoView(d.userId)).toBeNull();

    await demo.applyDemoAction(d.id, { action: "extend", hours: 48 }, actor);
    const a = await accountOf(d.id);
    expect(demoStatus(a)).toBe("ACTIVE");
    expect(a.releasedAt).toBeNull();
    expect(a.noticeSeenAt).toBeNull();
    expect(a.endsAt!.getTime()).toBeGreaterThan(Date.now() + 47 * HOUR);
    user = await userOf(d.userId);
    expect(user.organization?.plan).toBe("PRO");
    expect(await releasedDemoPlan(d.userId)).toBeNull();
    expect((await checkQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
  });

  it("hiç giriş yapmayan demo da görevle ücretsize döner", async () => {
    const d = await makeDemo();
    await prisma.demoAccount.update({ where: { id: d.id }, data: { endsAt: new Date(Date.now() - 1000) } });
    expect(await lifecycle.releaseFinishedDemos()).toBeGreaterThanOrEqual(1);
    expect((await accountOf(d.id)).releasedAt).not.toBeNull();
    expect((await userOf(d.userId)).plan).toBe("FREE");
  });

  it("durdurulan süre devam ettirince geri verilir; bitirme anında kapatır", async () => {
    const d = await makeDemo();
    const before = d.account.endsAt!.getTime();
    const t0 = new Date();
    await demo.applyDemoAction(d.id, { action: "suspend" }, actor, t0);
    expect((await checkQuota(d.userId, "merge", 1, 1)).reason).toBe("demo_suspended");
    await demo.applyDemoAction(d.id, { action: "resume" }, actor, new Date(t0.getTime() + 5 * HOUR));
    expect((await accountOf(d.id)).endsAt!.getTime()).toBe(before + 5 * HOUR);
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    expect((await userOf(d.userId)).plan).toBe("FREE");
    expect((await accountOf(d.id)).releasedAt).not.toBeNull();
  });

  it("paket değişikliği demo ekranından yapılır; kullanıcı ekranından reddedilir", async () => {
    const d = await makeDemo();
    await expect(updateUserForAdmin(d.userId, { plan: "FREE" }, actor)).rejects.toMatchObject({ statusCode: 400 });
    await demo.updateDemo(d.id, { plan: "PLUS" }, actor);
    expect((await userOf(d.userId)).organization?.plan).toBe("PLUS");
  });

  it("şifre yenilenince eskisi geçmez, yenisi geçer", async () => {
    const d = await makeDemo();
    const r = await demo.resetDemoPassword(d.id, { password: null, forcePasswordChange: false, sendEmail: true }, actor);
    await expect(login(d.email, d.password)).rejects.toMatchObject({ statusCode: 401 });
    await expect(login(d.email, r.password)).resolves.toBeTruthy();
  });
});

describe("ücretsize dönüşte hediye yapay zekâ hakkı", () => {
  const bonusOf = async (userId: string) => (await prisma.user.findUniqueOrThrow({ where: { id: userId } })).bonusAiCredits;

  it("süre dolunca 3 hak bir kez verilir; uzatılıp yeniden bitince yinelenmez", async () => {
    const d = await makeDemo();
    expect(await bonusOf(d.userId)).toBe(0);
    await lifecycle.releaseFinishedDemos(new Date(Date.now() + 400 * DAY));
    await lifecycle.releaseFinishedDemos(new Date(Date.now() + 401 * DAY));
    expect(await bonusOf(d.userId)).toBe(3);
    expect((await accountOf(d.id)).trialGrantedAt).not.toBeNull();

    await demo.applyDemoAction(d.id, { action: "extend", hours: 24 }, actor);
    expect((await accountOf(d.id)).releasedAt).toBeNull();
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    expect((await accountOf(d.id)).releasedAt).not.toBeNull();
    expect(await bonusOf(d.userId)).toBe(3);
  });

  it("yönetici erken bitirince de verilir; demoda paket alana verilmez", async () => {
    const ended = await makeDemo();
    await demo.applyDemoAction(ended.id, { action: "end" }, actor);
    expect(await bonusOf(ended.userId)).toBe(3);

    const bought = await makeDemo();
    await demo.convertDemoByAdmin(bought.id, "PRO", actor);
    await lifecycle.releaseFinishedDemos(new Date(Date.now() + 400 * DAY));
    expect(await bonusOf(bought.userId)).toBe(0);
  });
});

describe("veri gizleme izni", () => {
  it("onay bekleyen demo gizleyemez; onaydan sonra hakkı varsa gizler", async () => {
    const { canRedact, consumeRedact } = await import("../modules/ai/redact-access.js");
    const d = await makeDemo({}, undefined, true);
    const user = { id: d.userId, plan: "PRO", role: "USER" };
    expect(await canRedact(user, undefined)).toBe(false);
    expect(await consumeRedact(user, undefined)).toBe(false);
    await prisma.demoAccount.update({ where: { id: d.id }, data: { consentAcceptedAt: new Date() } });
    expect(await canRedact(user, undefined)).toBe(true);
  });

  it("ücretsize dönen kullanıcıda oturumdaki eski paket gizleme hakkı vermez", async () => {
    const { canRedact } = await import("../modules/ai/redact-access.js");
    const d = await makeDemo();
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    const stale = { id: d.userId, plan: "BUSINESS", role: "USER" };
    expect(await canRedact(stale, undefined)).toBe(true); // hediye hak duruyor
    await prisma.user.update({ where: { id: d.userId }, data: { bonusAiCredits: 0 } });
    expect(await canRedact(stale, undefined)).toBe(false);
  });
});

describe("kullanıcının veri dışa aktarması (JSON)", () => {
  async function exportOf(userId: string) {
    const { exportMyDataController } = await import("../modules/auth/auth.controller.js");
    let body: any;
    const headers: Record<string, string> = {};
    await exportMyDataController(
      { authUser: { id: userId } } as never,
      { setHeader: (k: string, v: string) => { headers[k] = v; }, json: (b: unknown) => { body = b; } } as never,
    );
    return body;
  }

  it("demo hesabı açıkça demo diye işaretlenir ve ücretli abonelik izlenimi vermez", async () => {
    const d = await makeDemo({ plan: "BUSINESS" });
    const out = await exportOf(d.userId);
    expect(out.accountType).toBe("DEMO");
    expect(out.demoAccount.status).toBe("ACTIVE");
    expect(out.demoAccount.grantedPlanForDemo).toBe("BUSINESS");
    expect(out.demoAccount.note).toMatch(/not a paid subscription/);
    expect(out.demoAccount.noteTr).toMatch(/ücretli bir abonelik değildir/);
    expect(out.demoAccount.endsAt).toBeTruthy();
  });

  it("süre bitince ücretsiz hesaba dönüş, satın alınca satın alma kaydı görünür; sıradan hesapta demo bölümü yoktur", async () => {
    const ended = await makeDemo();
    await demo.applyDemoAction(ended.id, { action: "end" }, actor);
    const out = await exportOf(ended.userId);
    expect(out.demoAccount.status).toBe("ENDED_NOW_FREE_ACCOUNT");
    expect(out.demoAccount.becameFreeAccountAt).toBeTruthy();

    const bought = await makeDemo();
    await demo.convertDemoByAdmin(bought.id, "PRO", actor);
    expect((await exportOf(bought.userId)).demoAccount.status).toBe("PURCHASED");

    const plain = await prisma.user.create({ data: { email: `duz${Date.now()}@example.test`, passwordHash: "x", plan: "FREE", name: "Duz" } as never });
    const plainOut = await exportOf(plain.id);
    expect(plainOut.accountType).toBe("STANDARD");
    expect(plainOut.demoAccount).toBeUndefined();
  });
});

describe("güvenlik ayarları", () => {
  it("şifre değiştirme, hesap silme, imza, API anahtarı ve ekip daveti ayara göre kapalı", async () => {
    const d = await makeDemo({}, (c) => {
      c.security.canChangePassword = false;
    });
    await expect(
      changeUserPassword(d.userId, { currentPassword: d.password, newPassword: "YeniSifre!2345" } as never),
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(deleteUserAccount(d.userId, d.password)).rejects.toMatchObject({ statusCode: 403 });
    for (const flag of ["canSignatureRequest", "canApiKeys", "teamInvite"] as const) {
      await expect(assertDemoMay(d.userId, flag)).rejects.toMatchObject({ statusCode: 403 });
    }
  });

  it("zorunlu şifre değişikliği yapılana kadar araçlar kapalı; ayar kapalı olsa da ilk değişiklik serbest", async () => {
    const d = await makeDemo({ forcePasswordChange: true }, (c) => {
      c.security.canChangePassword = false;
    });
    expect((await checkQuota(d.userId, "merge", 1, 1)).reason).toBe("demo_password_change_required");
    await changeUserPassword(d.userId, { currentPassword: d.password, newPassword: "YeniSifre!2345" } as never);
    expect((await checkQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
  });

  it("oturum sayısı demo ayarıyla sınırlanır", async () => {
    const d = await makeDemo({}, (c) => {
      c.security.maxSessions = 1;
    });
    await login(d.email, d.password);
    await login(d.email, d.password);
    await login(d.email, d.password);
    expect(await prisma.refreshToken.count({ where: { userId: d.userId, revokedAt: null } })).toBe(1);
  });
});

async function pay(userId: string, plan: "STARTER" | "PLUS" | "PRO" | "BUSINESS") {
  const user = await userOf(userId);
  const conversationId = `conv-${userId}-${plan}-${Math.random()}`;
  await prisma.paymentCheckout.create({
    data: {
      conversationId,
      userId,
      organizationId: user.organizationId,
      plan,
      status: "pending",
      priceTry: "100.00",
      subscriptionDays: 30,
    } as never,
  });
  return conversationId;
}

describe("ödeme", () => {
  it("ödeme kapalıysa her satın alma reddedilir; paket kısıtı uygulanır", async () => {
    const closed = await makeDemo({}, (c) => {
      c.payments.enabled = false;
    });
    await expect(assertDemoPaymentAllowed(closed.userId, "PRO")).rejects.toMatchObject({ statusCode: 403 });
    await expect(assertDemoPaymentAllowed(closed.userId, null)).rejects.toMatchObject({ statusCode: 403 });
    const only = await makeDemo({}, (c) => {
      c.payments.plans = ["BUSINESS"];
    });
    await expect(assertDemoPaymentAllowed(only.userId, "PRO")).rejects.toMatchObject({ statusCode: 403 });
    await expect(assertDemoPaymentAllowed(only.userId, "BUSINESS")).resolves.toBeUndefined();
  });

  it("7 günlük demonun ortasında ödeyen demodan çıkar, paket ödeme anında başlar ve hiçbir görev onu düşürmez", async () => {
    const d = await makeDemo({}, (c) => {
      c.tools.open = ["merge"];
      c.ops.total = 1;
    });
    await checkAndIncrementQuota(d.userId, "merge", 1, 1);
    const conversationId = await pay(d.userId, "PRO"); // demo paketiyle aynı paket
    await fulfillPaidCheckout(conversationId, { status: "success", paymentStatus: "SUCCESS" } as never);

    const a = await accountOf(d.id);
    expect(demoStatus(a)).toBe("CONVERTED");
    expect(a.convertedPlan).toBe("PRO");
    const user = await userOf(d.userId);
    expect(user.plan).toBe("PRO");
    const left = user.organization!.subscriptionExpiry!.getTime() - Date.now();
    expect(left).toBeGreaterThan(29 * DAY);
    expect(left).toBeLessThanOrEqual(30 * DAY + 5000);
    expect((await checkQuota(d.userId, "split", 1, 1)).allowed).toBe(true);
    expect((await checkAndIncrementQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
    expect(await getDemoView(d.userId)).toBeNull();

    // Eski demo bitişi geçse bile ödeyen kullanıcıya dokunulmaz.
    await lifecycle.releaseFinishedDemos(new Date(Date.now() + 20 * DAY));
    expect((await userOf(d.userId)).plan).toBe("PRO");
  });

  it("daha düşük paket alan süresi dolmuş demo, aldığı pakete geçer", async () => {
    const d = await makeDemo({ plan: "BUSINESS" });
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    const conversationId = await pay(d.userId, "STARTER");
    await fulfillPaidCheckout(conversationId, { status: "success", paymentStatus: "SUCCESS" } as never);
    const user = await userOf(d.userId);
    expect(user.plan).toBe("STARTER");
    expect(user.organization!.plan).toBe("STARTER");
    expect((await checkQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
  });

  it("yarım kalan ödeme demoyu bitirmez", async () => {
    const d = await makeDemo();
    await pay(d.userId, "PRO");
    expect(demoStatus(await accountOf(d.id))).toBe("ACTIVE");
  });

  it("yönetici 'gerçek müşteriye çevir' dediğinde demo kuralları kalkar", async () => {
    const d = await makeDemo({}, (c) => {
      c.tools.open = [];
    });
    await demo.convertDemoByAdmin(d.id, "PRO", actor);
    expect((await checkQuota(d.userId, "split", 1, 1)).allowed).toBe(true);
    await expect(demo.deleteDemo(d.id, actor)).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe("yasal kayıtlar ve silme", () => {
  async function leaveRecords(userId: string) {
    await prisma.downloadLog.create({ data: { userId, toolId: "merge", isDemo: true } });
    await prisma.aiRequestLog.create({ data: { userId, op: "summarize", isDemo: true } });
  }

  it("ücretsize dönen hesap silinirse yalnız demo dönemi kayıtları ayrı arşive 'demo' işaretiyle geçer", async () => {
    const d = await makeDemo();
    await leaveRecords(d.userId);
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    // Ücretsiz dönemde oluşan kayıt demo sayılmaz.
    await prisma.downloadLog.create({ data: { userId: d.userId, toolId: "merge" } });
    await deleteUserForAdmin(d.userId, actor, false);
    const archive = await prisma.demoRecordArchive.findFirstOrThrow({ where: { originalUserId: d.userId } });
    expect(archive.isDemo).toBe(true);
    const payload = archive.payload as { downloadLogs: unknown[]; aiRequestLogs: unknown[] };
    expect(payload.downloadLogs).toHaveLength(1);
    expect(payload.aiRequestLogs).toHaveLength(1);
  });

  it("hesap kullanıcılar ekranından silinse de demo kayıtları arşivlenir", async () => {
    const d = await makeDemo();
    await leaveRecords(d.userId);
    await deleteUserForAdmin(d.userId, actor, false);
    expect(await prisma.demoRecordArchive.count({ where: { originalUserId: d.userId } })).toBe(1);
    expect((await demo.listDemos()).find((x) => x.id === d.id)!.status).toBe("DELETED");
  });
});

describe("yönetim paneli verileri", () => {
  it("demo hesapları gerçek kullanıcı sayısına girmez; satın alınca girer", async () => {
    const before = await prisma.user.count({ where: REAL_USERS });
    const d = await makeDemo();
    expect(await prisma.user.count({ where: REAL_USERS })).toBe(before);
    await demo.convertDemoByAdmin(d.id, "PRO", actor);
    expect(await prisma.user.count({ where: REAL_USERS })).toBe(before + 1);
  });

  it("panelin genel kredi/hak işlemleri demo hesaba uygulanmaz", async () => {
    const d = await makeDemo();
    const cases = [
      [grants.adminGrantCreditsController, { userId: d.userId, amount: 5, reason: "deneme" }],
      [grants.adminAdjustCreditsController, { userId: d.userId, amount: 5, reason: "deneme" }],
      [grants.adminGrantBonusOpsController, { userId: d.userId, amount: 5, reason: "deneme" }],
      [grants.adminSetCustomDailyLimitController, { userId: d.userId, dailyLimit: 99, reason: "deneme" }],
    ] as const;
    for (const [handler, body] of cases) {
      await expect(handler({ body } as never, {} as never)).rejects.toThrow(/demo hesabı/i);
    }
  });

  it("genel bakış sayılarında demo hesap görünmez", async () => {
    const before = await getAdminOverview();
    const toolsBefore = JSON.stringify(await getToolsAdmin());
    const d = await makeDemo();
    await prisma.user.update({ where: { id: d.userId }, data: { country: "TR", city: "Ankara", freeLimitFirstExceededAt: new Date() } });
    const { organizationId } = await userOf(d.userId).then((u) => ({ organizationId: u.organization!.id }));
    await prisma.operationLog.create({ data: { userId: d.userId, organizationId, toolType: "merge", status: "SUCCESS" } });
    expect(await prisma.operationLog.count({ where: { userId: d.userId } })).toBeGreaterThan(0);
    expect(await getAdminOverview()).toEqual({ ...before, generatedAt: expect.any(String) });
    // Son 30 günde gerçek üye işlemi yokken kullanılan "tüm zamanlar" yedeği de demoyu saymaz.
    await prisma.operationLog.updateMany({ where: { userId: d.userId }, data: { createdAt: new Date(Date.now() - 45 * DAY) } });
    expect(await getAdminOverview()).toEqual({ ...before, generatedAt: expect.any(String) });
    expect(JSON.stringify(await getToolsAdmin())).toBe(toolsBefore);
  });

  it("elle açılan kullanıcıya paket kaydı da açılır (eski hata)", async () => {
    const u = await createUserForAdmin(
      { email: "elle@example.test", password: "ElleSifre!234", firstName: "El", lastName: "Le", plan: "PRO", skipEmailVerification: true },
      actor,
    );
    const row = await userOf(u.id);
    expect(row.organization?.plan).toBe("PRO");
    expect((await getQuotaSummary(u.id))!.plan).toBe("PRO");
  });
});

describe("ilk giriş onayı", () => {
  const consent = (marketingConsent: boolean) => ({
    termsAccepted: true as const,
    privacyNoticeRead: true as const,
    marketingConsent,
    cookies: { analytics: false, errorMonitoring: true, marketing: false },
    language: "tr" as const,
  });
  const ctx = { ip: "10.0.0.1", userAgent: "test" };

  it("onay verilmeden araç ve yapay zekâ çalışmaz; onaydan sonra açılır ve kanıt bir kez yazılır", async () => {
    const d = await makeDemo({}, undefined, true);
    expect((await checkQuota(d.userId, "merge", 1, 1)).reason).toBe("demo_consent_required");
    await expect(reserveAiQuota(d.userId, "PRO", "USER", "summarize")).rejects.toMatchObject({ statusCode: 403 });
    expect((await demoEditorAccess(d.userId))!.allowed).toBe(false);
    expect((await getDemoView(d.userId))!.consentRequired).toBe(true);

    await Promise.all([acceptDemoConsent(d.userId, consent(false), ctx), acceptDemoConsent(d.userId, consent(false), ctx)]);
    expect((await checkQuota(d.userId, "merge", 1, 1)).allowed).toBe(true);
    const logs = await prisma.legalAcceptanceLog.findMany({ where: { userId: d.userId } });
    expect(logs.map((l) => l.kind).sort()).toEqual(["cookie_choice", "privacy_notice_read", "terms_and_privacy"]);
    expect(logs.every((l) => l.isDemo && l.via === "demo_first_login" && l.ip === "10.0.0.1")).toBe(true);
    expect(logs.find((l) => l.kind === "cookie_choice")!.version).toBe("analitik: hayır, hata izleme: evet, pazarlama: hayır");
    const user = await userOf(d.userId);
    expect(user.termsAcceptedAt).not.toBeNull();
    expect(user.marketingConsent).toBe(false);
    // İzin işaretlenmediyse İYS defterine hiçbir şey yazılmaz.
    expect(await prisma.marketingConsentLog.count({ where: { userId: d.userId } })).toBe(0);
    expect((await demo.listDemos()).find((x) => x.id === d.id)!.marketing).toEqual({ permission: "none", iys: null });
  });

  it("ticari ileti izni İYS yükleme listesine düşer ve panelde görünür", async () => {
    const d = await makeDemo({}, undefined, true);
    await acceptDemoConsent(d.userId, consent(true), ctx);
    const log = await prisma.marketingConsentLog.findFirstOrThrow({ where: { userId: d.userId } });
    expect(log).toMatchObject({ email: d.email, granted: true, source: "demo_first_login" });
    expect(log.consentText).toContain("haberdar olmak istiyorum");
    expect((await userOf(d.userId)).marketingConsent).toBe(true);
    expect((await readPendingBatch()).batch.map((r) => r.email)).toContain(d.email);
    expect((await demo.listDemos()).find((x) => x.id === d.id)!.marketing).toEqual({ permission: "granted", iys: "pending" });
    expect((await demo.getDemoDetail(d.id)).cookieChoice).toContain("hata izleme: evet");
  });

  it("yönetici, giriş yapmadan müşteriye çevirdiyse onay yine ilk girişte istenir", async () => {
    const d = await makeDemo({}, undefined, true);
    await demo.convertDemoByAdmin(d.id, "PRO", actor);
    expect(await getDemoView(d.userId)).toMatchObject({ status: "CONVERTED", consentRequired: true });
    await acceptDemoConsent(d.userId, consent(false), ctx);
    expect(await getDemoView(d.userId)).toBeNull();
  });
});

describe("bitiş hatırlatması", () => {
  const mailsTo = (to: string) => sentMails.filter((m) => m.to === to && m.subject.includes("yakında bitiyor"));

  it("kısa demoda hatırlatma sürenin ortasından erken gitmez", () => {
    const start = new Date("2026-01-01T00:00:00Z");
    expect(demoReminderDueAt(start, new Date(start.getTime() + 7 * DAY), 48).getTime()).toBe(start.getTime() + 5 * DAY);
    expect(demoReminderDueAt(start, new Date(start.getTime() + 24 * HOUR), 48).getTime()).toBe(start.getTime() + 12 * HOUR);
  });

  it("zamanı gelince bir kez gider; uzatılırsa yeni tarih için yeniden gider; tanıtım içermez", async () => {
    const d = await makeDemo();
    const end = d.account.endsAt!.getTime();
    await sendDueDemoReminders(new Date(end - 3 * DAY));
    expect(mailsTo(d.email)).toHaveLength(0);
    await Promise.all([sendDueDemoReminders(new Date(end - DAY)), sendDueDemoReminders(new Date(end - DAY))]);
    await sendDueDemoReminders(new Date(end - HOUR));
    expect(mailsTo(d.email)).toHaveLength(1);
    expect(mailsTo(d.email)[0]!.text).toContain("hesabınız silinmez; ücretsiz hesaba dönüşür");
    expect(mailsTo(d.email)[0]!.text.toLocaleLowerCase("tr")).not.toMatch(/indirim|kampanya|kupon/);
    expect((await accountOf(d.id)).reminderSentAt).not.toBeNull();

    await demo.applyDemoAction(d.id, { action: "extend", hours: 7 * 24 }, actor);
    const newEnd = (await accountOf(d.id)).endsAt!.getTime();
    await sendDueDemoReminders(new Date(newEnd - DAY));
    expect(mailsTo(d.email)).toHaveLength(2);
  });

  it("kapalıysa, durdurulduysa ya da bittiyse gitmez; gönderilemezse sonraki turda denenir", async () => {
    const off = await makeDemo({}, (c) => {
      c.reminder.enabled = false;
    });
    const paused = await makeDemo();
    await demo.applyDemoAction(paused.id, { action: "suspend" }, actor);
    const ended = await makeDemo();
    await demo.applyDemoAction(ended.id, { action: "end" }, actor);
    const retry = await makeDemo();
    const at = new Date(retry.account.endsAt!.getTime() - HOUR);
    failMail = true;
    await sendDueDemoReminders(at);
    failMail = false;
    expect((await accountOf(retry.id)).reminderSentFor).toBeNull();
    await sendDueDemoReminders(at);
    expect(mailsTo(retry.email)).toHaveLength(1);
    for (const d of [off, paused, ended]) expect(mailsTo(d.email)).toHaveLength(0);
  });
});

const retention = await import("../modules/demo/demo.retention.js");

describe("yönetici listesi: kaydı kaldırma ve biten kayıt sınırı", () => {
  const visibleIds = async () => (await demo.listDemos()).map((r) => r.id);

  it("süren kayıt kaldırılamaz; biten kayıt kaldırılınca listeden çıkar ama satırı ve geçmişi kalır", async () => {
    const running = await makeDemo();
    await expect(demo.hideDemoRecord(running.id, actor)).rejects.toMatchObject({ statusCode: 409 });
    expect(await visibleIds()).toContain(running.id);

    const done = await makeDemo();
    await demo.applyDemoAction(done.id, { action: "end" }, actor);
    expect(await visibleIds()).toContain(done.id);
    await demo.hideDemoRecord(done.id, actor);
    expect(await visibleIds()).not.toContain(done.id);
    const row = await accountOf(done.id);
    expect(row.listHiddenAt).not.toBeNull();
    expect(row.emailSnapshot).toBe(done.account.emailSnapshot); // satır silinmedi
  });

  it("silinen kayıt da kaldırılabilir", async () => {
    const d = await makeDemo();
    await demo.deleteDemo(d.id, actor);
    await demo.hideDemoRecord(d.id, actor);
    expect(await visibleIds()).not.toContain(d.id);
  });

  it("bitmiş kayıtların en yeni N tanesi kalır, yeni biten en eskinin yerini alır; süren kayıt hiç gizlenmez", async () => {
    const running = await makeDemo();
    const a = await makeDemo();
    const b = await makeDemo();
    const c = await makeDemo();
    const hour = 3_600_000;
    const base = Date.now();
    for (const [d, n] of [[a, 1], [b, 2], [c, 3]] as const) {
      await prisma.demoAccount.update({ where: { id: d.id }, data: { endedAt: new Date(base + n * hour) } });
    }
    await retention.trimFinishedDemoRecords(new Date(), 2);
    const ids = await visibleIds();
    expect(ids).toContain(running.id);
    expect(ids).toContain(c.id);
    expect(ids).toContain(b.id);
    expect(ids).not.toContain(a.id); // en eski bitmiş kayıt listeden kalktı

    // Yeni bir kayıt daha bitince en eskisi (b) onun yerini alır.
    const d4 = await makeDemo();
    await prisma.demoAccount.update({ where: { id: d4.id }, data: { endedAt: new Date(base + 4 * hour) } });
    await retention.trimFinishedDemoRecords(new Date(), 2);
    const after = await visibleIds();
    expect(after).toContain(d4.id);
    expect(after).toContain(c.id);
    expect(after).not.toContain(b.id);
    expect(after).toContain(running.id);
  });

  it("sınır ayarı güvenli aralığa çekilir ve kaydedilir", async () => {
    expect(await retention.getFinishedKeep()).toBe(50);
    expect(await retention.setFinishedKeep(2)).toBe(5);
    expect(await retention.setFinishedKeep(999999)).toBe(1000);
    expect(await retention.setFinishedKeep(80)).toBe(80);
    expect(await retention.getFinishedKeep()).toBe(80);
  });

  it("kaldırılan kayıtlar ayrı listede görünür; geri alınınca ana listeye döner, süren kayıt etkilenmez", async () => {
    const d = await makeDemo();
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    await demo.hideDemoRecord(d.id, actor);
    expect(await visibleIds()).not.toContain(d.id);
    const hidden = (await demo.listDemos(new Date(), { hidden: true })).map((r) => r.id);
    expect(hidden).toContain(d.id);

    await demo.restoreDemoRecord(d.id, actor);
    expect(await visibleIds()).toContain(d.id);
    expect((await demo.listDemos(new Date(), { hidden: true })).map((r) => r.id)).not.toContain(d.id);
  });

  it("liste doluysa en eski kayıt geri alınamaz ve nedeni söylenir", async () => {
    const old = await makeDemo();
    const fresh = await makeDemo();
    const base = Date.now();
    await prisma.demoAccount.update({ where: { id: old.id }, data: { endedAt: new Date(base - 5 * 3_600_000) } });
    await prisma.demoAccount.update({ where: { id: fresh.id }, data: { endedAt: new Date(base - 1 * 3_600_000) } });
    await demo.hideDemoRecord(old.id, actor);
    await retention.setFinishedKeep(5);
    const others = [] as string[];
    for (let i = 0; i < 5; i++) {
      const x = await makeDemo();
      await prisma.demoAccount.update({ where: { id: x.id }, data: { endedAt: new Date(base - i * 60_000) } });
      others.push(x.id);
    }
    await expect(demo.restoreDemoRecord(old.id, actor)).rejects.toMatchObject({ statusCode: 409 });
    expect((await accountOf(old.id)).listHiddenAt).not.toBeNull();
  });

  it("listeden kaldırılmış kayıt süre uzatılıp yeniden açılırsa ana listeye döner (süren demo gizli kalmaz)", async () => {
    const d = await makeDemo();
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    await demo.hideDemoRecord(d.id, actor);
    expect(await visibleIds()).not.toContain(d.id);
    await demo.applyDemoAction(d.id, { action: "extend", hours: 48 }, actor);
    expect(await visibleIds()).toContain(d.id);
    expect((await accountOf(d.id)).listHiddenAt).toBeNull();
  });

  it("silinen demonun e-postası 1 yıl sonra anonimleşir; süre dolmadan dokunulmaz; ikinci çalıştırma bir şey yapmaz", async () => {
    const d = await makeDemo();
    await demo.deleteDemo(d.id, actor);
    const day = 86_400_000;
    expect(await lifecycle.anonymizeDeletedDemoRecords(new Date(Date.now() + 300 * day))).toBe(0);
    expect((await accountOf(d.id)).emailSnapshot).toBe(d.account.emailSnapshot);
    expect(await lifecycle.anonymizeDeletedDemoRecords(new Date(Date.now() + 366 * day))).toBeGreaterThanOrEqual(1);
    const after = await accountOf(d.id);
    expect(after.emailSnapshot).toMatch(/@anonim\.invalid$/);
    expect(after.emailSnapshot).not.toContain(d.account.emailSnapshot.split("@")[0]!);
    expect(after.nameSnapshot).toBeNull();
    expect(await lifecycle.anonymizeDeletedDemoRecords(new Date(Date.now() + 400 * day))).toBe(0);
  });

  it("bitiş tarihi 1 yıldan uzağa alınamaz", async () => {
    const d = await makeDemo();
    await expect(
      demo.applyDemoAction(d.id, { action: "set-end", endsAt: new Date(Date.now() + 500 * 86_400_000) }, actor),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("yönetici dökümü: kayıt bilgisi ve sayaçlar gelir, şifre yoktur; kaldırılmış kayıt da indirilebilir", async () => {
    const d = await makeDemo();
    await demo.applyDemoAction(d.id, { action: "end" }, actor);
    await demo.hideDemoRecord(d.id, actor);
    const out = await demo.exportDemoRecord(d.id, actor);
    expect(await prisma.adminAuditLog.count({ where: { action: "demo.export" } })).toBeGreaterThan(0);
    expect(out.kind).toBe("DEMO_RECORD");
    expect(out.email).toBe(d.account.emailSnapshot);
    expect(out.status).toBe("ENDED");
    expect(out.endedAt).not.toBeNull();
    expect(JSON.stringify(out).toLowerCase()).not.toMatch(/hash|secret|token/);
    await expect(demo.exportDemoRecord("yok-boyle-id", actor)).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("e-posta dili", () => {
  const input = {
    fullName: "Jane Doe",
    email: "jane@example.test",
    password: "Sifre1234!x",
    plan: "PRO",
    startMode: "NOW" as const,
    startsAt: new Date("2026-12-06T10:00:00Z"),
    endsAt: new Date("2026-12-13T10:00:00Z"),
    durationHours: 168,
    firstLoginDeadline: null,
    forcePasswordChange: true,
  };

  it("varsayılan ve 'tr' Türkçe, birbirinin aynısıdır", () => {
    const a = renderDemoEmail({ ...input, paymentsOpen: true });
    const b = renderDemoEmail({ ...input, lang: "tr", paymentsOpen: true });
    expect(a).toEqual(b);
    expect(a.subject).toBe("PDF PLATFORM demo hesabınız hazır");
    expect(a.html).toContain('<html lang="tr">');
    expect(a.text).toContain("Bitiş: 13 Aralık 2026");
  });

  it("İngilizce davet: konu, adımlar, tarih, plan, ödeme açık/kapalı", () => {
    const open = renderDemoEmail({ ...input, lang: "en", paymentsOpen: true });
    const closed = renderDemoEmail({ ...input, lang: "en", paymentsOpen: false });
    expect(open.subject).toBe("Your PDF PLATFORM demo account is ready");
    expect(open.html).toContain('<html lang="en">');
    expect(open.text).toContain("Hello Jane Doe,");
    expect(open.text).toContain("Open pdfplatform.app in your web browser.");
    expect(open.text).toContain("Click the “Log in” button");
    expect(open.text).toContain("choose your new password");
    expect(open.text).toContain("Starts: 6 Dec 2026, 13:00");
    expect(open.text).toContain("Ends: 13 Dec 2026, 13:00");
    expect(open.text).toContain("Plan: Pro");
    expect(open.text).toContain("use the “Upgrade” button");
    expect(closed.text).toContain("please get in touch with us");
    expect(closed.text).not.toContain("“Upgrade” button");
    expect(open.text).not.toMatch(/Merhaba|Giriş|Şifre/);
    expect(open.html).toContain("Log in to my demo account");
  });

  it("İngilizce hatırlatma", () => {
    const m = renderDemoReminderEmail({ fullName: "Jane", endsAt: input.endsAt, paymentsOpen: false, lang: "en" });
    expect(m.subject).toBe("Your PDF PLATFORM demo ends soon");
    expect(m.text).toContain("End date: 13 Dec 2026, 13:00 (Istanbul time)");
    expect(m.text).toContain("not deleted");
  });

  it("uçtan uca: İngilizce seçilen demo İngilizce davet gönderir, kullanıcı dilini ve hatırlatmayı İngilizce yapar", async () => {
    const d = await makeDemo({ emailLanguage: "en" } as CreateOverrides);
    const invite = sentMails.find((m) => m.to === d.email)!;
    expect(invite.subject).toBe("Your PDF PLATFORM demo account is ready");
    expect(d.inviteText).toContain("How to get started");
    const user = await prisma.user.findUnique({ where: { id: d.userId } });
    expect(user?.preferredLanguage).toBe("en");
    const end = d.account.endsAt!.getTime();
    await sendDueDemoReminders(new Date(end - HOUR));
    expect(sentMails.some((m) => m.to === d.email && m.subject === "Your PDF PLATFORM demo ends soon")).toBe(true);
    const tr = await makeDemo();
    expect(sentMails.find((m) => m.to === tr.email)!.subject).toBe("PDF PLATFORM demo hesabınız hazır");
    expect((await prisma.user.findUnique({ where: { id: tr.userId } }))?.preferredLanguage).toBe("tr");
  });
});
