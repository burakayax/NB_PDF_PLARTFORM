import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import {
  createPaymentController,
  createTopupCheckoutController,
  createCvPassCheckoutController,
  listCvPassesController,
  paymentCallbackController,
  paymentCallbackUrlencoded,
} from "./payment.controller.js";
import { paymentCallbackLimiter } from "../../middleware/api-security.middleware.js";
import { paytrNotifyController, paytrNotifyUrlencoded } from "./paytr/paytr.notify.js";
import { requirePaymentsEnabled } from "./payments-gate.middleware.js";

export const paymentRouter = Router();

paymentRouter.post("/callback", paymentCallbackLimiter, paymentCallbackUrlencoded, asyncHandler(paymentCallbackController));
paymentRouter.post("/create", requirePaymentsEnabled, asyncHandler(createPaymentController));
paymentRouter.post("/topup", requirePaymentsEnabled, asyncHandler(createTopupCheckoutController));
paymentRouter.get("/cv-passes", asyncHandler(listCvPassesController));
paymentRouter.post("/cv-pass", requirePaymentsEnabled, asyncHandler(createCvPassCheckoutController));
// PayTR bildirim URL (iFrame API 2. adım) — JWT yok, hash ile doğrulanır; yanıt düz metin OK.
paymentRouter.post("/paytr-notify", paymentCallbackLimiter, paytrNotifyUrlencoded, asyncHandler(paytrNotifyController));
