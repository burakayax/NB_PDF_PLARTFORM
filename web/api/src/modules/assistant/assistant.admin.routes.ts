/** Robotun anlayamadığı sorular — yönetim uçları (`/api/admin/assistant`). */
import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../../lib/async-handler.js";
import { HttpError } from "../../lib/http-error.js";
import { requireAdmin } from "../../middleware/admin.middleware.js";
import { cleanToolIds, listForAdmin, mapMiss, removeMiss, setStatus } from "./assistant.service.js";

export const assistantAdminRouter: Router = Router();

// Admin koruması her yönlendiricide ayrı uygulanır (toolRatingAdminRouter gibi).
assistantAdminRouter.use(requireAdmin);

assistantAdminRouter.get(
  "/",
  asyncHandler(async (_request, response) => {
    response.json(await listForAdmin());
  }),
);

const mapSchema = z.object({ toolIds: z.array(z.string()).min(1).max(5), phrase: z.string().max(160).optional() });

assistantAdminRouter.post(
  "/:id/map",
  asyncHandler(async (request, response) => {
    const parsed = mapSchema.safeParse(request.body);
    const toolIds = cleanToolIds(parsed.success ? parsed.data.toolIds : []);
    if (!parsed.success || toolIds.length === 0) throw new HttpError(400, "En az bir araç seçin.");
    const ok = await mapMiss(String(request.params.id), toolIds, parsed.data.phrase ?? "");
    if (!ok) throw new HttpError(404, "Kayıt bulunamadı.");
    response.json({ ok: true });
  }),
);

assistantAdminRouter.post(
  "/:id/ignore",
  asyncHandler(async (request, response) => {
    if (!(await setStatus(String(request.params.id), "ignored"))) throw new HttpError(404, "Kayıt bulunamadı.");
    response.json({ ok: true });
  }),
);

/** Bağlanmış kuralı geri al: soru yeniden "karar bekleyen" olur. */
assistantAdminRouter.post(
  "/:id/reopen",
  asyncHandler(async (request, response) => {
    if (!(await setStatus(String(request.params.id), "open"))) throw new HttpError(404, "Kayıt bulunamadı.");
    response.json({ ok: true });
  }),
);

assistantAdminRouter.delete(
  "/:id",
  asyncHandler(async (request, response) => {
    if (!(await removeMiss(String(request.params.id)))) throw new HttpError(404, "Kayıt bulunamadı.");
    response.json({ ok: true });
  }),
);
