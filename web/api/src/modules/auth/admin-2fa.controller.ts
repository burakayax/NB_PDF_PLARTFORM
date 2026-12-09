import type { Request, Response } from "express";
import { HttpError } from "../../lib/http-error.js";
import { logger } from "../../lib/file-log.js";
import { logLoginAttempt } from "../../lib/app-logger.js";
import {
  ADMIN_2FA_COOKIE,
  proofHours,
  hasValidProof,
  isAdmin2faEnabled,
  maskEmail,
  sendAdminCode,
  verifyAdminCode,
  verifyPendingToken,
} from "./admin-2fa.service.js";
import { alertAdminAttempt, getCookieOptions, writeAdminSession } from "./auth.controller.js";
import { completeAdminLogin } from "./auth.service.js";
import { prisma } from "../../lib/prisma.js";

function requireAdminUser(request: Request) {
  const u = request.authUser;
  if (!u || u.role !== "ADMIN") throw new HttpError(403, "Admin access required.");
  return u;
}

/** GET /api/auth/admin-2fa/status → bu tarayıcı doğrulanmış mı? (Giriş ekranı değil; panelin güvenlik ağı.) */
export async function adminTwoFactorStatusController(request: Request, response: Response) {
  const u = requireAdminUser(request);
  const enabled = isAdmin2faEnabled();
  const proof = (request.cookies as Record<string, string> | undefined)?.[ADMIN_2FA_COOKIE];
  response.json({ enabled, verified: !enabled || hasValidProof(proof, u.id) });
}

/** POST /api/auth/admin-2fa/resend { pendingToken } → girişte bekleyen yöneticiye kodu yeniden yollar. */
export async function adminTwoFactorResendController(request: Request, response: Response) {
  const p = verifyPendingToken((request.body as { pendingToken?: unknown } | undefined)?.pendingToken);
  const user = await prisma.user.findUnique({ where: { id: p.userId }, select: { id: true, email: true } });
  if (!user) throw new HttpError(401, "Doğrulama oturumunun süresi doldu. Lütfen yeniden giriş yapın.");
  const r = await sendAdminCode(user, request.ip);
  logger.info("auth", "admin-2fa: kod yeniden gönderildi", { userId: user.id });
  response.json({ ok: true, email: maskEmail(user.email), ...r });
}

/**
 * POST /api/auth/admin-2fa/verify { pendingToken, code }
 * Kod doğruysa ASIL oturumu açar (erişim belirteci + yenileme çerezi) ve kanıt çerezini yazar.
 */
export async function adminTwoFactorVerifyController(request: Request, response: Response) {
  const body = (request.body ?? {}) as { pendingToken?: unknown; code?: unknown };
  const p = verifyPendingToken(body.pendingToken);
  let proof: string;
  try {
    proof = await verifyAdminCode(p.userId, typeof body.code === "string" ? body.code : "", p.rememberMe);
  } catch (error) {
    logger.warn("auth", "admin-2fa: yanlış/süresi geçmiş kod", { userId: p.userId, ip: request.ip });
    logLoginAttempt({ outcome: "failure", reason: "admin_2fa_bad_code", userId: p.userId, httpStatus: 400, ip: request.ip });
    alertAdminAttempt(request, "Yönetici girişinde yanlış veya süresi geçmiş doğrulama kodu girildi");
    throw error;
  }
  const ua = request.get("user-agent");
  const session = await completeAdminLogin(p.userId, p.rememberMe, {
    ip: request.ip,
    userAgent: typeof ua === "string" ? ua.slice(0, 500) : undefined,
  });
  response.cookie(ADMIN_2FA_COOKIE, proof, {
    ...getCookieOptions(),
    path: "/",
    maxAge: proofHours(p.rememberMe) * 60 * 60 * 1000,
  });
  logLoginAttempt({ outcome: "success", reason: "admin_2fa_ok", userId: p.userId, email: session.user.email, ip: request.ip });
  logger.info("auth", "admin-2fa: doğrulandı, oturum açıldı", { userId: p.userId });
  writeAdminSession(response, session);
}
