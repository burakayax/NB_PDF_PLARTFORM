import type { Plan } from "@prisma/client";
import { HttpError } from "../../lib/http-error.js";
import { loadDemoContext, type DemoContext } from "./demo.state.js";

export const DEMO_PAYMENT_CLOSED_MESSAGE =
  "Demo hesabınızda ödeme kapalı. Devam etmek için bizimle iletişime geçin.";

type PaidPlan = "STARTER" | "PLUS" | "PRO" | "BUSINESS";

/** Demo hesabının satın alabileceği paketler (boş dizi = ödeme kapalı). */
export function demoPurchasablePlans(ctx: DemoContext): PaidPlan[] {
  const all: PaidPlan[] = ["STARTER", "PLUS", "PRO", "BUSINESS"];
  if (!ctx.config.payments.enabled) return [];
  return ctx.config.payments.plans.length === 0 ? all : all.filter((p) => ctx.config.payments.plans.includes(p));
}

/**
 * Ödeme başlatılmadan önce. `plan` null ise paket dışı satın alma (kredi, CV geçişi, koltuk).
 * Demo süresi bitmiş olsa da satın almak serbesttir: amaç gerçek müşteriye dönüşmesidir.
 */
export async function assertDemoPaymentAllowed(userId: string, plan: Plan | null): Promise<void> {
  const ctx = await loadDemoContext(userId);
  if (!ctx) return;
  const allowed = demoPurchasablePlans(ctx);
  if (allowed.length === 0) throw new HttpError(403, DEMO_PAYMENT_CLOSED_MESSAGE);
  if (plan && !(allowed as Plan[]).includes(plan)) {
    throw new HttpError(403, "Bu paket demo hesabınız için satışa kapalı. Bizimle iletişime geçin.");
  }
}
