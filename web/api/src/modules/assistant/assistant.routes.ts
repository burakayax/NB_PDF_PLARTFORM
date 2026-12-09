/**
 * Araç asistanı uçları.
 *   POST /api/assistant/miss   → robotun anlayamadığı cümleyi deftere yaz (misafire açık, hız sınırlı)
 *   GET  /api/assistant/rules  → panelden öğretilmiş kurallar (robot açılınca bir kez okunur)
 */
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { asyncHandler } from "../../lib/async-handler.js";
import { publicRules, recordMiss } from "./assistant.service.js";

export const assistantRouter: Router = Router();

const missLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

assistantRouter.post(
  "/miss",
  missLimiter,
  asyncHandler(async (request, response) => {
    const parsed = z.object({ text: z.string().max(400) }).safeParse(request.body);
    // Geçersiz ya da güvensiz cümle sessizce yok sayılır; ziyaretçi bir şey fark etmemeli.
    if (parsed.success) await recordMiss(parsed.data.text).catch(() => false);
    response.json({ ok: true });
  }),
);

assistantRouter.get(
  "/rules",
  asyncHandler(async (_request, response) => {
    response.set("Cache-Control", "public, max-age=300");
    response.json({ rules: await publicRules() });
  }),
);
