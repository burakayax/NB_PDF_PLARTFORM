/** DEMO HESABI — arayüz kilit kuralları ve yönetim formu. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { DemoView } from "../api/demo";
import type { DemoConfig, DemoMeta, DemoRow } from "../api/demoAdmin";
import {
  AI_SCREEN_TOOL_IDS,
  blockedDemoTool,
  DEMO_TOOL_GROUPS,
  demoTimeLeft,
  hiddenDemoAiModes,
  demoGate,
  isDemoToolAllowed,
  isDemoToolHidden,
} from "../lib/demoAccess";
import {
  buildToolRows,
  canRemoveFromList,
  configForPlan,
  DEMO_PRESETS,
  emptyForm,
  filterDemos,
  firstFormProblem,
  rowTone,
  setRowsOpen,
  toDraftInput,
  type ListQuery,
} from "../admin/demo/demoAdminModel";
import { TOOLS } from "../lib/toolCatalog";
import { DEMO_MARKETING_TEXT } from "../components/demo/DemoScreens";

/** Sunucunun tanıdığı araçlar — sunucu dosyasından okunur ki iki liste ayrışamasın. */
function serverFeatureCatalog(): string[] {
  const source = readFileSync(resolve(__dirname, "../../../api/src/modules/subscription/subscription.config.ts"), "utf-8");
  const block = /featureCatalog\s*=\s*\[([\s\S]*?)\]/.exec(source)?.[1] ?? "";
  return [...block.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]!);
}

const view = (patch: Partial<DemoView> = {}, tools: Partial<DemoView["tools"]> = {}, ai: Partial<DemoView["ai"]> = {}): DemoView => ({
  status: "ACTIVE",
  consentRequired: false,
  noticePending: false,
  giftCredits: 0,
  plan: "PRO",
  startsAt: null,
  endsAt: null,
  message: null,
  mustChangePassword: false,
  tools: { open: ["merge"], lockedDisplay: "locked", lockedMessage: "", ...tools },
  ai: { enabled: true, tools: ["pdf-ozetle"], contractQuick: false, contractDeep: false, ...ai },
  usage: { opsUsed: 0, opsTotal: 10, opsDaily: null, aiUsed: 0, aiTotal: 5, deepUsed: 0, deepTotal: 0 },
  payments: { open: true, plans: [] },
  security: { maxSessions: 2, canChangePassword: true, canDeleteAccount: false, canSignatureRequest: false, canApiKeys: false },
  contactEmail: "destek@example.test",
  ...patch,
});

describe("araç kilidi", () => {
  it("açık araç serbest, kapalı araç kilitli; adres takma adı da tanınır", () => {
    expect(isDemoToolAllowed(view(), "merge")).toBe(true);
    expect(isDemoToolAllowed(view(), "merge-pdf")).toBe(true);
    expect(isDemoToolAllowed(view(), "split")).toBe(false);
  });

  it("yapay zekâ ekranını araç listesi değil yapay zekâ ayarı açar", () => {
    const v = view({}, { open: ["pdf-sohbet"] });
    expect(isDemoToolAllowed(v, "pdf-ozetle")).toBe(true);
    expect(isDemoToolAllowed(v, "pdf-sohbet")).toBe(false);
    expect(isDemoToolAllowed(view({}, {}, { enabled: false }), "pdf-ozetle")).toBe(false);
  });

  it("CV oluşturucu yapay zekâ kapalıyken de araç listesinden açılır", () => {
    expect(isDemoToolAllowed(view({}, { open: ["cv-olustur"] }, { enabled: false }), "cv-olustur")).toBe(true);
  });

  it("her giriş yolunda ekran doğru araca bağlanır", () => {
    expect(blockedDemoTool(view(), "tool", null, "split")).toBe("split");
    expect(blockedDemoTool(view(), "tool", null, "merge")).toBeNull();
    expect(blockedDemoTool(view(), "ai", "chat", "merge")).toBe("pdf-sohbet");
    expect(blockedDemoTool(view(), "ai", "summarize", "merge")).toBeNull();
    expect(blockedDemoTool(view(), "editor", null, "merge")).toBe("pdf-duzenle");
    expect(blockedDemoTool(view(), "scanner", null, "merge")).toBe("belge-tara");
    for (const panel of ["profile", "subscription", "pricing", "scans", "home"] as const) {
      expect(blockedDemoTool(view(), panel, null, "split")).toBeNull();
    }
  });

  it("demo olmayan ya da bitmiş hesapta araç kilidi uygulanmaz (bitmişte tüm ekran kapanır)", () => {
    expect(blockedDemoTool(null, "tool", null, "split")).toBeNull();
    expect(blockedDemoTool(view({ status: "EXPIRED" }), "tool", null, "split")).toBeNull();
  });

  it("ekran sırası: önce ilk giriş onayı, sonra durum bilgisi, sonra şifre", () => {
    expect(demoGate(null)).toBeNull();
    expect(demoGate(view())).toBeNull();
    expect(demoGate(view({ consentRequired: true, mustChangePassword: true }))).toBe("consent");
    expect(demoGate(view({ status: "CONVERTED", consentRequired: true }))).toBe("consent");
    expect(demoGate(view({ mustChangePassword: true }))).toBe("password");
    expect(demoGate(view({ status: "SUSPENDED" }))).toBe("status");
    expect(demoGate(view({ status: "SCHEDULED" }))).toBe("status");
    expect(demoGate(view({ status: "EXPIRED", noticePending: true }))).toBe("status");
    // Bilgi okunduktan sonra hesap sıradan ücretsiz hesaptır: hiçbir ekran araya girmez.
    expect(demoGate(view({ status: "EXPIRED" }))).toBeNull();
    expect(demoGate(view({ status: "ENDED" }))).toBeNull();
  });

  it("gizle seçeneği yalnız kapalı araçları gizler", () => {
    expect(isDemoToolHidden(view({}, { lockedDisplay: "hidden" }), "split")).toBe(true);
    expect(isDemoToolHidden(view({}, { lockedDisplay: "hidden" }), "merge")).toBe(false);
    expect(isDemoToolHidden(view(), "split")).toBe(false);
    expect(hiddenDemoAiModes(view({}, { lockedDisplay: "hidden" }))).toContain("chat");
    expect(hiddenDemoAiModes(view({}, { lockedDisplay: "hidden" }))).not.toContain("summarize");
    expect(hiddenDemoAiModes(view())).toEqual([]);
  });

  it("kalan süre metni", () => {
    const now = Date.parse("2026-12-01T12:00:00Z");
    expect(demoTimeLeft("2026-12-08T13:00:00Z", "tr", now)).toBe("7 gün kaldı");
    expect(demoTimeLeft("2026-12-01T15:30:00Z", "tr", now)).toBe("3 saat kaldı");
    expect(demoTimeLeft("2026-12-01T12:10:00Z", "tr", now)).toBe("1 saatten az kaldı");
    expect(demoTimeLeft("2026-12-01T11:00:00Z", "tr", now)).toBe("süre doldu");
  });
});

describe("ilk giriş onayı", () => {
  it("ticari ileti izni cümlesi sunucuda kanıt olarak saklanan cümleyle aynıdır", () => {
    const source = readFileSync(resolve(__dirname, "../../../api/src/modules/email/marketing-consent.service.ts"), "utf-8");
    const block = source.slice(source.indexOf("export const SIGNUP_CONSENT_TEXT"));
    for (const language of ["tr", "en"] as const) {
      expect(block).toContain(DEMO_MARKETING_TEXT[language]);
    }
  });
});

const serverTools = [...serverFeatureCatalog(), "pdf-duzenle"];
const baseConfig: DemoConfig = {
  tools: { open: ["merge"], lockedDisplay: "locked", lockedMessage: "", perToolLimits: {} },
  ops: { daily: null, total: 100 },
  fileSizeLimitMB: 500,
  batchLimit: 25,
  ai: { enabled: true, tools: ["pdf-ozetle"], totalCredits: 10, perToolLimits: {}, contractQuick: false, contractDeep: false, deepCredits: 0 },
  payments: { enabled: true, plans: [] },
  reminder: { enabled: true, hoursBefore: 48 },
  security: { maxSessions: 2, canChangePassword: true, canDeleteAccount: false, canSignatureRequest: false, canApiKeys: false },
};
const meta: DemoMeta = {
  plans: ["FREE", "STARTER", "PLUS", "PRO", "BUSINESS"],
  serverTools,
  closedForEveryone: ["watermark"],
  aiTools: [],
  defaults: { FREE: baseConfig, STARTER: baseConfig, PLUS: baseConfig, PRO: baseConfig, BUSINESS: baseConfig },
  paymentsEnabledSitewide: true,
  finishedKeep: 50,
  aiDisabledSitewide: false,
  aiConfigured: true,
};

describe("yönetim formu", () => {
  it("sunucunun tanıdığı her araç panelde yönetilebilir (aksi halde demoda açılamaz)", () => {
    expect(serverTools.length).toBeGreaterThan(20);
    const manageable = new Set([...buildToolRows(meta).flatMap((r) => r.ids), ...AI_SCREEN_TOOL_IDS]);
    expect(serverTools.filter((id) => !manageable.has(id))).toEqual([]);
  });

  it("sitedeki her araç ya araç listesinde ya yapay zekâ bölümünde yer alır", () => {
    const rows = buildToolRows(meta);
    const ids = rows.flatMap((r) => r.ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const tool of TOOLS) {
      expect([...ids, ...AI_SCREEN_TOOL_IDS]).toContain(tool.id);
    }
    expect(DEMO_TOOL_GROUPS.every((g) => g.ids.length > 1)).toBe(true);
  });

  it("paket seçilince cihazda çalışan araçlar açık gelir, sunucu araçları paket ayarını izler", () => {
    const config = configForPlan(meta, "PRO");
    for (const row of buildToolRows(meta).filter((r) => !r.server)) {
      for (const id of row.ids) expect(config.tools.open).toContain(id);
    }
    expect(config.tools.open).toContain("merge");
    expect(config.tools.open).not.toContain("split");
    expect(baseConfig.tools.open).toEqual(["merge"]); // şablon değişmez
  });

  it("grup satırı bütün araçlarını birlikte açar/kapatır", () => {
    const row = buildToolRows(meta).find((r) => r.key === "udf")!;
    const closed = setRowsOpen(configForPlan(meta, "PRO"), [row], false);
    expect(row.ids.some((id) => closed.tools.open.includes(id))).toBe(false);
    const open = setRowsOpen(closed, [row], true);
    expect(row.ids.every((id) => open.tools.open.includes(id))).toBe(true);
  });

  it("eksik alanlar doğru bölümü gösterir; süre saate çevrilir", () => {
    const form = emptyForm(meta);
    expect(firstFormProblem(form)).toMatchObject({ section: "person" });
    const filled = { ...form, firstName: "Ada", email: "ada@example.test" };
    expect(firstFormProblem(filled)).toBeNull();
    expect(toDraftInput(filled)).toMatchObject({ startMode: "FIRST_LOGIN", durationHours: 168, endsAt: null, password: null });
    expect(firstFormProblem({ ...filled, startMode: "SCHEDULED", startsAt: "" })).toMatchObject({ section: "time" });
    expect(firstFormProblem({ ...filled, passwordMode: "manual", password: "kisa" })).toMatchObject({ section: "person" });
    const byDate = { ...filled, startMode: "NOW" as const, endMode: "date" as const, endsAt: "2999-01-01T10:00" };
    expect(toDraftInput(byDate).durationHours).toBeNull();
    expect(toDraftInput(byDate).endsAt).toBe(new Date("2999-01-01T10:00").toISOString());
  });

  it("hazır şablonlar kişi bilgisini korur; ihale şablonu Sözleşme Denetçisi'ni açar", () => {
    const form = { ...emptyForm(meta), firstName: "Ada", email: "ada@example.test" };
    const tender = DEMO_PRESETS.find((p) => p.key === "tender")!.apply(meta, form);
    expect(tender.email).toBe("ada@example.test");
    expect(tender.config.ai).toMatchObject({ contractQuick: true, contractDeep: true, deepCredits: 80 });
    expect(tender.config.ai.tools).toContain("sozlesme-denetci");
  });

  it("liste süzgeçleri", () => {
    const row = (patch: Partial<DemoRow>): DemoRow => ({
      id: "1", userId: "u", email: "a@example.test", name: "Ayşe", company: "İnşaat AŞ", plan: "PRO", status: "ACTIVE", endingSoon: false,
      startMode: "NOW", startsAt: null, endsAt: "2027-01-01T00:00:00Z", durationHours: null, firstLoginDeadline: null, lastLoginAt: null,
      convertedAt: null, convertedPlan: null, emailStatus: "SENT", emailSentAt: null, emailError: null, releasedAt: null, consentAcceptedAt: null, reminderSentAt: null, trialGrantedAt: null, marketing: { permission: "none", iys: null },
      createdAt: "2026-12-01T00:00:00Z", usage: { ops: 0, opsTotal: 1, ai: 0, aiTotal: 0, blocked: 0 }, ...patch,
    });
    const rows = [
      row({ id: "a" }),
      row({ id: "b", status: "EXPIRED", plan: "BUSINESS", email: "b@example.test", company: null, emailStatus: "FAILED" }),
      row({ id: "c", endingSoon: true, endsAt: "2026-12-02T00:00:00Z", email: "c@example.test", company: null }),
      row({ id: "d", status: "DELETED", email: "d@example.test", company: null }),
    ];
    const q: ListQuery = { status: "all", search: "", plan: "", marketing: "", sort: "newest" };
    const ids = (patch: Partial<ListQuery>) => filterDemos(rows, { ...q, ...patch }).map((r) => r.id);
    expect(ids({})).toEqual(["a", "b", "c"]); // silinenler "Tümü"nde görünmez
    expect(ids({ status: "deleted" })).toEqual(["d"]);
    expect(ids({ status: "finished" })).toEqual(["b"]);
    expect(ids({ status: "ending" })).toEqual(["c"]);
    expect(ids({ plan: "BUSINESS" })).toEqual(["b"]);
    expect(ids({ status: "mailFailed" })).toEqual(["b"]);
    expect(ids({ marketing: "granted" })).toEqual([]);
    rows[0] = row({ id: "a", marketing: { permission: "granted", iys: "pending" } });
    rows[2] = row({ id: "c", endingSoon: true, endsAt: "2026-12-02T00:00:00Z", email: "c@example.test", company: null, marketing: { permission: "granted", iys: "uploaded" } });
    expect(ids({ marketing: "granted" })).toEqual(["a", "c"]);
    expect(ids({ marketing: "iys" })).toEqual(["a"]);
    expect(ids({ search: "inşaat" })).toEqual(["a"]);
    expect(ids({ sort: "ending" })[0]).toBe("c");
  });
});

describe("demo listesi: renkler, silme simgesi, e-posta süzgeci", () => {
  const H = 3_600_000;
  const now = Date.parse("2026-12-02T12:00:00Z");
  const at = (hours: number) => new Date(now + hours * H).toISOString();

  it("süre rengi: bitmiş kırmızı, 24 saatten az turuncu, 48 saatten az sarı, uzun süre renksiz", () => {
    const base = { status: "ACTIVE" as const, endingSoon: false };
    expect(rowTone({ ...base, status: "EXPIRED", endsAt: at(-5) }, now)).toBe("ended");
    expect(rowTone({ ...base, status: "ENDED", endsAt: null }, now)).toBe("ended");
    expect(rowTone({ ...base, endsAt: at(-1) }, now)).toBe("ended"); // süre doldu, sunucu henüz işaretlemedi
    expect(rowTone({ ...base, endsAt: at(10) }, now)).toBe("urgent");
    expect(rowTone({ ...base, endsAt: at(40) }, now)).toBe("soon");
    expect(rowTone({ ...base, endsAt: at(24 * 6) }, now)).toBeNull();
    expect(rowTone({ ...base, status: "AWAITING_LOGIN", endsAt: null }, now)).toBeNull();
    expect(rowTone({ ...base, status: "DELETED", endsAt: at(5) }, now)).toBeNull();
  });

  it("silme simgesi yalnız biten ya da silinen kayıtta çıkar", () => {
    for (const status of ["EXPIRED", "ENDED", "DELETED"] as const) expect(canRemoveFromList({ status })).toBe(true);
    for (const status of ["ACTIVE", "AWAITING_LOGIN", "SCHEDULED", "SUSPENDED", "CONVERTED"] as const) {
      expect(canRemoveFromList({ status })).toBe(false);
    }
  });
});
