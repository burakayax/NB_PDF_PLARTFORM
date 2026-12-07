import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * YÖNETİCİ GİRİŞİ: e-posta kodu HESABA GİRİŞİN parçasıdır.
 * Kod doğrulanmadan ADMIN için erişim belirteci ve yenileme anahtarı (oturum kaydı) ÜRETİLMEZ.
 */

type Satir = Record<string, any>;
let depo: Satir[] = [];
const ayar = new Map<string, unknown>();
const postalar: { to: string; text: string; subject: string; html: string }[] = [];

const ADMIN = {
  id: "adm1", email: "admin@example.test", passwordHash: "x", plan: "BUSINESS", role: "ADMIN", orgRole: "MEMBER",
  organizationId: null, isVerified: true, firstName: "A", lastName: "B", preferredLanguage: "tr",
  authProvider: "google", googleId: "g-1", createdAt: new Date(),
};
const NORMAL = { ...ADMIN, id: "u1", email: "kisi@b.com", plan: "FREE", role: "USER", authProvider: "local" };
let aktif: any = ADMIN;

vi.mock("../lib/prisma.js", () => ({
  prisma: {
    siteSetting: {
      findUnique: async ({ where }: any) => (ayar.has(where.key) ? { key: where.key, value: JSON.stringify(ayar.get(where.key)) } : null),
      create: async ({ data }: any) => {
        if (ayar.has(data.key)) throw new Error("unique");
        ayar.set(data.key, JSON.parse(data.value));
        return data;
      },
      updateMany: async ({ where, data }: any) => {
        if (JSON.stringify(ayar.get(where.key)) !== where.value) return { count: 0 };
        ayar.set(where.key, JSON.parse(data.value));
        return { count: 1 };
      },
    },
    demoAccount: { findUnique: async () => null },
    refreshToken: {
      findUnique: async ({ where }: any) => depo.find((t) => (where.id ? t.id === where.id : t.tokenHash === where.tokenHash)) ?? null,
      findMany: async () => [],
      updateMany: async ({ where, data }: any) => {
        const hedef = depo.filter((t) => (where.id ? t.id === where.id : true) && (where.revokedAt === null ? !t.revokedAt : true));
        hedef.forEach((t) => Object.assign(t, data));
        return { count: hedef.length };
      },
      deleteMany: async () => ({ count: 0 }),
      create: async ({ data }: any) => {
        depo.push({ revokedAt: null, replacedById: null, lastUsedAt: new Date(), ...data });
        return data;
      },
    },
    user: {
      findUnique: async (a: any) => (a?.where?.email && a.where.email !== aktif.email ? null : { ...aktif }),
      update: async () => ({ ...aktif }),
    },
    paymentCheckout: { findFirst: async () => null },
  },
}));
vi.mock("../lib/password.js", () => ({
  hashPassword: async () => "x",
  verifyPassword: async (s: string) => s === "dogru-sifre",
}));
vi.mock("../lib/site-config.service.js", async (orijinal) => ({
  ...(await orijinal<typeof import("../lib/site-config.service.js")>()),
  getSettingDirect: vi.fn(async (k: string) => ayar.get(k) ?? null),
  setSetting: vi.fn(async (k: string, v: unknown) => {
    ayar.set(k, JSON.parse(JSON.stringify(v)));
  }),
}));
vi.mock("../lib/mailer.js", () => ({
  sendMail: vi.fn(async (m: any) => {
    postalar.push({ to: m.to, text: m.text, subject: m.subject, html: m.html });
  }),
}));
vi.mock("../lib/jwt.js", async (orijinal) => {
  const gercek = await orijinal<typeof import("../lib/jwt.js")>();
  return { ...gercek, verifyRefreshToken: () => ({ sub: aktif.id }) };
});

const auth = await import("../modules/auth/auth.service.js");
const a2 = await import("../modules/auth/admin-2fa.service.js");
const ctl = await import("../modules/auth/auth.controller.js");
const ctl2 = await import("../modules/auth/admin-2fa.controller.js");
const { isPublicApiPath } = await import("../middleware/api-security.middleware.js");

function fakeRes() {
  const r: any = { code: 200, body: undefined, cookies: {} as Record<string, string>, headers: {} as any, redirected: "" };
  r.status = (c: number) => ((r.code = c), r);
  r.json = (b: unknown) => ((r.body = b), r);
  r.cookie = (n: string, v: string) => ((r.cookies[n] = v), r);
  r.setHeader = () => r;
  r.redirect = (u: string) => ((r.redirected = u), r);
  return r;
}
const fakeReq = (body: unknown, cookies: Record<string, string> = {}, ip = "7.7.7.7") =>
  ({ body, cookies, headers: { "cf-ipcountry": "DE" }, ip, socket: {}, get: () => "UA" }) as any;

const BILGI = { userAgent: "Chrome/120", ip: "1.2.3.4" };
const kod = () => /kodunuz: (\d{6})/.exec(postalar.filter((p) => p.subject.includes("doğrulama kodu")).at(-1)!.text)![1]!;

beforeEach(() => {
  depo = [];
  ayar.clear();
  postalar.length = 0;
  aktif = ADMIN;
  delete process.env.ADMIN_2FA_DISABLED;
  delete process.env.ADMIN_PASSWORD_LOGIN_ENABLED;
  vi.useRealTimers();
});

describe("şifreyle yönetici girişi", () => {
  it("varsayılan KAPALI: doğru şifre bile reddedilir, oturum kaydı açılmaz", async () => {
    await expect(auth.loginUser({ email: ADMIN.email, password: "dogru-sifre" } as any, undefined, BILGI)).rejects.toMatchObject({ statusCode: 401 });
    expect(depo).toHaveLength(0);
  });

  it("üretimde bayrak açık olsa bile kapalı kalır", async () => {
    process.env.ADMIN_PASSWORD_LOGIN_ENABLED = "true";
    const eski = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    expect(a2.adminPasswordLoginAllowed()).toBe(false);
    process.env.NODE_ENV = eski;
  });

  it("bayrak açıkken (geliştirme) şifre doğru olsa da OTURUM AÇILMAZ; kod adımı istenir", async () => {
    process.env.ADMIN_PASSWORD_LOGIN_ENABLED = "true";
    await expect(auth.loginUser({ email: ADMIN.email, password: "dogru-sifre" } as any, undefined, BILGI)).rejects.toBeInstanceOf(auth.AdminSecondFactorRequired);
    expect(depo).toHaveLength(0);
  });
});

describe("Google ile yönetici girişi", () => {
  it("kodsuz oturum verilmez (yenileme anahtarı kaydı yok)", async () => {
    await expect(
      auth.signInWithGoogle({ email: ADMIN.email, googleId: "g-1", name: "A", givenName: "A", familyName: "B", avatar: null, preferredLanguage: "tr" }),
    ).rejects.toBeInstanceOf(auth.AdminSecondFactorRequired);
    expect(depo).toHaveLength(0);
  });
});

describe("kod doğrulaması + oturum", () => {
  it("doğru kodla oturum açılır; tek kullanımlıktır", async () => {
    const ch = await a2.startAdminChallenge(ADMIN, true, "1.2.3.4");
    expect(ch.sent).toBe(true);
    const c = kod();
    const p = a2.verifyPendingToken(ch.pendingToken);
    expect(p.userId).toBe(ADMIN.id);
    const proof = await a2.verifyAdminCode(p.userId, c);
    expect(a2.hasValidProof(proof, ADMIN.id)).toBe(true);
    const s = await auth.completeAdminLogin(p.userId, p.rememberMe, BILGI);
    expect(s.refreshToken).toBeTruthy();
    expect(depo).toHaveLength(1);
    await expect(a2.verifyAdminCode(p.userId, c)).rejects.toThrow();
  });

  it("yanlış kodla oturum açılmaz", async () => {
    const ch = await a2.startAdminChallenge(ADMIN, true);
    const c = kod();
    const yanlis = c === "000000" ? "111111" : "000000";
    await expect(a2.verifyAdminCode(a2.verifyPendingToken(ch.pendingToken).userId, yanlis)).rejects.toThrow();
    expect(depo).toHaveLength(0);
  });

  it("süresi geçmiş kod ve bekleyen belirteç reddedilir", async () => {
    vi.useFakeTimers();
    const ch = await a2.startAdminChallenge(ADMIN, true);
    const c = kod();
    vi.advanceTimersByTime(10 * 60 * 1000 + 2000);
    expect(() => a2.verifyPendingToken(ch.pendingToken)).toThrow();
    await expect(a2.verifyAdminCode(ADMIN.id, c)).rejects.toThrow();
  });

  it("bekleyen belirteç oturum DEĞİLDİR: sahte/bozuk/başka tür belirteç geçmez", () => {
    expect(() => a2.verifyPendingToken("x")).toThrow();
    expect(() => a2.verifyPendingToken(undefined)).toThrow();
    expect(() => a2.verifyPendingToken(a2.signProof(ADMIN.id))).toThrow(); // kanıt çerezi bekleyen belirteç yerine geçmez
  });

  it("completeAdminLogin yönetici olmayan kullanıcıya oturum vermez", async () => {
    aktif = NORMAL;
    await expect(auth.completeAdminLogin(NORMAL.id, true, BILGI)).rejects.toMatchObject({ statusCode: 401 });
    expect(depo).toHaveLength(0);
  });
});

describe("yenileme (refresh)", () => {
  async function oturumAc() {
    const ch = await a2.startAdminChallenge(ADMIN, true);
    const p = a2.verifyPendingToken(ch.pendingToken);
    const proof = await a2.verifyAdminCode(p.userId, kod());
    const s = await auth.completeAdminLogin(p.userId, true, BILGI);
    return { s, proof };
  }

  it("kanıt çerezi OLMADAN ADMIN yenileme reddedilir ve oturum kapanır", async () => {
    const { s } = await oturumAc();
    await expect(auth.refreshSession(s.refreshToken, BILGI)).rejects.toMatchObject({ statusCode: 401 });
    expect(depo.filter((t) => !t.revokedAt)).toHaveLength(0);
  });

  it("başka birinin / bozuk kanıtla da reddedilir", async () => {
    const { s } = await oturumAc();
    await expect(auth.refreshSession(s.refreshToken, { ...BILGI, adminProof: a2.signProof("baska") })).rejects.toMatchObject({ statusCode: 401 });
  });

  it("geçerli kanıt çerezi ile yenileme çalışır", async () => {
    const { s, proof } = await oturumAc();
    const y = await auth.refreshSession(s.refreshToken, { ...BILGI, adminProof: proof });
    expect(y.accessToken).toBeTruthy();
  });
});

describe("normal kullanıcı ETKİLENMEZ", () => {
  it("şifreyle giriş doğrudan oturum açar; yenileme kanıt çerezi istemez", async () => {
    aktif = NORMAL;
    const s = await auth.loginUser({ email: NORMAL.email, password: "dogru-sifre" } as any, undefined, BILGI);
    expect(s.refreshToken).toBeTruthy();
    const y = await auth.refreshSession(s.refreshToken, BILGI);
    expect(y.accessToken).toBeTruthy();
  });

  it("masaüstü bilgili normal kullanıcı girişi etkilenmez", async () => {
    aktif = NORMAL;
    const s = await auth.loginUser({ email: NORMAL.email, password: "dogru-sifre" } as any, undefined, { ...BILGI, isDesktop: true });
    expect(s.accessToken).toBeTruthy();
  });
});

describe("acil anahtar", () => {
  it("ADMIN_2FA_DISABLED=true iken Google girişi eski gibi doğrudan oturum açar", async () => {
    process.env.ADMIN_2FA_DISABLED = "true";
    const s = await auth.signInWithGoogle({ email: ADMIN.email, googleId: "g-1", name: "A", givenName: "A", familyName: "B", avatar: null, preferredLanguage: "tr" });
    expect(s.refreshToken).toBeTruthy();
  });
});

describe("dağıtımda eski yönetici oturumlarının iptali", () => {
  it("bir kez çalışır, bayrak yazar, ikinci kez dokunmaz", async () => {
    depo.push({ id: "eski", userId: ADMIN.id, revokedAt: null });
    const n = await auth.revokeLegacyAdminSessionsOnce();
    expect(n).toBe(1);
    expect(depo[0]!.revokedAt).toBeTruthy();
    depo.push({ id: "yeni", userId: ADMIN.id, revokedAt: null });
    expect(await auth.revokeLegacyAdminSessionsOnce()).toBe(0);
    expect(depo[1]!.revokedAt).toBeNull();
  });
});

describe("şüpheli giriş bildirimi", () => {
  it("aynı IP için 15 dk'da en çok 1 e-posta; farklı IP ve süre sonrası yenisi gider", async () => {
    vi.useFakeTimers();
    const gonder = (ip: string) => a2.notifyAdminSuspicious({ reason: "deneme", ip, to: "admin@example.test", headers: { "cf-ipcountry": "TR" } });
    expect(await gonder("5.5.5.5")).toBe(true);
    expect(await gonder("5.5.5.5")).toBe(false);
    expect(await gonder("6.6.6.6")).toBe(true);
    vi.advanceTimersByTime(15 * 60 * 1000 + 1000);
    expect(await gonder("5.5.5.5")).toBe(true);
    expect(postalar).toHaveLength(3);
    expect(postalar[0]!.text).toContain("TR");
    expect(postalar[0]!.to).toBe("admin@example.test");
  });
});

describe("uç noktalar (denetleyici düzeyi)", () => {
  it("doğrulama uçları oturumsuz erişilebilir (bekleyen belirteçle çalışır), panel durum ucu değil", () => {
    expect(isPublicApiPath("POST", "/auth/admin-2fa/verify")).toBe(true);
    expect(isPublicApiPath("POST", "/auth/admin-2fa/resend")).toBe(true);
    expect(isPublicApiPath("GET", "/auth/admin-2fa/status")).toBe(false);
    expect(isPublicApiPath("POST", "/auth/admin-2fa/send")).toBe(false);
  });

  it("giriş ucu: ADMIN için oturum/çerez YOK, bekleyen belirteç + kod e-postası var; sonra kodla oturum", async () => {
    process.env.ADMIN_PASSWORD_LOGIN_ENABLED = "true";
    const res = fakeRes();
    await ctl.loginController(fakeReq({ email: ADMIN.email, password: "dogru-sifre" }), res);
    expect(res.body.twoFactorRequired).toBe(true);
    expect(res.body.accessToken).toBeUndefined();
    expect(res.cookies).toEqual({});
    expect(depo).toHaveLength(0);

    const bad = fakeRes();
    const yanlis = kod() === "000000" ? "111111" : "000000";
    await expect(ctl2.adminTwoFactorVerifyController(fakeReq({ pendingToken: res.body.pendingToken, code: yanlis }), bad)).rejects.toThrow();
    expect(bad.cookies).toEqual({});
    expect(postalar.some((p) => p.subject.includes("şüpheli"))).toBe(true);

    const ok = fakeRes();
    await ctl2.adminTwoFactorVerifyController(fakeReq({ pendingToken: res.body.pendingToken, code: kod() }), ok);
    expect(ok.body.accessToken).toBeTruthy();
    expect(Object.keys(ok.cookies).sort()).toEqual(["nb_admin_2fa", "nbpdf_refresh_token"]);
  });

  it("şifre kapalıyken yönetici hesabına giriş denemesi: 401 + yönetici e-postasına bildirim", async () => {
    await expect(ctl.loginController(fakeReq({ email: ADMIN.email, password: "dogru-sifre" }), fakeRes())).rejects.toMatchObject({ statusCode: 401 });
    await new Promise((r) => setTimeout(r, 20));
    expect(postalar.some((p) => p.subject.includes("şüpheli") && p.to === "admin@example.test")).toBe(true);
    expect(depo).toHaveLength(0);
  });

  it("yenileme ucu: ADMIN çerezi kanıtsız 401", async () => {
    const ch = await a2.startAdminChallenge(ADMIN, true);
    await a2.verifyAdminCode(a2.verifyPendingToken(ch.pendingToken).userId, kod());
    const s = await auth.completeAdminLogin(ADMIN.id, true, BILGI);
    await expect(ctl.refreshController(fakeReq({}, { nbpdf_refresh_token: s.refreshToken }), fakeRes())).rejects.toMatchObject({ statusCode: 401 });
  });
});

describe("denetim düzeltmeleri", () => {
  it("ADMIN_2FA_DISABLED=true şifreyle yönetici girişini AÇMAZ", async () => {
    process.env.ADMIN_2FA_DISABLED = "true";
    await expect(auth.loginUser({ email: ADMIN.email, password: "dogru-sifre" } as any, undefined, BILGI)).rejects.toMatchObject({ statusCode: 401 });
    expect(depo).toHaveLength(0);
  });

  it("paralel yanlış denemeler 5 sınırını aşamaz; sonra doğru kod da geçmez", async () => {
    await a2.sendAdminCode(ADMIN);
    const c = kod();
    const yanlis = c === "000000" ? "111111" : "000000";
    const sonuc = await Promise.allSettled(Array.from({ length: 20 }, () => a2.verifyAdminCode(ADMIN.id, yanlis)));
    expect(sonuc.every((r) => r.status === "rejected")).toBe(true);
    const kayit = [...ayar.entries()].find(([k]) => k.startsWith("admin2fa.code."))![1] as any;
    expect(kayit.attempts).toBeLessThanOrEqual(5);
    await expect(a2.verifyAdminCode(ADMIN.id, c)).rejects.toThrow();
  });

  it("paralel DOĞRU kod isteklerinden yalnız biri kabul edilir (tek kullanım)", async () => {
    await a2.sendAdminCode(ADMIN);
    const c = kod();
    const sonuc = await Promise.allSettled(Array.from({ length: 5 }, () => a2.verifyAdminCode(ADMIN.id, c)));
    expect(sonuc.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("kanıt çerezi: beni hatırla yoksa 12 saat, varsa 7 gün", async () => {
    const dec = (t: string) => {
      const p = JSON.parse(Buffer.from(t.split(".")[1]!, "base64url").toString());
      return (p.exp - p.iat) / 3600;
    };
    await a2.sendAdminCode(ADMIN);
    expect(dec(await a2.verifyAdminCode(ADMIN.id, kod(), false))).toBe(12);
    vi.useFakeTimers();
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    await a2.sendAdminCode(ADMIN);
    expect(dec(await a2.verifyAdminCode(ADMIN.id, kod(), true))).toBe(168);
  });

  it("uyarı e-postası: HTML enjeksiyonu kaçışlanır / geçersiz değerler atılır", async () => {
    await a2.notifyAdminSuspicious({
      reason: "<script>x</script>",
      ip: '1.2.3.4"><a href=http://evil>',
      headers: { "cf-ipcity": '<a href="http://evil">Ankara</a>', "cf-ipcountry": "TR" },
      to: "admin@example.test",
    });
    const m = postalar.at(-1)!;
    expect(m.text).not.toContain("evil");
    expect(m.text).not.toContain("<a ");
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<a ");
    expect(m.html).not.toContain("evil");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.text).toContain("bilinmiyor");
    expect(m.text).toContain("TR");
  });

  it("uyarı e-postası: saatte en çok 5 (genel tavan, kalıcı kayıtla); aşınca gönderilmez", async () => {
    vi.useFakeTimers();
    for (let i = 0; i < 8; i++) {
      await a2.notifyAdminSuspicious({ reason: "r", ip: `9.9.9.${i + 1}`, to: "admin@example.test" });
    }
    expect(postalar.filter((p) => p.subject.includes("şüpheli"))).toHaveLength(5);
    // tavan veritabanında durur (süreç belleğinde değil)
    expect(await a2.notifyAdminSuspicious({ reason: "r", ip: "8.8.8.8", to: "admin@example.test" })).toBe(false);
    vi.advanceTimersByTime(61 * 60 * 1000);
    expect(await a2.notifyAdminSuspicious({ reason: "r", ip: "8.8.8.8", to: "admin@example.test" })).toBe(true);
  });
});

describe("2. denetim", () => {
  it("90 paralel uyarı isteği en çok 5 e-posta üretir; aynı IP'de 1", async () => {
    const istek = (ip: string) => a2.notifyAdminSuspicious({ reason: "r", ip, to: "admin@example.test" });
    for (let tur = 0; tur < 3; tur++) await Promise.all(Array.from({ length: 30 }, (_, i) => istek(`10.${tur}.0.${i}`)));
    expect(postalar.length).toBeGreaterThan(0);
    expect(postalar.length).toBeLessThanOrEqual(5);
    postalar.length = 0;
    ayar.clear();
    await Promise.all(Array.from({ length: 90 }, () => istek("5.5.5.5")));
    expect(postalar).toHaveLength(1);
  });

  it("kod e-postasında geçersiz/enjeksiyonlu IP yazılmaz", async () => {
    await a2.sendAdminCode(ADMIN, '1.2.3.4"><a href=http://evil>');
    expect(postalar.at(-1)!.text).not.toContain("evil");
    expect(postalar.at(-1)!.text).not.toContain("· IP");
  });

  it("düz metin e-postada HTML kaçışı görünmez", async () => {
    await a2.notifyAdminSuspicious({ reason: "şifre & kod", ip: "1.1.1.1", to: "admin@example.test" });
    expect(postalar.at(-1)!.text).toContain("şifre & kod");
    expect(postalar.at(-1)!.text).not.toContain("&amp;");
  });
});
