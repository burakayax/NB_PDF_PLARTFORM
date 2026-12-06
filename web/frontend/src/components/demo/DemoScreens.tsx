/**
 * DEMO HESABI — kullanıcının gördüğü ekranlar: üst menü bilgisi, süre/durum ekranı,
 * zorunlu şifre değiştirme, kilitli araç ve "bize ulaşın" penceresi.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  CalendarClock,
  CalendarX2,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { DemoConsentInput, DemoView } from "../../api/demo";
import type { Language } from "../../i18n/landing";
import { demoTimeLeft, formatDemoDate } from "../../lib/demoAccess";
import { setDemoLocked } from "../../lib/demoLock";
import { localizedPlanDisplayName } from "../../i18n/plans";

const CTA =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300";
const GHOST =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/[0.09]";
const INPUT =
  "w-full rounded-xl border border-white/12 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-400 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";

const planName = (demo: DemoView, language: Language) => localizedPlanDisplayName(demo.plan, language);

function usageRows(demo: DemoView, language: Language): Array<[string, string]> {
  const tr = language === "tr";
  const rows: Array<[string, string]> = [[tr ? "Paket" : "Plan", planName(demo, language)]];
  if (demo.startsAt) rows.push([tr ? "Başlangıç" : "Started", formatDemoDate(demo.startsAt, language)]);
  if (demo.endsAt) rows.push([tr ? "Bitiş" : "Ends", formatDemoDate(demo.endsAt, language)]);
  const { usage } = demo;
  rows.push([
    tr ? "İşlem" : "Operations",
    usage.opsTotal === null
      ? tr
        ? `${usage.opsUsed} kullanıldı`
        : `${usage.opsUsed} used`
      : `${usage.opsUsed} / ${usage.opsTotal}`,
  ]);
  if (usage.aiTotal > 0) rows.push([tr ? "Yapay zekâ hakkı" : "AI credits", `${usage.aiUsed} / ${usage.aiTotal}`]);
  if (usage.deepTotal > 0) rows.push([tr ? "Detaylı denetim kredisi" : "Deep audit credits", `${usage.deepUsed} / ${usage.deepTotal}`]);
  return rows;
}

function Rows({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
          <dt className="text-[13px] text-slate-400">{label}</dt>
          <dd className="text-right text-sm font-semibold text-slate-100">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Üst menüdeki küçük demo bilgisi; tıklanınca ayrıntı açılır. */
export function DemoNavChip({
  demo,
  language,
  onUpgrade,
  placement,
}: {
  demo: DemoView;
  language: Language;
  onUpgrade: () => void;
  /** nav: üst menüde (geniş ekran) · bar: menünün altında ince satır (dar ekran) */
  placement: "nav" | "bar";
}) {
  const tr = language === "tr";
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Son 48 saatte rozet amber olur; saat dakikada bir yenilenir.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const soon = !!demo.endsAt && new Date(demo.endsAt).getTime() - now <= 48 * 3_600_000;
  const tone = soon
    ? "border-amber-400/50 bg-amber-500/12 text-amber-100 hover:bg-amber-500/20"
    : "border-sky-400/35 bg-sky-500/10 text-sky-100 hover:bg-sky-500/18";
  const text = tr
    ? `Demo hesabınız ${formatDemoDate(demo.endsAt, language)} tarihinde bitecek`
    : `Your demo ends on ${formatDemoDate(demo.endsAt, language)}`;

  return (
    <div
      ref={rootRef}
      className={
        placement === "nav"
          ? "relative hidden min-w-0 xl:block"
          : "relative flex justify-center border-b border-white/[0.07] px-3 py-1.5 xl:hidden"
      }
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-testid={`demo-chip-${placement}`}
        className={`nb-transition inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${tone}`}
      >
        <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="text-left">{text}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open ? (
        <div className="absolute left-1/2 top-full z-[55] mt-2 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-white/12 bg-slate-900 p-4 text-left shadow-2xl">
          <p className="text-sm font-bold text-white">{tr ? "Demo hesabınız" : "Your demo account"}</p>
          <p className={`mt-0.5 text-xs font-semibold ${soon ? "text-amber-300" : "text-sky-300"}`}>
            {demoTimeLeft(demo.endsAt, language, now)}
          </p>
          <div className="mt-3">
            <Rows rows={usageRows(demo, language)} />
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onUpgrade();
            }}
            className={`${CTA} mt-3 w-full`}
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            {demo.payments.open ? (tr ? "Yükselt" : "Upgrade") : tr ? "Devam etmek için bize ulaşın" : "Contact us to continue"}
          </button>
          {demo.payments.open ? (
            <p className="mt-2 text-center text-[12px] text-slate-400">
              {tr ? "Ödeme tamamlanınca paketiniz hemen başlar." : "Your paid plan starts as soon as payment completes."}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ContactBlock({ email, language }: { email: string; language: Language }) {
  const tr = language === "tr";
  const [copied, setCopied] = useState(false);
  const subject = encodeURIComponent(tr ? "PDF PLATFORM demo hesabı" : "PDF PLATFORM demo account");
  return (
    <div className="rounded-xl border border-sky-400/25 bg-sky-500/[0.07] p-4">
      <p className="text-[13px] text-slate-300">{tr ? "Bize e-postayla ulaşın:" : "Reach us by email:"}</p>
      <p className="mt-1 break-all text-base font-bold text-white">{email}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`mailto:${email}?subject=${subject}`} className={GHOST}>
          <Mail className="h-4 w-4" aria-hidden />
          {tr ? "E-posta yaz" : "Write an email"}
        </a>
        <button
          type="button"
          className={GHOST}
          onClick={() => {
            void navigator.clipboard?.writeText(email).then(() => setCopied(true)).catch(() => {});
          }}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied ? (tr ? "Kopyalandı" : "Copied") : tr ? "Adresi kopyala" : "Copy address"}
        </button>
      </div>
    </div>
  );
}

/** Demoda ödeme kapalıysa "Yükselt" buraya gelir. */
export function DemoContactDialog({
  demo,
  language,
  onClose,
}: {
  demo: DemoView;
  language: Language;
  onClose: () => void;
}) {
  const tr = language === "tr";
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button type="button" className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-label={tr ? "Kapat" : "Close"} />
      <div className="relative w-full max-w-md rounded-2xl border border-white/12 bg-slate-900 p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label={tr ? "Kapat" : "Close"} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
          <X className="h-5 w-5" />
        </button>
        <h2 className="pr-8 text-lg font-bold text-white">{tr ? "Devam etmek ister misiniz?" : "Want to continue?"}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {tr
            ? "Demo hesabınızda çevrim içi ödeme kapalı. Paket seçimi için bizimle iletişime geçin; hesabınızı biz açalım."
            : "Online payment is disabled for your demo. Contact us and we will set up your plan."}
        </p>
        <div className="mt-4">
          <ContactBlock email={demo.contactEmail} language={language} />
        </div>
      </div>
    </div>
  );
}

function FullScreen({ children, testId }: { children: ReactNode; testId: string }) {
  return (
    <div
      data-testid={testId}
      className="fixed inset-0 z-[55] overflow-y-auto bg-[#070d1a]"
      role="dialog"
      aria-modal="true"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(37,99,235,0.35),transparent_70%)]"
      />
      <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-10">
        <img src="/navbar-logo.webp" alt="PDF PLATFORM" className="mb-6 h-10 w-auto" />
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90 shadow-2xl shadow-black/50">
          <div className="h-1.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />
          <div className="p-6 sm:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Süre bitti (hesap ücretsize döndü) / durduruldu / henüz başlamadı. */
export function DemoStatusScreen({
  demo,
  language,
  onUpgrade,
  onContinueFree,
  onLogout,
}: {
  demo: DemoView;
  language: Language;
  onUpgrade: () => void;
  onContinueFree: () => void | Promise<void>;
  onLogout: () => void;
}) {
  const tr = language === "tr";
  const finished = demo.status === "EXPIRED" || demo.status === "ENDED";
  const suspended = demo.status === "SUSPENDED";
  const Icon = finished ? CalendarX2 : suspended ? PauseCircle : CalendarClock;
  const title = finished
    ? tr
      ? "Demo süreniz tamamlandı"
      : "Your demo has ended"
    : suspended
      ? tr
        ? "Demo hesabınız geçici olarak durduruldu"
        : "Your demo is paused"
      : tr
        ? "Demonuz henüz başlamadı"
        : "Your demo has not started yet";
  // Ödeme kapalıysa "paket seçin" denmez: ekranda satın alma düğmesi de yoktur.
  const finishedLead = demo.payments.open
    ? tr
      ? "PDF PLATFORM'u denediğiniz için teşekkür ederiz. Hesabınız silinmedi, ücretsiz hesaba dönüştü. Aynı bilgilerle kullanmaya devam edebilir, dilediğinizde bir paket seçebilirsiniz."
      : "Thank you for trying PDF PLATFORM. Your account was not deleted; it is now a free account. Keep using it with the same sign-in details, and choose a plan whenever you like."
    : tr
      ? "PDF PLATFORM'u denediğiniz için teşekkür ederiz. Hesabınız silinmedi, ücretsiz hesaba dönüştü. Aynı bilgilerle kullanmaya devam edebilirsiniz."
      : "Thank you for trying PDF PLATFORM. Your account was not deleted; it is now a free account. Keep using it with the same sign-in details.";
  const lead = finished
    ? finishedLead
    : suspended
      ? tr
        ? "Ayrıntı için bizimle iletişime geçin. Durdurulan süre, demo yeniden açıldığında size geri verilir."
        : "Contact us for details. Paused time is returned when the demo resumes."
      : tr
        ? (demo.message ?? "Başlangıç tarihi geldiğinde hesabınız kendiliğinden açılır.")
        : demo.startsAt
          ? `Your account opens automatically on ${formatDemoDate(demo.startsAt, language)}.`
          : "Contact us to start your demo.";

  return (
    <FullScreen testId="demo-status-screen">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/12 text-sky-300">
        <Icon className="h-7 w-7" aria-hidden />
      </div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{lead}</p>

      {finished || suspended ? (
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            {tr ? "Demo özetiniz" : "Your demo summary"}
          </p>
          <Rows rows={usageRows(demo, language)} />
        </div>
      ) : null}

      {finished && demo.giftCredits > 0 ? (
        <p data-testid="demo-gift" className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-100">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            {tr
              ? `Ücretsiz hesabınıza ${demo.giftCredits} hediye yapay zekâ işlemi tanımlandı. Temel yapay zekâ araçlarında kullanabilirsiniz.`
              : `${demo.giftCredits} free AI operations have been added to your account. Use them in the basic AI tools.`}
          </span>
        </p>
      ) : null}

      {finished ? (
        <div className="mt-5 flex flex-col gap-2.5">
          {demo.payments.open ? (
            <button type="button" onClick={onUpgrade} className={`${CTA} w-full`}>
              <Sparkles className="h-4 w-4" aria-hidden />
              {tr ? "Paketleri incele" : "See plans"}
            </button>
          ) : null}
          <button type="button" onClick={() => void onContinueFree()} className={`${demo.payments.open ? GHOST : CTA} w-full`}>
            {tr ? "Ücretsiz hesapla devam et" : "Continue with the free account"}
          </button>
        </div>
      ) : null}

      <div className="mt-4">
        <ContactBlock email={demo.contactEmail} language={language} />
      </div>

      <button type="button" onClick={onLogout} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white">
        <LogOut className="h-4 w-4" aria-hidden />
        {tr ? "Çıkış yap" : "Sign out"}
      </button>
    </FullScreen>
  );
}

/** Ticari ileti izni metni — sunucuda kanıt olarak saklanan cümleyle AYNI olmalı. */
export const DEMO_MARKETING_TEXT = {
  tr: "Kampanya, ipucu ve yeniliklerden e-posta ile haberdar olmak istiyorum. (İsteğe bağlı — istediğiniz zaman tek tıkla çıkabilirsiniz.)",
  en: "I'd like to receive emails about campaigns, tips and updates. (Optional — you can unsubscribe anytime with one click.)",
} as const;

type CookieChoice = DemoConsentInput["cookies"];

/**
 * İLK GİRİŞ ONAYI: şartlar ve aydınlatma (zorunlu), çerez seçimi, ticari ileti izni (isteğe bağlı).
 * Hiçbir isteğe bağlı kutu önceden işaretli gelmez; çerezde yalnız daha önce yapılan seçim korunur.
 */
export function DemoConsentScreen({
  language,
  initialCookies,
  onSubmit,
  onLogout,
}: {
  language: Language;
  initialCookies: CookieChoice;
  onSubmit: (input: DemoConsentInput) => Promise<void>;
  onLogout: () => void;
}) {
  const tr = language === "tr";
  const [terms, setTerms] = useState(false);
  const [notice, setNotice] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [cookies, setCookies] = useState<CookieChoice>(initialCookies);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ok = terms && notice;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ok || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit({ termsAccepted: true, privacyNoticeRead: true, marketingConsent: marketing, cookies, language });
    } catch (e) {
      setError(e instanceof Error ? e.message : tr ? "Onaylar kaydedilemedi." : "Could not save your choices.");
    } finally {
      setBusy(false);
    }
  }

  const box = "mt-0.5 h-4 w-4 shrink-0 accent-cyan-500";
  const link = "font-semibold text-sky-300 underline underline-offset-2 hover:text-sky-200";
  const row = "flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-slate-200";
  const heading = "mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400";
  const doc = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {label}
    </a>
  );
  const cookieRows: Array<[keyof CookieChoice, string, string]> = [
    ["analytics", tr ? "Analitik" : "Analytics", tr ? "Anonim kullanım istatistikleri." : "Anonymous usage statistics."],
    ["errorMonitoring", tr ? "Hata izleme" : "Error monitoring", tr ? "Hataları çözmek için tanı raporları." : "Diagnostic reports to fix bugs."],
    ["marketing", tr ? "Pazarlama" : "Marketing", tr ? "Kişiselleştirilmiş içerik ve reklam." : "Personalised content and ads."],
  ];

  return (
    <FullScreen testId="demo-consent-screen">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/12 text-sky-300">
        <ShieldCheck className="h-7 w-7" aria-hidden />
      </div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">{tr ? "Başlamadan önce" : "Before you start"}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        {tr ? "Hesabınızı kullanmaya başlamak için aşağıdaki onayları tamamlayın." : "Confirm the items below to start using your account."}
      </p>
      <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-5">
        <div className="space-y-3">
          <label className={row}>
            <input type="checkbox" data-testid="demo-consent-terms" className={box} checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>
              {tr ? (
                <>{doc("/terms", "Hizmet Şartları")}’nı okudum ve kabul ediyorum.</>
              ) : (
                <>I have read and accept the {doc("/en/terms", "Terms of Service")}.</>
              )}{" "}
              <span className="font-bold text-amber-300">({tr ? "zorunlu" : "required"})</span>
            </span>
          </label>
          <label className={row}>
            <input type="checkbox" data-testid="demo-consent-notice" className={box} checked={notice} onChange={(e) => setNotice(e.target.checked)} />
            <span>
              {tr ? (
                <>{doc("/kvkk", "KVKK Aydınlatma Metni")} ve {doc("/privacy", "Gizlilik Politikası")}’nı okudum.</>
              ) : (
                <>I have read the {doc("/kvkk", "privacy (KVKK) notice")} and the {doc("/en/privacy", "Privacy Policy")}.</>
              )}{" "}
              <span className="font-bold text-amber-300">({tr ? "zorunlu" : "required"})</span>
            </span>
          </label>
        </div>

        <fieldset className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <legend className="px-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">{tr ? "Çerez tercihleri" : "Cookie choices"}</legend>
          <p className="text-[12px] leading-relaxed text-slate-400">
            {tr ? "Oturum ve güvenlik için gerekli çerezler her zaman açıktır. Diğerleri size kalmış." : "Cookies required for sign-in and security are always on. The rest are up to you."}
          </p>
          <div className="mt-3 space-y-2.5">
            {cookieRows.map(([key, title, hint]) => (
              <label key={key} className={row}>
                <input type="checkbox" data-testid={`demo-cookie-${key}`} className={box} checked={cookies[key]} onChange={(e) => setCookies({ ...cookies, [key]: e.target.checked })} />
                <span>
                  <b className="text-white">{title}</b> <span className="text-slate-400">— {hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <p className={heading}>{tr ? "İsteğe bağlı" : "Optional"}</p>
          <label className={row}>
            <input type="checkbox" data-testid="demo-consent-marketing" className={box} checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
            <span>{DEMO_MARKETING_TEXT[language]}</span>
          </label>
        </div>

        {error ? <p role="alert" className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p> : null}
        <button type="submit" disabled={!ok || busy} className={`${CTA} w-full disabled:cursor-not-allowed disabled:opacity-50`}>
          {busy ? (tr ? "Kaydediliyor…" : "Saving…") : tr ? "Onayla ve devam et" : "Confirm and continue"}
        </button>
      </form>
      <button type="button" onClick={onLogout} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white">
        <LogOut className="h-4 w-4" aria-hidden />
        {tr ? "Çıkış yap" : "Sign out"}
      </button>
    </FullScreen>
  );
}

/** Yönetici "ilk girişte şifre değiştirsin" dediyse. */
export function DemoPasswordScreen({
  language,
  changePassword,
  onDone,
  onLogout,
}: {
  language: Language;
  changePassword: (currentPassword: string, newPassword: string) => Promise<unknown>;
  onDone: () => void | Promise<void>;
  onLogout: () => void;
}) {
  const tr = language === "tr";
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (next !== again) {
      setError(tr ? "Yeni şifreler birbiriyle aynı değil." : "New passwords do not match.");
      return;
    }
    if (next === current) {
      setError(tr ? "Yeni şifre eskisinden farklı olmalı." : "Choose a different password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await changePassword(current, next);
      await onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : tr ? "Şifre değiştirilemedi." : "Could not change password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <FullScreen testId="demo-password-screen">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/12 text-sky-300">
        <KeyRound className="h-7 w-7" aria-hidden />
      </div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
        {tr ? "Yeni şifrenizi belirleyin" : "Set your new password"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        {tr
          ? "Başlamadan önce size gönderilen şifreyi yalnız sizin bildiğiniz bir şifreyle değiştirin."
          : "Before you start, replace the password we sent you with one only you know."}
      </p>
      <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-3">
        <input className={INPUT} type="password" autoComplete="current-password" required placeholder={tr ? "E-postadaki şifre" : "Password from the email"} value={current} onChange={(e) => setCurrent(e.target.value)} />
        <input className={INPUT} type="password" autoComplete="new-password" required minLength={10} placeholder={tr ? "Yeni şifre" : "New password"} value={next} onChange={(e) => setNext(e.target.value)} />
        <input className={INPUT} type="password" autoComplete="new-password" required minLength={10} placeholder={tr ? "Yeni şifre (tekrar)" : "Repeat new password"} value={again} onChange={(e) => setAgain(e.target.value)} />
        <p className="text-[12px] text-slate-400">
          {tr ? "En az 10 karakter; büyük harf, küçük harf, rakam ve işaret içermeli." : "At least 10 characters with upper and lower case, a digit and a symbol."}
        </p>
        {error ? <p role="alert" className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p> : null}
        <button type="submit" disabled={busy} className={`${CTA} w-full disabled:opacity-60`}>
          {busy ? (tr ? "Kaydediliyor…" : "Saving…") : tr ? "Şifreyi kaydet ve başla" : "Save and start"}
        </button>
      </form>
      <button type="button" onClick={onLogout} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white">
        <LogOut className="h-4 w-4" aria-hidden />
        {tr ? "Çıkış yap" : "Sign out"}
      </button>
    </FullScreen>
  );
}

/**
 * Demoda kapalı araç: aracın NORMAL ekranı (dosya yükleme alanı dahil) soluk ve dokunulmaz görünür,
 * üstüne kilit kartı biner. Kart kapatılamaz ve boş bir yere tıklamak onu kaldırmaz.
 * Üç kat engel: (1) ekran "inert" (tıklanmaz, odaklanmaz), (2) üstte tıklamayı yutan perde,
 * (3) sürükle-bırak, yapıştırma, tuş ve dosya seçimi yakalama aşamasında durdurulur.
 * Asıl güvenlik sunucudadır; cihazda çalışan araçlarda bu kat ekran tarafıdır.
 */
export function DemoLockFrame({ locked, overlay, children }: { locked: boolean; overlay: ReactNode; children: ReactNode }) {
  useEffect(() => {
    setDemoLocked(locked);
    return () => setDemoLocked(false);
  }, [locked]);
  if (!locked) return <>{children}</>;
  const stop = (e: { preventDefault: () => void; stopPropagation: () => void }) => {
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div data-testid="demo-lock-frame" className="relative min-h-[28rem]">
      <div
        inert
        aria-hidden="true"
        className="pointer-events-none select-none opacity-40 saturate-50"
        onDropCapture={stop}
        onDragOverCapture={stop}
        onPasteCapture={stop}
        onKeyDownCapture={stop}
        onChangeCapture={stop}
        onInputCapture={stop}
      >
        {children}
      </div>
      <div
        data-testid="demo-lock-shield"
        className="absolute inset-0 z-20 cursor-not-allowed"
        onClick={stop}
        onDropCapture={stop}
        onDragOver={stop}
        onDrop={stop}
        onContextMenu={stop}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center px-3 pt-8 sm:pt-14">
        <div className="pointer-events-auto w-full max-w-xl">{overlay}</div>
      </div>
    </div>
  );
}

/** Demoda kapalı araç açılmak istendiğinde (ekranı olmayan araçlarda) gösterilen kart. */
export function DemoToolLocked({
  demo,
  language,
  toolName,
  onUpgrade,
  overlay = false,
}: {
  demo: DemoView;
  language: Language;
  toolName: string;
  onUpgrade: () => void;
  /** Aracın üstüne binen kart: kenar boşluğu olmaz, arkadaki ekran okunur kalsın diye daha opaktır. */
  overlay?: boolean;
}) {
  const tr = language === "tr";
  return (
    <section
      data-testid="demo-tool-locked"
      role={overlay ? "alertdialog" : undefined}
      aria-label={overlay ? toolName : undefined}
      className={`mx-auto w-full max-w-xl rounded-3xl border border-white/10 p-6 text-center shadow-2xl sm:p-8 ${overlay ? "bg-slate-900/95 ring-1 ring-amber-400/20 backdrop-blur" : "my-6 bg-slate-900/80"}`}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/12 text-amber-300">
        <Lock className="h-7 w-7" aria-hidden />
      </div>
      <h2 className="mt-4 text-xl font-bold text-white">{toolName}</h2>
      <p className="mt-2 text-sm font-semibold text-amber-200">
        {tr ? "Bu araç demo hesabınızda kapalı." : "This tool is not included in your demo."}
      </p>
      {demo.tools.lockedMessage ? <p className="mt-2 text-sm leading-relaxed text-slate-300">{demo.tools.lockedMessage}</p> : null}
      <button type="button" onClick={onUpgrade} className={`${CTA} mt-5`}>
        <Sparkles className="h-4 w-4" aria-hidden />
        {demo.payments.open ? (tr ? "Yükselt" : "Upgrade") : tr ? "Bize ulaşın" : "Contact us"}
      </button>
    </section>
  );
}
