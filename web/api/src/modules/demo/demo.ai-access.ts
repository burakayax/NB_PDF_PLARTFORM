import type { AiToolId } from "../ai/ai-tool-switch.js";
import { loadDemoContext, type DemoContext } from "./demo.state.js";

/**
 * Demo kullanıcısında bir yapay zekâ aracını SİTE anahtarları değil demo ayarı açar: yapay zekâ
 * herkese kapalıyken de seçilen demoya verilebilir, sitede açıkken de demoda kapatılabilir.
 */
export function demoGrantsAiTool(ctx: DemoContext, tool: AiToolId): boolean {
  const { ai } = ctx.config;
  if (ctx.status !== "ACTIVE" || !ai.enabled || !ai.tools.includes(tool)) return false;
  return tool !== "sozlesme-denetci" || ai.contractQuick || ai.contractDeep;
}

/** Demo değilse null: genel (site) kuralı geçerlidir. */
export async function demoAiToolDecision(
  userId: string,
  role: string | undefined,
  tool: AiToolId,
): Promise<{ open: boolean; demo: DemoContext } | null> {
  if (role === "ADMIN") return null;
  const ctx = await loadDemoContext(userId);
  return ctx ? { open: demoGrantsAiTool(ctx, tool), demo: ctx } : null;
}
