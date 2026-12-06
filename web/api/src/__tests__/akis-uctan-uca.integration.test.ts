/**
 * ÜYELİK → GİRİŞ → ŞİFRE SIFIRLAMA → ÖDEME/İPTAL → E-POSTA ÇIKIŞI: gerçek HTTP istekleriyle uçtan uca.
 * E-posta en alt katmanda sahtedir (yakalanır, dışarı çıkmaz); PayTR ve fatura servisi sahtedir; veritabanı geçici.
 */
import { createHmac } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const smtp = vi.hoisted(() => ({
  send: vi.fn(async (_m: { to: string; subject: string; text: string; html: string; headers?: Record<string, string> }) => ({})),
}));
vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail: smtp.send, verify: async () => true }) } }));
vi.mock("../lib/feature-switches.js", async (original) => ({
  ...(await original<Record<string, unknown>>()),
  invoicingPaused: vi.fn(async () => false),
  exportExemptionOpen: vi.fn(async () => false),
  foreignPaymentsOpen: vi.fn(async () => false),
}));

const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dbDir = mkdtempSync(join(tmpdir(), "nbpdf-akis-"));
Object.assign(process.env, {
  DATABASE_URL: `file:${join(dbDir, "akis.db").split(sep).join("/")}`,
  JWT_ACCESS_SECRET: "a".repeat(40),
  JWT_REFRESH_SECRET: "b".repeat(40),
  TRUST_PROXY: "true",
  PAYMENTS_PROVIDER: "paytr",
  PAYTR_MERCHANT_ID: "100000",
  PAYTR_MERCHANT_KEY: "test-key",
  PAYTR_MERCHANT_SALT: "test-salt",
  PAYTR_TEST_MODE: "true",
  INVOICE_DELAY_HOURS: "0",
  BILLING_ENCRYPTION_KEY: process.env.BILLING_ENCRYPTION_KEY || "a".repeat(64),
});
execFileSync(process.execPath, [join(apiRoot, "node_modules", "prisma", "build", "index.js"), "db", "push"], {
  cwd: apiRoot,
  env: process.env,
  stdio: "pipe",
});

const { prisma } = await import("../lib/prisma.js");
const { app } = await import("../app.js");
const { setSetting } = await import("../lib/site-config.service.js");
const { SITE_SETTING_KEYS } = await import("../lib/site-setting-keys.js");

let base = "";
let server: import("node:http").Server;
const paytrForms: Array<Record<string, string>> = [];
const refunds: Array<Record<string, string>> = [];
const realFetch = globalThis.fetch;

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  vi.stubGlobal("fetch", async (url: unknown, init?: RequestInit) => {
    const u = String(url);
    if (u.startsWith(base)) return realFetch(url as string, init);
    const reply = (body: unknown) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
    const form = () => Object.fromEntries(new URLSearchParams(String(init?.body ?? ""))) as Record<string, string>;
    if (u.includes("get-token")) {
      paytrForms.push(form());
      return reply({ status: "success", token: "tkn" });
    }
    if (u.includes("/odeme/iade")) {
      refunds.push(form());
      return reply({ status: "success" });
    }
    if (u.endsWith("/api/internal/invoice")) return reply({ success: true, invoice_id: "F-1", invoice_number: "NB1" });
    throw new Error(`beklenmeyen dış istek: ${u}`);
  });
});
afterAll(async () => {
  vi.unstubAllGlobals();
  server.close();
  await prisma.$disconnect();
  try {
    rmSync(dbDir, { recursive: true, force: true });
  } catch {
    /* Windows dosyayı kilitli tutabilir */
  }
});

let ipSeq = 1;
type J = Record<string, any>;
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await realFetch(`${base}${path}`, {
    method,
    redirect: "manual",
    headers: { "content-type": "application/json", "x-forwarded-for": headers["x-forwarded-for"] ?? `10.1.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`, ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json: J = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* html */
  }
  return { status: res.status, json, text, headers: res.headers };
}
const cookieOf = (r: { headers: Headers }) =>
  ((r.headers as any).getSetCookie?.() as string[] | undefined)?.map((c) => c.split(";")[0]).join("; ") ?? "";
const mails = () => smtp.send.mock.calls.map(([m]) => m);
const lastMail = (to: string) => [...mails()].reverse().find((m) => m.to === to);
const verifyMail = (to: string) => [...mails()].reverse().find((m) => m.to === to && /verify-email\?token=/.test(m.text))!;

const PW = "Sifre-12345!";
const reg = (email: string, extra: J = {}) =>
  call("POST", "/api/auth/register", {
    firstName: "Ada",
    lastName: "Test",
    email,
    password: PW,
    preferredLanguage: "tr",
    termsAccepted: true,
    privacyNoticeRead: true,
    ...extra,
  });

describe("üyelik ve giriş", () => {
  const email = "uye@example.com";
  let cookie = "";
  let access = "";

  it("zayıf parola ve eksik onay reddedilir (400, sade mesaj)", async () => {
    const weak = await reg("zayif@example.com", { password: "kisa" });
    expect(weak.status).toBe(400);
    const noTerms = await reg("zayif@example.com", { termsAccepted: false });
    expect(noTerms.status).toBe(400);
    expect(await prisma.user.count({ where: { email: "zayif@example.com" } })).toBe(0);
  });

  it("kayıt → doğrulama e-postası; doğrulamadan giriş yok; bağlantıyla doğrulanır; tekrar kayıt 409", async () => {
    const r = await reg(email);
    expect(r.status).toBe(201);
    const mail = verifyMail(email);
    expect(mail).toBeTruthy();
    const link = /https?:\/\/[^\s"<]+verify-email\?token=[^\s"<]+/.exec(mail.text + mail.html)![0].replace(/&amp;/g, "&");
    const early = await call("POST", "/api/auth/login", { email, password: PW });
    expect(early.status).toBe(403);
    const v = await realFetch(link.replace(/^https?:\/\/[^/]+/, base), { redirect: "manual" });
    expect([200, 302]).toContain(v.status);
    expect((await prisma.user.findUniqueOrThrow({ where: { email } })).isVerified).toBe(true);
    // aynı bağlantıya ikinci tıklama çökmemeli
    const again = await realFetch(link.replace(/^https?:\/\/[^/]+/, base), { redirect: "manual" });
    expect(again.status).toBeLessThan(500);
    expect((await reg(email)).status).toBe(409);
    // büyük harf/boşluklu aynı adres de aynı hesaptır
    expect((await reg("  UYE@Example.com ")).status).toBe(409);
  });

  it("giriş: yanlış parola 401, doğru parola jeton + yenileme çerezi verir; /me çalışır", async () => {
    expect((await call("POST", "/api/auth/login", { email, password: "Yanlis-12345!" })).status).toBe(401);
    const ok = await call("POST", "/api/auth/login", { email, password: PW, rememberMe: true });
    expect(ok.status).toBe(200);
    access = ok.json.accessToken;
    cookie = cookieOf(ok);
    expect(access).toBeTruthy();
    expect(cookie).toContain("=");
    const me = await call("GET", "/api/auth/me", undefined, { authorization: `Bearer ${access}` });
    expect(me.status).toBe(200);
  });

  it("yenileme: çerezle yeni jeton gelir; çıkıştan sonra hiçbir çerezle yenileme yapılamaz", async () => {
    const r1 = await call("POST", "/api/auth/refresh", {}, { cookie });
    expect(r1.status).toBe(200);
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    const c3 = cookieOf(login);
    const out = await call("POST", "/api/auth/logout", {}, { cookie: c3 });
    expect(out.status).toBeLessThan(300);
    expect((await call("POST", "/api/auth/refresh", {}, { cookie: c3 })).status).toBe(401);
  });

  it("eşzamanlı yenileme 5xx vermez", async () => {
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    const c = cookieOf(login);
    const rs = await Promise.all([call("POST", "/api/auth/refresh", {}, { cookie: c }), call("POST", "/api/auth/refresh", {}, { cookie: c })]);
    for (const r of rs) expect(r.status).toBeLessThan(500);
  });
});

describe("doğrulama bağlantısı", () => {
  it("güvenlik tarayıcısı bağlantıyı önceden açsa da kullanıcı hata görmez; geçersiz bağlantı Türkçe açıklanır", async () => {
    const email = "tarayici@example.com";
    expect((await reg(email)).status).toBe(201);
    const mail = verifyMail(email);
    const path = `/api/auth/verify-email?token=${/verify-email\?token=([\w-]+)/.exec(mail.text)![1]}`;
    const first = await realFetch(`${base}${path}`, { redirect: "manual" });
    const second = await realFetch(`${base}${path}`, { redirect: "manual" });
    expect(first.headers.get("location")).toContain("email_verified=1");
    expect(second.headers.get("location")).toContain("email_verified=1");
    const bad = await realFetch(`${base}/api/auth/verify-email?token=bozuk`, { redirect: "manual" });
    const loc = decodeURIComponent((bad.headers.get("location") ?? "").replaceAll("+", " "));
    expect(loc).toContain("Doğrulama bağlantısı geçersiz");
  });
});

describe("parola sıfırlama", () => {
  const email = "sifre@example.com";
  it("kod e-postayla gelir, doğrulanır, yeni parola çalışır, eski çalışmaz, kod ikinci kez kullanılamaz", async () => {
    expect((await reg(email)).status).toBe(201);
    await prisma.user.update({ where: { email }, data: { isVerified: true } });
    const req = await call("POST", "/api/auth/forgot-password/request", { email, preferredLanguage: "tr" });
    expect(req.status).toBe(200);
    // olmayan hesap aynı yanıtı verir (hesap sızdırmaz)
    const ghost = await call("POST", "/api/auth/forgot-password/request", { email: "yok@example.com", preferredLanguage: "tr" });
    expect(ghost.status).toBe(200);
    expect(ghost.json.message).toBe(req.json.message);
    expect(lastMail("yok@example.com")).toBeUndefined();
    const code = /\b(\d{6})\b/.exec(lastMail(email)!.text)![1];
    const wrong = await call("POST", "/api/auth/forgot-password/verify-code", { email, code: code === "000000" ? "111111" : "000000" });
    expect(wrong.status).toBeGreaterThanOrEqual(400);
    expect(wrong.status).toBeLessThan(500);
    const ver = await call("POST", "/api/auth/forgot-password/verify-code", { email, code });
    expect(ver.status).toBe(200);
    const resetToken = ver.json.resetToken ?? ver.json.token;
    const body = { email, resetToken, token: resetToken, newPassword: "Yeni-Sifre-9876!", password: "Yeni-Sifre-9876!" };
    const weak = await call("POST", "/api/auth/forgot-password/reset", { ...body, newPassword: "kisa", password: "kisa" });
    expect(weak.status).toBe(400);
    const done = await call("POST", "/api/auth/forgot-password/reset", body);
    expect(done.status).toBe(200);
    expect((await call("POST", "/api/auth/login", { email, password: PW })).status).toBe(401);
    expect((await call("POST", "/api/auth/login", { email, password: "Yeni-Sifre-9876!" })).status).toBe(200);
    const replay = await call("POST", "/api/auth/forgot-password/reset", body);
    expect(replay.status).toBeGreaterThanOrEqual(400);
  });
});

describe("ödeme → iptal/iade (HTTP)", () => {
  const email = "odeme@example.com";
  let access = "";
  let userId = "";

  it("giriş yapmadan ödeme başlatılamaz; planlar herkese açıktır", async () => {
    expect((await call("POST", "/api/payments/initialize", { planId: "PRO", billingCycle: "MONTHLY", currency: "TRY" })).status).toBe(401);
    expect((await call("GET", "/api/subscription/plans")).status).toBe(200);
  });

  it("PRO aylık: başlat → imzalı bildirim → plan açılır; çift bildirim tek ödeme; 7 gün içinde çift tıklamalı iptal tek iade", async () => {
    expect((await reg(email)).status).toBe(201);
    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true,
        phone: "05321112233",
        billingAddressLine: "Örnek Mahallesi Deneme Sokak No 5",
        billingDistrict: "Kadıköy",
        city: "İstanbul",
        billingCountryCode: "TR",
        distanceSalesConsentedAt: new Date(),
        withdrawalWaivedAt: new Date(),
        guardianDeclaredAt: new Date(),
      },
    });
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    access = login.json.accessToken;
    userId = login.json.user?.id ?? (await prisma.user.findUniqueOrThrow({ where: { email } })).id;
    const auth = { authorization: `Bearer ${access}` };

    await setSetting(SITE_SETTING_KEYS.GLOBAL_FLAGS, { featureFlags: { paymentsDisabled: false } });
    const init = await call("POST", "/api/payments/initialize", { planId: "PRO", billingCycle: "MONTHLY", currency: "TRY", termsAccepted: true, noRefundAccepted: true, documentVersion: "2026-12-01" }, auth);
    expect(init.status).toBe(200);
    const form = paytrForms.at(-1)!;
    const mk = () => ({
      merchant_oid: form.merchant_oid,
      status: "success",
      total_amount: form.payment_amount,
      payment_amount: form.payment_amount,
      hash: createHmac("sha256", "test-key").update(`${form.merchant_oid}test-saltsuccess${form.payment_amount}`).digest("base64"),
      test_mode: "1",
      currency: "TL",
    });
    const notify = () =>
      realFetch(`${base}/api/payment/paytr-notify`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(mk()).toString(),
      }).then(async (r) => ({ status: r.status, text: await r.text() }));
    // eşzamanlı çift bildirim
    const [n1, n2] = await Promise.all([notify(), notify()]);
    expect(n1.text).toBe("OK");
    expect(n2.text).toBe("OK");
    const u = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(u.plan).toBe("PRO");
    expect(await prisma.paymentCheckout.count({ where: { userId, status: "completed" } })).toBe(1);

    // eşzamanlı çift iptal tıklaması
    const [c1, c2] = await Promise.all([
      call("POST", "/api/subscription/cancel", {}, auth),
      call("POST", "/api/subscription/cancel", {}, auth),
    ]);
    expect(c1.status).toBeLessThan(500);
    expect(c2.status).toBeLessThan(500);
    expect(refunds.length).toBe(1);
    expect((await prisma.user.findUniqueOrThrow({ where: { email } })).plan).toBe("FREE");
    // iadeden sonra tekrar tıklama yeni iade doğurmaz
    const c3 = await call("POST", "/api/subscription/cancel", {}, auth);
    expect(c3.status).toBeLessThan(500);
    expect(refunds.length).toBe(1);
  });
});

describe("kupon (HTTP)", () => {
  const email = "kupon@example.com";
  const consent = { termsAccepted: true, noRefundAccepted: true, documentVersion: "2026-12-01" };
  it("indirim PayTR tutarına işler; tek kullanımlık kupon ödemeden sonra ikinci kez geçmez; süresi geçmiş ve olmayan kupon sade Türkçe hata verir", async () => {
    expect((await reg(email)).status).toBe(201);
    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true,
        phone: "05321112244",
        billingAddressLine: "Örnek Mahallesi Deneme Sokak No 5",
        billingDistrict: "Kadıköy",
        city: "İstanbul",
        billingCountryCode: "TR",
        distanceSalesConsentedAt: new Date(),
        withdrawalWaivedAt: new Date(),
        guardianDeclaredAt: new Date(),
      },
    });
    await setSetting(SITE_SETTING_KEYS.GLOBAL_FLAGS, { featureFlags: { paymentsDisabled: false } });
    const coupon = await prisma.coupon.create({ data: { code: "INDIRIM50", discountPercent: 50, usageLimitPerUser: 1 } });
    await prisma.coupon.create({ data: { code: "ESKI10", discountPercent: 10, expiresAt: new Date(Date.now() - 86_400_000) } });
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    const auth = { authorization: `Bearer ${login.json.accessToken}` };
    const init = (couponCode?: string) =>
      call("POST", "/api/payments/initialize", { planId: "PRO", billingCycle: "MONTHLY", currency: "TRY", couponCode, ...consent }, auth);

    const full = await init();
    expect(full.status).toBe(200);
    const fullAmount = Number(paytrForms.at(-1)!.payment_amount);
    const half = await init(" indirim50 ");
    expect(half.status).toBe(200);
    const form = paytrForms.at(-1)!;
    expect(Number(form.payment_amount)).toBeLessThan(fullAmount * 0.6);
    expect(Number(form.payment_amount)).toBeGreaterThan(fullAmount * 0.4);

    for (const bad of ["YOKBOYLE", "ESKI10"]) {
      const r = await init(bad);
      expect(r.status).toBe(400);
      expect(r.json.message).toMatch(/promosyon/i);
    }

    const hash = createHmac("sha256", "test-key").update(`${form.merchant_oid}test-saltsuccess${form.payment_amount}`).digest("base64");
    await realFetch(`${base}/api/payment/paytr-notify`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ merchant_oid: form.merchant_oid!, status: "success", total_amount: form.payment_amount!, payment_amount: form.payment_amount!, hash, test_mode: "1", currency: "TL" }).toString(),
    });
    expect(await prisma.couponUse.count({ where: { couponId: coupon.id } })).toBe(1);
    const again = await init("INDIRIM50");
    expect(again.status).toBe(400);
    expect(again.json.message).toMatch(/limit/i);
  });
});

describe("günlük hak (eşzamanlı)", () => {
  it("ücretsiz üye: 8 eşzamanlı işlem isteğinde yalnız günlük sınır kadarı geçer, sayaç aşılmaz", async () => {
    const email = "hak@example.com";
    expect((await reg(email)).status).toBe(201);
    await prisma.user.update({ where: { email }, data: { isVerified: true } });
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    const auth = { authorization: `Bearer ${login.json.accessToken}` };
    const rs = await Promise.all(
      Array.from({ length: 8 }, () => call("POST", "/api/entitlement/consume", { toolId: "merge", fileCount: 1, totalSizeMB: 1 }, auth)),
    );
    for (const r of rs) expect(r.status).toBeLessThan(500);
    const allowed = rs.filter((r) => r.json.allowed === true).length;
    expect(allowed).toBe(3);
    const last = rs.find((r) => r.json.allowed === false)!;
    expect(last.json.reason).toBeTruthy();
    const u = await prisma.user.findUniqueOrThrow({ where: { email } });
    const daily = await prisma.dailyUsage.findMany({ where: { userId: u.id } });
    expect(daily.reduce((n, d) => n + d.count, 0)).toBeLessThanOrEqual(3);
  });
});

describe("7 günden sonra iptal", () => {
  it("iade yapılmaz, plan dönem sonuna kadar sürer, tekrar tıklama sorun çıkarmaz", async () => {
    const email = "gec@example.com";
    expect((await reg(email)).status).toBe(201);
    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true,
        phone: "05321112255",
        billingAddressLine: "Örnek Mahallesi Deneme Sokak No 5",
        billingDistrict: "Kadıköy",
        city: "İstanbul",
        billingCountryCode: "TR",
        distanceSalesConsentedAt: new Date(),
        withdrawalWaivedAt: new Date(),
        guardianDeclaredAt: new Date(),
      },
    });
    await setSetting(SITE_SETTING_KEYS.GLOBAL_FLAGS, { featureFlags: { paymentsDisabled: false } });
    const login = await call("POST", "/api/auth/login", { email, password: PW });
    const auth = { authorization: `Bearer ${login.json.accessToken}` };
    const init = await call("POST", "/api/payments/initialize", { planId: "PRO", billingCycle: "MONTHLY", currency: "TRY", termsAccepted: true, noRefundAccepted: true, documentVersion: "2026-12-01" }, auth);
    expect(init.status).toBe(200);
    const form = paytrForms.at(-1)!;
    const hash = createHmac("sha256", "test-key").update(`${form.merchant_oid}test-saltsuccess${form.payment_amount}`).digest("base64");
    await realFetch(`${base}/api/payment/paytr-notify`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ merchant_oid: form.merchant_oid!, status: "success", total_amount: form.payment_amount!, payment_amount: form.payment_amount!, hash, test_mode: "1", currency: "TL" }).toString(),
    });
    const u = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(u.plan).toBe("PRO");
    await prisma.paymentCheckout.updateMany({ where: { userId: u.id, status: "completed" }, data: { completedAt: new Date(Date.now() - 8 * 86_400_000) } });
    const before = refunds.length;
    const rs = await Promise.all([call("POST", "/api/subscription/cancel", {}, auth), call("POST", "/api/subscription/cancel", {}, auth)]);
    for (const r of rs) expect(r.status).toBeLessThan(500);
    expect(refunds.length).toBe(before);
    expect((await prisma.user.findUniqueOrThrow({ where: { email } })).plan).toBe("PRO");
    const st = await call("GET", "/api/subscription/status", undefined, auth);
    expect(st.status).toBe(200);
  });
});

describe("e-posta çıkışı (abonelikten çık)", () => {
  it("geçersiz belirteç 5xx vermez", async () => {
    expect((await call("GET", "/api/email/unsubscribe?token=bozuk")).status).toBeLessThan(500);
    const badPost = await realFetch(`${base}/api/email/unsubscribe?token=bozuk`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click",
    });
    expect(badPost.status).toBeLessThan(500);
  });

  it("yaşam döngüsü e-postası: izinsiz gitmez; izinliye başlıklı gider; tek tık çıkış çalışır; çıkınca bir daha gitmez", async () => {
    const { sendLifecycleEmail } = await import("../lib/email-service.js");
    const email = "pazar@example.com";
    expect((await reg(email)).status).toBe(201);
    const u = await prisma.user.findUniqueOrThrow({ where: { email } });
    const send = () => sendLifecycleEmail(email, { name: "Ada", userId: u.id, stage: "tips", ctaUrl: "", locale: "tr" });
    const { writeSenderIdentity } = await import("../modules/email/sender-identity.service.js");
    await writeSenderIdentity({ entityType: "sole", legalName: "Deneme Kişi", taxNo: "1234567890", contactEmail: "iletisim@example.test", postalAddress: "Örnek Mah. Deneme Sok. 1 İstanbul" });
    const before = mails().length;
    await expect(send()).rejects.toBeTruthy();
    expect(mails().length).toBe(before);

    await prisma.user.update({ where: { id: u.id }, data: { marketingConsent: true, isVerified: true } });
    await send();
    const m = lastMail(email)!;
    expect(m.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    const url = /<([^>]+)>/.exec(m.headers!["List-Unsubscribe"]!)![1]!;
    expect(m.html).toContain("token=");
    const path = url.replace(/^https?:\/\/[^/]+/, "");
    // tek tık (POST) iki kez: ikincisi de hata vermez
    for (let i = 0; i < 2; i++) {
      const r = await realFetch(`${base}${path}`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      });
      expect(r.status).toBe(200);
    }
    expect((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).marketingConsent).toBe(false);
    expect(await prisma.marketingConsentLog.count({ where: { userId: u.id, granted: false } })).toBe(1);
    const after = mails().length;
    await expect(send()).rejects.toBeTruthy();
    expect(mails().length).toBe(after);
  });
});
