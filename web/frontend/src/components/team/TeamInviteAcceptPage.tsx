import { useEffect, useState } from "react";
import { getSaasApiBase } from "../../api/saasBase";
import { loginAuthUser, refreshAuthSession } from "../../api/auth";

type State = "loading_token" | "no_token" | "loading_preview" | "form" | "accepting" | "success" | "error";
type Lang = "tr" | "en";

const T = {
  tr: {
    title: "Ekip Davetini Kabul Et",
    subtitle: (teamName: string, ownerName: string) =>
      `${ownerName} sizi "${teamName}" ekibine davet etti. Hesap oluşturun ve katılın.`,
    firstName: "Ad",
    lastName: "Soyad",
    email: "E-posta",
    password: "Şifre",
    submit: "Hesap Oluştur ve Daveti Kabul Et",
    submitting: "İşleniyor...",
    successTitle: "Ekibe Katıldınız!",
    successMsg: "Ekibe başarıyla katıldınız. Artık tüm PDF araçlarına Business erişiminiz var.",
    goPanel: "Panele Git →",
    errorTitle: "Hata Oluştu",
    retry: "Tekrar Dene",
    noTokenTitle: "Geçersiz Davet Bağlantısı",
    noTokenMsg: "Bu davet bağlantısı geçersiz veya eksik.",
    noTokenHint: "Lütfen e-postanızdaki bağlantıyı kullanın.",
    existingFound: "Bu e-posta ile bir hesabınız zaten var. Şifrenizle giriş yaparak daveti kabul edin.",
    existingSubmit: "Giriş Yap ve Daveti Kabul Et",
    haveAccount: "Zaten hesabım var",
    noAccount: "Yeni hesap oluşturmak istiyorum",
    useSession: "Bu tarayıcıda oturumum açık, o hesapla kabul et",
    pwMin: "Şifre en az 10 karakter olmalıdır.",
    pwLower: "Şifre en az bir küçük harf içermelidir.",
    pwUpper: "Şifre en az bir büyük harf içermelidir.",
    pwDigit: "Şifre en az bir rakam içermelidir.",
    pwSymbol: "Şifre en az bir özel karakter içermelidir.",
  },
  en: {
    title: "Accept Team Invite",
    subtitle: (teamName: string, ownerName: string) =>
      `${ownerName} invited you to join "${teamName}". Create an account to get started.`,
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    password: "Password",
    submit: "Create Account & Accept Invite",
    submitting: "Processing...",
    successTitle: "You Joined the Team!",
    successMsg: "You have successfully joined the team. You now have full Business access to all PDF tools.",
    goPanel: "Go to Dashboard →",
    errorTitle: "An Error Occurred",
    retry: "Try Again",
    noTokenTitle: "Invalid Invite Link",
    noTokenMsg: "This invite link is invalid or missing.",
    noTokenHint: "Please use the link from your email.",
    existingFound: "You already have an account with this email. Sign in with your password to accept the invite.",
    existingSubmit: "Sign In & Accept Invite",
    haveAccount: "I already have an account",
    noAccount: "I want to create a new account",
    useSession: "I'm signed in on this browser — accept with that account",
    pwMin: "Password must be at least 10 characters.",
    pwLower: "Password must include a lowercase letter.",
    pwUpper: "Password must include an uppercase letter.",
    pwDigit: "Password must include a number.",
    pwSymbol: "Password must include a symbol.",
  },
};

const INVITE_ERRORS: Record<string, { tr: string; en: string }> = {
  INVITE_NOT_FOUND: {
    tr: "Davet bulunamadı. Bağlantı daha önce kullanılmış ya da iptal edilmiş olabilir.",
    en: "Invite not found. The link may already have been used or cancelled.",
  },
  INVITE_ALREADY_USED: { tr: "Bu davet daha önce kullanılmış.", en: "This invite has already been used." },
  INVITE_EMAIL_MISMATCH: {
    tr: "Bu davet başka bir e-posta adresine gönderilmiş. Davet edilen adresin hesabıyla kabul edin.",
    en: "This invite was sent to a different email address. Accept it with the invited account.",
  },
  TEAM_SUBSCRIPTION_EXPIRED: {
    tr: "Ekibin Business aboneliği şu an etkin değil. Ekip sahibine bildirin.",
    en: "The team's Business subscription is not active. Please tell the team owner.",
  },
  SEAT_LIMIT_REACHED: {
    tr: "Ekipte boş koltuk kalmamış. Ekip sahibine bildirin.",
    en: "There is no free seat in the team. Please tell the team owner.",
  },
  OWNER_CANNOT_JOIN_OWN_TEAM: { tr: "Kendi ekibinize üye olarak katılamazsınız.", en: "You cannot join your own team." },
  ALREADY_TEAM_OWNER: {
    tr: "Kendi Business ekibiniz varken başka bir ekibe katılamazsınız.",
    en: "You cannot join another team while you own a Business team.",
  },
  ALREADY_IN_ANOTHER_TEAM: {
    tr: "Zaten başka bir ekibin üyesisiniz. Önce o ekipten çıkarılmanız gerekir.",
    en: "You are already a member of another team. You must leave it first.",
  },
  NO_SESSION: {
    tr: "Bu tarayıcıda açık bir oturum bulunamadı. Şifrenizle giriş yapın ya da önce siteden giriş yapıp bu bağlantıyı yeniden açın.",
    en: "No active session in this browser. Sign in with your password, or sign in on the site first and reopen this link.",
  },
};

function inviteErrorText(message: string, lang: Lang): string {
  return INVITE_ERRORS[message]?.[lang] ?? (message || (lang === "tr" ? "Bir hata oluştu." : "Something went wrong."));
}

function detectLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const p = params.get("lang");
  if (p === "tr" || p === "en") return p;
  const nav = (navigator.language ?? "").toLowerCase();
  return nav.startsWith("tr") ? "tr" : "en";
}

function validatePassword(pw: string, lang: Lang): string | null {
  const t = T[lang];
  if (pw.length < 10) return t.pwMin;
  if (!/[a-z]/.test(pw)) return t.pwLower;
  if (!/[A-Z]/.test(pw)) return t.pwUpper;
  if (!/\d/.test(pw)) return t.pwDigit;
  if (!/[^A-Za-z0-9]/.test(pw)) return t.pwSymbol;
  return null;
}

export function TeamInviteAcceptPage() {
  const [lang] = useState<Lang>(detectLang);
  const t = T[lang];

  const [state, setState] = useState<State>("loading_token");
  const [token, setToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [teamName, setTeamName] = useState("");
  const [ownerName, setOwnerName] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) {
      setState("no_token");
      return;
    }
    setToken(t);
    setState("loading_preview");

    fetch(`${getSaasApiBase()}/api/team/invite/preview?token=${encodeURIComponent(t)}`)
      .then(async (res) => {
        if (!res.ok) {
          const d = await res.json() as { message?: string };
          throw new Error(inviteErrorText(d.message ?? "INVITE_NOT_FOUND", lang));
        }
        return res.json() as Promise<{ email: string; teamName: string; ownerName: string }>;
      })
      .then((data) => {
        setEmail(data.email);
        setTeamName(data.teamName);
        setOwnerName(data.ownerName);
        setState("form");
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : "Davet bilgileri alınamadı.");
        setState("error");
      });
  }, []);

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    // Güç kuralı yalnız yeni hesapta; mevcut şifre olduğu gibi kabul edilir.
    if (mode === "new" && passwordError) {
      setPasswordError(validatePassword(val, lang));
    }
  };

  const handleRegisterAndAccept = async (e: React.FormEvent) => {
    e.preventDefault();

    const pwErr = validatePassword(password, lang);
    if (pwErr) {
      setPasswordError(pwErr);
      return;
    }
    setPasswordError(null);

    setState("accepting");
    try {
      const regRes = await fetch(`${getSaasApiBase()}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email,
          password,
          firstName,
          lastName,
          preferredLanguage: lang,
          skipEmailVerification: true,
          inviteToken: token,
        }),
      });
      if (regRes.status === 409) {
        // Bu adresin hesabı zaten var: yeni hesap açmak yerine mevcut hesapla kabul edilir.
        setMode("existing");
        setPassword("");
        setNotice(t.existingFound);
        setState("form");
        return;
      }
      if (!regRes.ok) {
        const d = await regRes.json() as { message?: string };
        throw new Error(d.message ?? "Kayıt başarısız.");
      }

      const loginRes = await fetch(`${getSaasApiBase()}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (!loginRes.ok) {
        const d = await loginRes.json() as { message?: string };
        throw new Error(d.message ?? "Giriş başarısız.");
      }
      const loginData = await loginRes.json() as { accessToken?: string };
      const accessToken = loginData.accessToken;
      if (!accessToken) throw new Error("Giriş tokeni alınamadı.");

      await acceptWith(accessToken);
    } catch (err) {
      fail(err);
    }
  };

  const fail = (err: unknown) => {
    setErrorMsg(inviteErrorText(err instanceof Error ? err.message : "", lang));
    setState("error");
  };

  const acceptWith = async (accessToken: string) => {
    const acceptRes = await fetch(`${getSaasApiBase()}/api/team/invite/accept`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      credentials: "include",
      body: JSON.stringify({ token }),
    });
    if (!acceptRes.ok) {
      const d = await acceptRes.json() as { message?: string };
      throw new Error(d.message ?? "Davet kabul edilemedi.");
    }
    setState("success");
  };

  const handleExistingAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("accepting");
    try {
      const login = await loginAuthUser(email, password);
      await acceptWith(login.accessToken);
    } catch (err) {
      fail(err);
    }
  };

  /** Bu tarayıcıda oturumu açık olan (ör. Google ile giren) kullanıcı için. */
  const handleSessionAccept = async () => {
    setState("accepting");
    try {
      const session = await refreshAuthSession();
      if (!session?.accessToken) throw new Error("NO_SESSION");
      await acceptWith(session.accessToken);
    } catch (err) {
      fail(err);
    }
  };

  if (state === "loading_token" || state === "loading_preview") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#05080f]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (state === "no_token") {
    return (
      <InvitePageWrapper title={t.noTokenTitle}>
        <div className="rounded-xl border border-red-500/25 bg-red-500/8 p-5 text-center">
          <p className="text-2xl mb-3">❌</p>
          <p className="text-sm text-red-400">{t.noTokenMsg}</p>
          <p className="mt-2 text-xs text-slate-400">{t.noTokenHint}</p>
        </div>
      </InvitePageWrapper>
    );
  }

  if (state === "success") {
    return (
      <InvitePageWrapper title={t.successTitle}>
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-5 text-center">
          <p className="text-3xl mb-3">🎉</p>
          <p className="text-sm text-emerald-400 font-semibold">{t.successMsg}</p>
        </div>
        <a
          href="/web"
          className="mt-5 block w-full rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 py-3 text-center text-sm font-bold text-white hover:from-cyan-500 hover:to-sky-500"
        >
          {t.goPanel}
        </a>
      </InvitePageWrapper>
    );
  }

  if (state === "error") {
    return (
      <InvitePageWrapper title={t.errorTitle}>
        <div className="rounded-xl border border-red-500/25 bg-red-500/8 p-5 text-center">
          <p className="text-2xl mb-3">⚠️</p>
          <p className="text-sm text-red-400">{errorMsg}</p>
        </div>
        <button
          type="button"
          onClick={() => setState("form")}
          className="mt-4 w-full rounded-xl border border-white/[0.08] py-2.5 text-sm text-slate-300 hover:bg-white/[0.04]"
        >
          {t.retry}
        </button>
      </InvitePageWrapper>
    );
  }

  return (
    <InvitePageWrapper title={t.title}>
      {teamName && (
        <p className="mb-6 text-sm text-slate-400 text-center">
          {t.subtitle(teamName, ownerName)}
        </p>
      )}
      {notice && (
        <p className="mb-4 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          {notice}
        </p>
      )}
      <form
        onSubmit={(e) => { void (mode === "new" ? handleRegisterAndAccept(e) : handleExistingAccept(e)); }}
        className="space-y-4"
      >
        {mode === "new" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">{t.firstName}</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500/50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">{t.lastName}</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">{t.email}</label>
          <input
            type="email"
            value={email}
            readOnly
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-sm text-slate-400 outline-none cursor-not-allowed"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">{t.password}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            required
            minLength={mode === "new" ? 10 : undefined}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500/50 bg-white/[0.04] ${
              passwordError ? "border-red-500/60" : "border-white/[0.08]"
            }`}
          />
          {passwordError && (
            <p className="mt-1.5 text-xs text-red-400">{passwordError}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={state === "accepting"}
          className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 py-3 text-sm font-bold text-white disabled:opacity-60 hover:from-cyan-500 hover:to-sky-500"
        >
          {state === "accepting" ? t.submitting : mode === "new" ? t.submit : t.existingSubmit}
        </button>
      </form>
      <div className="mt-4 space-y-2 text-center">
        <button
          type="button"
          onClick={() => {
            setMode(mode === "new" ? "existing" : "new");
            setPassword("");
            setPasswordError(null);
            setNotice(null);
          }}
          className="block w-full text-xs font-medium text-cyan-300 hover:text-cyan-200"
        >
          {mode === "new" ? t.haveAccount : t.noAccount}
        </button>
        <button
          type="button"
          onClick={() => { void handleSessionAccept(); }}
          className="block w-full text-xs text-slate-400 hover:text-slate-200"
        >
          {t.useSession}
        </button>
      </div>
    </InvitePageWrapper>
  );
}

function InvitePageWrapper({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#05080f] px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            PDF Platform
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">{title}</h1>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#0f172a] p-6 shadow-2xl">
          {children}
        </div>
      </div>
    </div>
  );
}
