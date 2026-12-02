/** Demo hesapları — yönetim uçları (`/api/admin/demo`). Tamamı yönetici korumalıdır. */
import { Router, type Request } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/async-handler.js";
import { HttpError } from "../../lib/http-error.js";
import { requireAdmin } from "../../middleware/admin.middleware.js";
import { DEMO_PLANS } from "./demo.config.js";
import { setFinishedKeep, trimFinishedDemoRecords } from "./demo.retention.js";
import {
  applyDemoAction,
  convertDemoByAdmin,
  createDemo,
  createDemoSchema,
  deleteDemo,
  demoActionSchema,
  demoMeta,
  getDemoDetail,
  listDemos,
  previewDemoEmail,
  previewDemoSchema,
  resetDemoPassword,
  hideDemoRecord,
  resetPasswordSchema,
  updateDemo,
  updateDemoSchema,
} from "./demo.service.js";

export const demoAdminRouter = Router();
demoAdminRouter.use(requireAdmin);

const actorOf = (request: Request) => ({ userId: request.authUser?.id ?? "", email: request.authUser?.email ?? "system" });

/** Doğrulama hatası panelde okunur bir cümle olarak görünsün. */
function parse<T extends z.ZodTypeAny>(schema: T, body: unknown): z.output<T> {
  const r = schema.safeParse(body);
  if (!r.success) {
    const issue = r.error.issues[0];
    throw new HttpError(400, issue ? `${issue.path.join(".")}: ${issue.message}` : "Geçersiz istek.");
  }
  return r.data;
}

const idOf = (request: Request) => String(request.params.id);

demoAdminRouter.get(
  "/",
  asyncHandler(async (_request, response) => {
    response.json({ items: await listDemos() });
  }),
);
demoAdminRouter.get(
  "/meta",
  asyncHandler(async (_request, response) => {
    response.json(await demoMeta());
  }),
);
demoAdminRouter.put(
  "/settings",
  asyncHandler(async (request, response) => {
    const { finishedKeep } = parse(z.object({ finishedKeep: z.number().int().min(1).max(100000) }), request.body);
    const keep = await setFinishedKeep(finishedKeep);
    await trimFinishedDemoRecords();
    response.json({ finishedKeep: keep });
  }),
);
demoAdminRouter.post(
  "/preview-email",
  asyncHandler(async (request, response) => {
    response.json(await previewDemoEmail(parse(previewDemoSchema, request.body)));
  }),
);
demoAdminRouter.post(
  "/",
  asyncHandler(async (request, response) => {
    response.status(201).json(await createDemo(parse(createDemoSchema, request.body), actorOf(request)));
  }),
);
demoAdminRouter.get(
  "/:id",
  asyncHandler(async (request, response) => {
    response.json(await getDemoDetail(idOf(request)));
  }),
);
demoAdminRouter.patch(
  "/:id",
  asyncHandler(async (request, response) => {
    response.json(await updateDemo(idOf(request), parse(updateDemoSchema, request.body), actorOf(request)));
  }),
);
demoAdminRouter.post(
  "/:id/action",
  asyncHandler(async (request, response) => {
    response.json(await applyDemoAction(idOf(request), parse(demoActionSchema, request.body), actorOf(request)));
  }),
);
demoAdminRouter.post(
  "/:id/password",
  asyncHandler(async (request, response) => {
    response.json(await resetDemoPassword(idOf(request), parse(resetPasswordSchema, request.body), actorOf(request)));
  }),
);
demoAdminRouter.post(
  "/:id/convert",
  asyncHandler(async (request, response) => {
    const { plan } = parse(z.object({ plan: z.enum(DEMO_PLANS) }), request.body);
    response.json(await convertDemoByAdmin(idOf(request), plan, actorOf(request)));
  }),
);
demoAdminRouter.post(
  "/:id/hide-record",
  asyncHandler(async (request, response) => {
    response.json(await hideDemoRecord(idOf(request), actorOf(request)));
  }),
);
demoAdminRouter.delete(
  "/:id",
  asyncHandler(async (request, response) => {
    response.json(await deleteDemo(idOf(request), actorOf(request)));
  }),
);
