import crypto from "node:crypto";
import { isIP } from "node:net";
import { escapeHtml } from "../../lib/email-html.js";
import { logger } from "../../lib/file-log.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { HttpError } from "../../lib/http-error.js";
import { sendMail } from "../../lib/mailer.js";
import { getSettingDirect, setSetting } from "../../lib/site-config.service.js";

/**
 * YÖNETİCİ İKİNCİ DOĞRULAMA (e-posta kodu) — HESABA GİRİŞİN PARÇASI.
 *
 * ADMIN hesabı için ilk adım (Google / şifre) geçilince OTURUM AÇILMAZ: kısa ömürlü "bekleyen doğrulama"
 * belirteci verilir, kod e-postaya gider; kod doğrulanınca asıl oturum (erişim belirteci + yenileme çerezi) verilir.
 * Yenileme (refresh) de bu tarayıcının "kod doğrulandı" kanıt çerezi olmadan çalışmaz (HttpOnly çerez, 7 gün).
 *
 * Güvenlik özellikleri:
 *  - Kod 6 haneli, kriptografik rastgele; veritabanında DÜZ METİN SAKLANMAZ — sunucu sırrıyla HMAC'lenmiş özeti tutulur.
 *  - 10 dakika geçerli, TEK KULLANIMLIK, en fazla 5 yanlış denemede iptal olur.
 *  - Yeni kod isteme: 60 sn bekleme + saatte en çok 5; yeni kod eskisini iptal eder.
 *  - Karşılaştırma sabit zamanlıdır (timingSafeEqual).
 *  - Kanıt çerezi imzalıdır ve YALNIZ o yöneticinin kimliğine bağlıdır; kod e-postada ve DB'de kanıt olarak kullanılamaz.
 */

export const ADMIN_2FA_COOKIE = "nb_admin_2fa";
/** Kanıt çerezi ömrü: yönetici oturumu yenilenirken (refresh) de aranır; süre dolunca kod yeniden istenir. */
export const ADMIN_2FA_PROOF_HOURS = 24 * 7;
/** "Beni hatırla" yoksa kanıt kısa ömürlüdür. */
export const ADMIN_2FA_PROOF_HOURS_SHORT = 12;
export const proofHours = (rememberMe: boolean) => (rememberMe ? ADMIN_2FA_PROOF_HOURS : ADMIN_2FA_PROOF_HOURS_SHORT);
const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;
export const MAX_ATTEMPTS = 5;

type CodeRecord = { hash: string; expiresAt: number; attempts: number; sentAt: number; sends: number[] };

const key = (userId: string) => `admin2fa.code.${userId}`;

/** Acil durum anahtarı: e-posta sistemi bozulursa Render'da ADMIN_2FA_DISABLED=true yapılır. */
export function isAdmin2faEnabled(): boolean {
  return (process.env.ADMIN_2FA_DISABLED ?? "").trim().toLowerCase() !== "true";
}

function hmacKey(): string {
  return crypto.createHash("sha256").update(`admin2fa:${env.JWT_REFRESH_SECRET}`).digest("hex");
}

function hashCode(userId: string, code: string): string {
  return crypto.createHmac("sha256", hmacKey()).update(`${userId}:${code}`).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function readRecord(userId: string): Promise<CodeRecord | null> {
  const raw = await getSettingDirect(key(userId));
  if (!raw || typeof raw !== "object") return null;
  return raw as CodeRecord;
}

/** Aynı yönetici için kod gönderme/doğrulama işlemleri sırayla çalışır (eşzamanlı denemeyle 5 sınırı aşılamaz). */
const locks = new Map<string, Promise<unknown>>();
function withLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(userId) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  const tail = next.then(
    () => undefined,
    () => undefined,
  );
  locks.set(userId, tail);
  void tail.then(() => {
    if (locks.get(userId) === tail) locks.delete(userId);
  });
  return next;
}

export function sendAdminCode(user: { id: string; email: string }, ip?: string): Promise<{ cooldownSeconds: number }> {
  return withLock(user.id, () => sendAdminCodeUnlocked(user, ip));
}

async function sendAdminCodeUnlocked(user: { id: string; email: string }, ip?: string): Promise<{ cooldownSeconds: number }> {
  const now = Date.now();
  const prev = await readRecord(user.id);
  const sends = (prev?.sends ?? []).filter((t) => now - t < 60 * 60 * 1000);
  if (prev && now - prev.sentAt < RESEND_COOLDOWN_MS) {
    throw new HttpError(429, `Yeni kod için ${Math.ceil((RESEND_COOLDOWN_MS - (now - prev.sentAt)) / 1000)} saniye bekleyin.`);
  }
  if (sends.length >= MAX_SENDS_PER_HOUR) {
    throw new HttpError(429, "Bu saat içinde çok fazla kod istendi. Lütfen daha sonra tekrar deneyin.");
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const record: CodeRecord = {
    hash: hashCode(user.id, code),
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    sentAt: now,
    sends: [...sends, now],
  };
  await setSetting(key(user.id), record);

  const saat = new Date(now).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  const text =
    `Yönetim paneli doğrulama kodunuz: ${code}\n\nKod 10 dakika geçerlidir ve tek kullanımlıktır.\n` +
    `İstek: ${saat}${ip ? ` · IP ${ip}` : ""}\n\n` +
    `Bu isteği siz yapmadıysanız kodu kimseyle paylaşmayın ve Google hesabınızın güvenliğini kontrol edin.`;
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">` +
    `<h2 style="margin:0 0 12px">Yönetim paneli doğrulama kodu</h2>` +
    `<p style="font-size:34px;letter-spacing:8px;font-weight:700;margin:16px 0">${code}</p>` +
    `<p style="margin:0 0 8px">Kod <b>10 dakika</b> geçerlidir ve tek kullanımlıktır.</p>` +
    `<p style="margin:0 0 8px;color:#475569;font-size:13px">İstek: ${saat}${ip ? ` · IP ${ip}` : ""}</p>` +
    `<p style="margin:16px 0 0;color:#b45309;font-size:13px">Bu isteği siz yapmadıysanız kodu kimseyle paylaşmayın ve Google hesabınızın güvenliğini kontrol edin.</p></div>`;
  try {
    await sendMail({ to: user.email, subject: "Yönetim paneli doğrulama kodu", html, text });
  } catch {
    await setSetting(key(user.id), { ...record, expiresAt: 0 });
    throw new HttpError(503, "Kod e-postası gönderilemedi. Lütfen biraz sonra tekrar deneyin.");
  }
  return { cooldownSeconds: RESEND_COOLDOWN_MS / 1000 };
}

/** Kod doğruysa imzalı kanıt döner; yanlış/süresi geçmiş/tükenmişse HttpError. */
export function verifyAdminCode(userId: string, rawCode: string, rememberMe = true): Promise<string> {
  return withLock(userId, () => verifyAdminCodeUnlocked(userId, rawCode, rememberMe));
}

async function verifyAdminCodeUnlocked(userId: string, rawCode: string, rememberMe: boolean): Promise<string> {
  const generic = () => new HttpError(400, "Kod hatalı veya süresi dolmuş.");
  const digits = String(rawCode ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(digits)) throw generic();

  const rec = await readRecord(userId);
  if (!rec || rec.expiresAt <= Date.now() || rec.attempts >= MAX_ATTEMPTS) throw generic();

  if (!safeEqualHex(hashCode(userId, digits), rec.hash)) {
    const attempts = rec.attempts + 1;
    // Son denemede kodu tamamen iptal et: tahminle ilerlenemez.
    await setSetting(key(userId), attempts >= MAX_ATTEMPTS ? { ...rec, attempts, expiresAt: 0 } : { ...rec, attempts });
    throw generic();
  }

  // Tek kullanımlık: doğrulanınca hemen iptal.
  await setSetting(key(userId), { ...rec, expiresAt: 0, attempts: MAX_ATTEMPTS });
  return signProof(userId, proofHours(rememberMe));
}

function proofSecret(): string {
  // ":proof2": eski (kod-öncesi dönem) kanıt çerezleri geçersiz sayılsın.
  return `${hmacKey()}:proof2`;
}

export function signProof(userId: string, hours: number = ADMIN_2FA_PROOF_HOURS): string {
  return jwt.sign({ typ: "admin2fa" }, proofSecret(), { subject: userId, expiresIn: `${hours}h` });
}

/** Çerezdeki kanıt bu yöneticiye ait ve süresi dolmamış mı? */
export function hasValidProof(token: string | undefined, userId: string): boolean {
  if (!token) return false;
  try {
    const d = jwt.verify(token, proofSecret()) as jwt.JwtPayload;
    return d.typ === "admin2fa" && d.sub === userId;
  } catch {
    return false;
  }
}

// ─── Bekleyen doğrulama belirteci (oturum DEĞİLDİR; yalnız kodu doğrulama ucunda işe yarar) ───

const PENDING_TTL = "10m";

export type PendingAdminLogin = { userId: string; rememberMe: boolean };

export function signPendingToken(p: PendingAdminLogin): string {
  return jwt.sign({ typ: "admin2fa-pending", rm: p.rememberMe ? 1 : 0 }, `${hmacKey()}:pending`, {
    subject: p.userId,
    expiresIn: PENDING_TTL,
  });
}

export function verifyPendingToken(token: unknown): PendingAdminLogin {
  try {
    if (typeof token !== "string" || token.length < 20 || token.length > 2000) throw new Error("bad");
    const d = jwt.verify(token, `${hmacKey()}:pending`) as jwt.JwtPayload;
    if (d.typ !== "admin2fa-pending" || typeof d.sub !== "string") throw new Error("bad");
    return { userId: d.sub, rememberMe: d.rm === 1 };
  } catch {
    throw new HttpError(401, "Doğrulama oturumunun süresi doldu. Lütfen yeniden giriş yapın.");
  }
}

/** Kodu yollar; bekleme/saatlik sınır dolduysa yenisini yollamaz ama bekleyen belirteç yine verilir (eski kod geçerli). */
export async function startAdminChallenge(
  user: { id: string; email: string },
  rememberMe: boolean,
  ip?: string,
): Promise<{ pendingToken: string; cooldownSeconds: number; sent: boolean }> {
  let cooldownSeconds = RESEND_COOLDOWN_MS / 1000;
  let sent = true;
  try {
    ({ cooldownSeconds } = await sendAdminCode(user, ip));
  } catch (e) {
    if (e instanceof HttpError && e.statusCode === 429) sent = false;
    else throw e;
  }
  return { pendingToken: signPendingToken({ userId: user.id, rememberMe }), cooldownSeconds, sent };
}

/** "ab***@gmail.com" */
export function maskEmail(email: string): string {
  const [l = "", d = ""] = email.split("@");
  return `${l.slice(0, 2)}***@${d}`;
}

// ─── Şüpheli giriş bildirimi (yönetici e-postasına; aynı IP için 15 dk'da en çok 1) ───

const ALERT_WINDOW_MS = 15 * 60 * 1000;
const alertedAt = new Map<string, number>();
const ALERT_GLOBAL_KEY = "admin2fa.alerts.global";
const MAX_ALERTS_PER_HOUR = 5;

export function _resetAdminAlerts(): void {
  alertedAt.clear();
}

export async function notifyAdminSuspicious(opts: {
  reason: string;
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
  to: string;
}): Promise<boolean> {
  const now = Date.now();
  const rawIp = (opts.ip ?? "").replace(/^::ffff:/, "");
  const ip = isIP(rawIp) ? rawIp : "";
  const ipKey = ip || "unknown";
  const last = alertedAt.get(ipKey);
  if (last !== undefined && now - last < ALERT_WINDOW_MS) return false;
  if (alertedAt.size > 5000) for (const [k, t] of alertedAt) if (now - t > ALERT_WINDOW_MS) alertedAt.delete(k);
  alertedAt.set(ipKey, now);

  // GLOBAL tavan (veritabanında tutulur; yeniden başlatma/çoklu örnek sayacı sıfırlamaz): saatte en çok 5 uyarı e-postası.
  // Aşılırsa e-posta yerine yalnız günlüğe yazılır. Bu sayaç kod e-postalarının kendi sayacından AYRIDIR.
  try {
    const rec = (await getSettingDirect(ALERT_GLOBAL_KEY)) as { times?: number[] } | null;
    const times = (rec?.times ?? []).filter((t) => typeof t === "number" && now - t < 60 * 60 * 1000);
    if (times.length >= MAX_ALERTS_PER_HOUR) {
      logger.warn("auth", "admin-2fa: şüpheli giriş uyarısı saatlik tavan nedeniyle e-postasız (yalnız günlük)", { reason: opts.reason, ip: ipKey });
      return false;
    }
    await setSetting(ALERT_GLOBAL_KEY, { times: [...times, now] });
  } catch {
    logger.warn("auth", "admin-2fa: uyarı sayacı okunamadı; e-posta gönderilmedi", { reason: opts.reason, ip: ipKey });
    return false;
  }

  const h = (n: string) => {
    const v = opts.headers?.[n];
    const x = (Array.isArray(v) ? v[0] : v) ?? "";
    // Yalnız harf, boşluk, tire; en çok 40 karakter (başlıklar kullanıcı denetimindedir).
    return typeof x === "string" && /^[\p{L} -]{1,40}$/u.test(x.trim()) ? x.trim() : "";
  };
  const place = escapeHtml([h("cf-ipcity"), h("cf-ipcountry")].filter(Boolean).join(", "));
  const ipShown = escapeHtml(ip || "bilinmiyor");
  const reason = escapeHtml(opts.reason.slice(0, 200));
  const saat = new Date(now).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  const text =
    `Yönetici hesabınıza şüpheli bir giriş denemesi yapıldı.

Ne oldu: ${reason}
Zaman: ${saat}
` +
    `IP: ${ipShown}${place ? `
Tahmini yer: ${place}` : ""}

` +
    `Bu siz değilseniz Google hesabınızın güvenliğini kontrol edin. Aynı adresten 15 dakika içinde yeni bildirim gönderilmez.`;
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#0f172a">` +
    `<h2 style="margin:0 0 12px">Yönetici hesabına şüpheli giriş denemesi</h2>` +
    `<p style="margin:0 0 6px"><b>Ne oldu:</b> ${reason}</p>` +
    `<p style="margin:0 0 6px"><b>Zaman:</b> ${saat}</p>` +
    `<p style="margin:0 0 6px"><b>IP:</b> ${ipShown}${place ? ` · ${place}` : ""}</p>` +
    `<p style="margin:16px 0 0;color:#b45309;font-size:13px">Bu siz değilseniz Google hesabınızın güvenliğini kontrol edin. Aynı adresten 15 dakika içinde yeni bildirim gönderilmez.</p></div>`;
  try {
    await sendMail({ to: opts.to, subject: "Yönetici hesabına şüpheli giriş denemesi", html, text });
    return true;
  } catch {
    return false;
  }
}

/** Şifreyle yönetici girişi: yalnız geliştirme/test; üretimde bayrak YOK SAYILIR. */
export function adminPasswordLoginAllowed(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return (process.env.ADMIN_PASSWORD_LOGIN_ENABLED ?? "").trim().toLowerCase() === "true";
}
