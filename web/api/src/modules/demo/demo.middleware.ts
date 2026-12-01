import type { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { assertDemoMay, type DemoSecurityFlag } from "./demo.guard.js";

/** Rota kapısı: demo ayarı bu hareketi kapattıysa istek 403 ile döner. `requireAuth`'tan sonra kullanılır. */
export function demoGate(flag: DemoSecurityFlag) {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    if (req.authUser) await assertDemoMay(req.authUser.id, flag);
    next();
  });
}
