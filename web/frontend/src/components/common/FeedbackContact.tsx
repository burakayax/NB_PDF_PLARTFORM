import { useState } from "react";
import type { Language } from "../../i18n/landing";
import { readAccessToken } from "../../lib/accessTokenStore";

/**
 * Yorumun altındaki "düzelince haber verelim mi?" alanı.
 *
 * İKİ YOL (Patron kararı, 2026-12-02):
 *  - Giriş yapmış üye: onay kutusu → yanıt hesabındaki e-postaya gider, adres yazması gerekmez.
 *  - Misafir: isteğe bağlı e-posta kutusu → yanıt yalnız o adrese gider.
 * İkisi de İSTEĞE BAĞLI; boş bırakan kişi eskisi gibi tamamen anonim kalır.
 * Adres yalnızca bu geri bildirime cevap için kullanılır (ticari ileti DEĞİL).
 */

const L = {
  tr: {
    emailLabel: "Düzelince haber verelim mi? E-posta (isteğe bağlı)",
    emailPlaceholder: "ornek@eposta.com",
    notifyLabel: "Düzelince hesabımdaki e-postaya haber verin",
    note: "Adresiniz yalnızca bu geri bildirime yanıt için kullanılır.",
    invalid: "E-posta adresi geçerli görünmüyor.",
  },
  en: {
    emailLabel: "Want to hear when it's fixed? Email (optional)",
    emailPlaceholder: "name@example.com",
    notifyLabel: "Email me at my account address when it's fixed",
    note: "Your address is only used to reply to this feedback.",
    invalid: "That email address doesn't look valid.",
  },
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FeedbackContactState = {
  email: string;
  notify: boolean;
  loggedIn: boolean;
  setEmail: (v: string) => void;
  setNotify: (v: boolean) => void;
  /** Adres yazılmış ama geçersizse true (gönderim engellenmez, yalnız adres atlanır). */
  emailInvalid: boolean;
  /** Sunucuya gidecek ek alanlar. */
  extra: () => { contactEmail?: string; notifyMe?: boolean };
  /** Kişi geri dönüş istediyse true (teşekkür metni için). */
  wantsReply: () => boolean;
};

export function useFeedbackContact(): FeedbackContactState {
  const [email, setEmail] = useState("");
  const [notify, setNotify] = useState(false);
  const loggedIn = Boolean(readAccessToken());
  const trimmed = email.trim();
  const emailInvalid = trimmed !== "" && !EMAIL_RE.test(trimmed);
  return {
    email,
    notify,
    loggedIn,
    setEmail,
    setNotify,
    emailInvalid,
    extra: () => {
      const out: { contactEmail?: string; notifyMe?: boolean } = {};
      if (loggedIn && notify) out.notifyMe = true;
      if (!loggedIn && trimmed !== "" && !emailInvalid) out.contactEmail = trimmed;
      return out;
    },
    wantsReply: () => (loggedIn ? notify : trimmed !== "" && !emailInvalid),
  };
}

/** Puan isteğine eklenecek başlıklar (giriş yapmışsa Authorization). */
export function ratingRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = readAccessToken();
  if (token) headers.authorization = `Bearer ${token}`;
  return headers;
}

export function FeedbackContactFields({
  language,
  state,
  className,
}: {
  language: Language;
  state: FeedbackContactState;
  className?: string;
}) {
  const t = L[language === "tr" ? "tr" : "en"];
  return (
    <div className={className}>
      {state.loggedIn ? (
        <label className="flex items-center gap-2 text-[12px] text-slate-300">
          <input
            type="checkbox"
            checked={state.notify}
            onChange={(e) => state.setNotify(e.target.checked)}
            className="h-4 w-4 accent-cyan-500"
          />
          {t.notifyLabel}
        </label>
      ) : (
        <label className="block text-[12px] text-slate-300">
          {t.emailLabel}
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            value={state.email}
            maxLength={254}
            onChange={(e) => state.setEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            className="mt-1 w-full rounded-lg border border-white/[0.15] bg-black/30 px-3 py-2 text-[13px] text-slate-100 outline-none placeholder:text-slate-400 focus:border-cyan-400/60"
          />
        </label>
      )}
      {state.emailInvalid ? (
        <p className="mt-1 text-[12px] text-amber-300">{t.invalid}</p>
      ) : (
        <p className="mt-1 text-[11px] text-slate-400">{t.note}</p>
      )}
    </div>
  );
}
