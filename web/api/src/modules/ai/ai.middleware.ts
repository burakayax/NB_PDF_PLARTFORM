import type { Request, Response, NextFunction } from "express";
import { isAiConfigured, isAiEnabledByFlag } from "./ai.service.js";
import { prisma } from "../../lib/prisma.js";
import { demoStatusMessage, loadDemoContext } from "../demo/demo.state.js";
import { releasedDemoPlan } from "../demo/demo.release.js";

/**
 * AI uçları için erişim koruması:
 *  1) Anahtar yok / global kill-switch kapalı → 503 (kimse kullanamaz, maliyet yok).
 *  2) Ücretli plan (STARTER/PLUS/PRO/BUSINESS) veya ADMIN → izin. Aylık AI kotası
 *     plana göre farklıdır (aiLimitForPlan); kota bitince controller 429 döner.
 *  3) Değilse: satın alınmış bonus kredisi (pay-per-use) varsa yine izin.
 *  4) Hiçbiri yoksa → 403.
 */
export async function requireAiAccess(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const unavailable = () => {
    res.status(503).json({ error: "ai_unavailable", message: "AI özelliği şu an kullanılamıyor." });
  };
  if (!isAiConfigured()) {
    unavailable();
    return;
  }
  const u = req.authUser;
  // DEMO: erişimi paket değil demo ayarı belirler (araç bazındaki izin hak düşülürken denetlenir).
  if (u && u.role !== "ADMIN") {
    const demo = await loadDemoContext(u.id);
    if (demo) {
      if (demo.status === "ACTIVE" && demo.config.ai.enabled && demo.config.ai.tools.length > 0) {
        next();
        return;
      }
      res.status(403).json({
        error: "demo_blocked",
        message:
          demo.status === "ACTIVE"
            ? "Yapay zekâ araçları demo hesabınızda kapalı."
            : demoStatusMessage(demo.status, demo.account),
      });
      return;
    }
  }
  // Genel anahtar demodan SONRA bakılır: yapay zekâ sitede kapalıyken de demoya verilebilir.
  if (!(await isAiEnabledByFlag())) {
    unavailable();
    return;
  }
  // Demodan ücretsize dönen kullanıcı: oturum anahtarındaki eski paket geçerli sayılmaz.
  if (u && u.role !== "ADMIN") {
    const releasedPlan = await releasedDemoPlan(u.id);
    if (releasedPlan) u.plan = releasedPlan;
  }
  // Ücretli tüm planlar AI'a erişir (aylık kota plana göre; STARTER/PLUS az, PRO/BUSINESS çok).
  const paidPlans = ["STARTER", "PLUS", "PRO", "BUSINESS"];
  let allowed = !!u && (u.role === "ADMIN" || paidPlans.includes(u.plan));
  if (!allowed && u) {
    // Pay-per-use: abone olmayan ama kredi satın almış kullanıcı da AI kullanabilir.
    const row = await prisma.user.findUnique({ where: { id: u.id }, select: { bonusAiCredits: true } });
    if ((row?.bonusAiCredits ?? 0) > 0) allowed = true;
  }
  if (!allowed) {
    res.status(403).json({
      error: "pro_required",
      message: "Yapay zekâ özellikleri için Başlangıç ve üzeri bir plan ya da işlem kredisi gerekir.",
    });
    return;
  }
  next();
}
