import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { demoStateDenial } from "../demo/demo.guard.js";
import { releasedDemoPlan } from "../demo/demo.release.js";
import { loadDemoContext } from "../demo/demo.state.js";
import { hasAiQuota } from "./ai.quota.js";

/**
 * PDF'ten bilgi silme (PDF API `/api/redact-pdf`) KİMLERE AÇIK?
 *
 *  1. Yapay zekâ hakkı KALAN üye (aylık hak ya da kredi; yönetici sınırsız).
 *  2. DAHİL GİZLEME: "yapay zekâ ile bul" için düşülen 1 hak, O BELGENİN bir kez gizlenmesini de kapsar.
 *     Böylece son hakkıyla arama yapan üye işini bitirebilir; başka belgede ya da ikinci kez kullanamaz.
 * Hak bittiyse bunun dışında aracın sunucuda çalışan bu adımı da kapalıdır. Misafir buraya gelemez.
 *
 * Kayıtlar istek defterinde (AiRequestLog, 0 birim) tutulur: "pass" = dahil gizleme tanındı,
 * "use" = kullanıldı. "use" kaydının kimliği "pass" kimliğinden türetilir; aynı hak iki kez harcanamaz.
 */
export const PASS_OP = "redact-pass";
export const USE_OP = "redact-use";
/** İstek defterini sayan raporlar bu satırları yapay zekâ isteği saymasın. */
export const BOOKKEEPING_OPS = [PASS_OP, USE_OP];
export const PASS_TTL_MS = 24 * 60 * 60 * 1000;
export const NO_AI_RIGHT_MESSAGE = "Yapay zekâ hakkınız bitti. Gizlemek için ek kredi ya da hakkı olan bir plan gerekir.";

type User = { id: string; plan: string; role: string };

export const isDocSha = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);

const useId = (passId: string) => `ru_${passId}`;

/** Başarılı yapay zekâ aramasından sonra çağrılır. Hatası aramayı bozmaz. */
export async function grantRedactPass(userId: string, docSha: unknown): Promise<void> {
  if (!isDocSha(docSha)) return;
  try {
    await prisma.aiRequestLog.create({
      data: { id: `rp_${randomUUID()}`, userId, op: PASS_OP, units: 0, status: "DONE", inputSha256: docSha, finishedAt: new Date() },
    });
  } catch (error) {
    console.error("redact pass kaydı yazılamadı", error);
  }
}

/** Bu belge için henüz kullanılmamış dahil gizlemeler. */
async function openPasses(userId: string, docSha: string, now: number): Promise<string[]> {
  const passes = await prisma.aiRequestLog.findMany({
    where: { userId, op: PASS_OP, inputSha256: docSha, createdAt: { gte: new Date(now - PASS_TTL_MS) } },
    select: { id: true },
  });
  if (passes.length === 0) return [];
  const used = await prisma.aiRequestLog.findMany({
    where: { id: { in: passes.map((p) => useId(p.id)) } },
    select: { id: true },
  });
  const spent = new Set(used.map((u) => u.id));
  return passes.map((p) => p.id).filter((id) => !spent.has(useId(id)));
}

/**
 * Demo hesabı: onay/şifre adımı bekleyen ya da etkin olmayan demo gizleyemez.
 * Demodan ücretsize dönen: oturum anahtarındaki eski paket değil, güncel paket geçerlidir.
 * `null` → bu kullanıcı şu an gizleyemez.
 */
async function effectiveUser(user: User): Promise<User | null> {
  if (user.role === "ADMIN") return user;
  const demo = await loadDemoContext(user.id);
  if (demo) return demoStateDenial(demo) ? null : user;
  const plan = await releasedDemoPlan(user.id);
  return plan ? { ...user, plan } : user;
}

export async function canRedact(requester: User, docSha: unknown, now = Date.now()): Promise<boolean> {
  const user = await effectiveUser(requester);
  if (!user) return false;
  if (await hasAiQuota(user.id, user.plan, user.role)) return true;
  return isDocSha(docSha) && (await openPasses(user.id, docSha, now)).length > 0;
}

/**
 * Dosya BAŞARIYLA hazırlandıktan sonra, teslimden önce. Belgenin dahil gizlemesi varsa o harcanır;
 * yoksa kalan yapay zekâ hakkı şarttır. Hiçbir yapay zekâ hakkı DÜŞMEZ.
 */
export async function consumeRedact(requester: User, docSha: unknown, now = Date.now()): Promise<boolean> {
  const user = await effectiveUser(requester);
  if (!user) return false;
  if (isDocSha(docSha)) {
    for (const passId of await openPasses(user.id, docSha, now)) {
      try {
        await prisma.aiRequestLog.create({
          data: { id: useId(passId), userId: user.id, op: USE_OP, units: 0, status: "DONE", inputSha256: docSha, finishedAt: new Date() },
        });
        return true;
      } catch {
        /* aynı anda gelen başka istek harcadı → sıradakine bak */
      }
    }
  }
  return hasAiQuota(user.id, user.plan, user.role);
}

function reply(res: Response, ok: boolean): void {
  if (ok) res.json({ ok: true });
  else res.status(403).json({ error: "pro_required", message: NO_AI_RIGHT_MESSAGE });
}

/** GET /api/ai/redact-access?doc=<sha256> → işlemden ÖNCE: izin var mı (hiçbir şey harcamaz). */
export async function redactAccessController(req: Request, res: Response): Promise<void> {
  reply(res, !!req.authUser && (await canRedact(req.authUser, req.query?.doc)));
}

/** POST /api/ai/redact-access { doc } → dosya hazır; teslim edilebilir mi (dahil gizleme burada harcanır). */
export async function redactConsumeController(req: Request, res: Response): Promise<void> {
  reply(res, !!req.authUser && (await consumeRedact(req.authUser, req.body?.doc)));
}
