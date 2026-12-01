import { getDemoView } from "../demo/demo.view.js";
import { acceptDemoConsent, demoConsentSchema, markDemoNoticeSeen } from "../demo/demo.consent.js";
import { HttpError } from "../../lib/http-error.js";
import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../../lib/async-handler.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { updateProfileController } from "../auth/auth.controller.js";
import { profileController } from "./user.controller.js";
import {
  deleteScanController,
  downloadScanController,
  listScansController,
  uploadScanController,
} from "./scans.controller.js";

export const userRouter = Router();

// Tüm user endpoint'leri kimlik doğrulaması gerektirir.
userRouter.use(requireAuth);

userRouter.get("/profile", asyncHandler(profileController));
// Demo hesabı bilgisi (demo değilse { demo: null }).
userRouter.get(
  "/demo",
  asyncHandler(async (request, response) => {
    response.json({ demo: await getDemoView(request.authUser!.id) });
  }),
);
// İlk giriş onayı (şartlar, aydınlatma, çerez seçimi, isteğe bağlı ticari ileti izni).
userRouter.post(
  "/demo/consent",
  asyncHandler(async (request, response) => {
    const parsed = demoConsentSchema.safeParse(request.body);
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message ?? "Geçersiz istek.");
    const userId = request.authUser!.id;
    await acceptDemoConsent(userId, parsed.data, { ip: request.ip ?? null, userAgent: request.get("user-agent") ?? null });
    response.json({ demo: await getDemoView(userId) });
  }),
);
userRouter.post(
  "/demo/notice-seen",
  asyncHandler(async (request, response) => {
    const userId = request.authUser!.id;
    await markDemoNoticeSeen(userId);
    response.json({ demo: await getDemoView(userId) });
  }),
);
/** Alias of PATCH /api/auth/profile — billing fields for checkout (same handler). */
userRouter.patch("/profile", asyncHandler(updateProfileController));

// Belge Tarayıcı "Hesabıma kaydet" — son taramalar (Postgres bytea, FIFO).
const scanUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024 } });
userRouter.get("/scans", asyncHandler(listScansController));
userRouter.post("/scans", scanUpload.single("file"), asyncHandler(uploadScanController));
userRouter.get("/scans/:id/download", asyncHandler(downloadScanController));
userRouter.delete("/scans/:id", asyncHandler(deleteScanController));
