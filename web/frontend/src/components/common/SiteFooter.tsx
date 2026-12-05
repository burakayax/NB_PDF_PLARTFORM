import { landingTranslations, type Language } from "../../i18n/landing";
import { useSettings } from "../../hooks/useSettings";
import { TOOLS } from "../../lib/toolCatalog";
import { localizedPath } from "../../seo/enSlugs.mjs";
import { CrawlableLink } from "../seo/CrawlableLink";
import { ThemeToggle } from "./ThemeToggle";
import { PaytrBadge } from "./PaytrBadge";
import { SocialIcon, socialLabelFromUrl, socialPlatformFromUrl } from "./socialIcons";

/**
 * Sitenin ortak alt bilgisi. İki boy vardır:
 *  - SiteFooter (ana sayfa, araç sayfaları, blog): marka, üç kısa bağlantı satırı, tek alt şerit.
 *  - SiteFooter `workspace` (giriş yapmış üye): yalnız yasal bağlantılar, iletişim ve satıcı bilgisi.
 * Her bağlantı gerçek bir <a href> (arama motorları görür). `on…` verilirse tıklamada sayfa yenilenmeden
 * uygulama içi işlem çalışır. Bağlantılar dile göre çevrilir (`localizedPath`): İngilizce sayfalar
 * Türkçe adrese bağlanırsa Google İngilizce sürümü kopya sayıyor.
 */

export type SiteFooterProps = {
  language: Language;
  onUseWebApp?: () => void;
  onOpenAbout?: () => void;
  onContact?: () => void;
  onOpenTerms?: () => void;
  onOpenPrivacy?: () => void;
  onOpenKvkk?: () => void;
  /** Giriş yapmış kullanıcının çalışma alanı: küçük alt bilgi, KVKK İngilizcede de listelenir. */
  workspace?: boolean;
};

/**
 * En çok işe yarayan altı araç (Search Console'da tıklama getirenler: CV, Word-PDF, UDF; artı en temel iki iş).
 * Diğer araçlar ana sayfadaki araç listesinden ve site haritasından erişilir.
 */
const POPULAR_IDS = ["merge", "compress", "pdf-to-word", "word-to-pdf", "udf-to-pdf", "cv-olustur"];

type FooterLink = { label: string; href: string; action?: () => void };

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  const { action } = link;
  return (
    <a
      href={link.href}
      className={`inline-flex items-center !px-0 underline-offset-4 transition-colors hover:text-white hover:underline ${className}`}
      onClick={
        action
          ? (e) => {
              // Yeni sekmede açma (Ctrl/⌘ tıklama) tarayıcıya bırakılır.
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              action();
            }
          : undefined
      }
    >
      {link.label}
    </a>
  );
}

/** Solda küçük başlık, yanında tek sıra (sığmazsa alta geçen) bağlantılar. Telefonda başlık üstte. */
function FooterRow({ title, links, more }: { title: string; links: FooterLink[]; more?: FooterLink }) {
  return (
    <div className="border-t border-white/[0.08] py-3 md:grid md:grid-cols-[7.5rem_1fr] md:items-baseline md:gap-4">
      <p className="mb-1 !text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-300 md:mb-0">{title}</p>
      <ul className="flex flex-wrap items-center gap-x-5 md:gap-y-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterAnchor link={link} className="!min-h-[36px] !text-[14px] text-slate-200 md:!min-h-0 md:!text-[13.5px]" />
          </li>
        ))}
        {more ? (
          <li>
            <FooterAnchor link={more} className="!min-h-[36px] !text-[14px] font-semibold text-cyan-300 md:!min-h-0 md:!text-[13.5px]" />
          </li>
        ) : null}
      </ul>
    </div>
  );
}

export function SiteFooter({
  language,
  onUseWebApp,
  onOpenAbout,
  onContact,
  onOpenTerms,
  onOpenPrivacy,
  onOpenKvkk,
  workspace = false,
}: SiteFooterProps) {
  const tr = language === "tr";
  const copy = landingTranslations[language];
  const yol = (p: string) => localizedPath(p, language);
  const { site } = useSettings();
  const socialLinks = site.socialLinks ?? [];

  const popular: FooterLink[] = POPULAR_IDS.map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is (typeof TOOLS)[number] => Boolean(t))
    .map((t) => ({
      label: tr ? t.tr.name : t.en.name,
      href: yol(`/tools/${t.id === "merge" ? "merge-pdf" : t.id}`),
    }));
  const allTools: FooterLink = {
    label: tr ? "Tüm Araçlar →" : "All Tools →",
    href: yol(onUseWebApp ? "/#tools" : "/"),
    action: onUseWebApp,
  };
  const contact: FooterLink = { label: tr ? "İletişim" : "Contact", href: yol("/contact"), action: onContact };
  const company: FooterLink[] = [
    { label: tr ? "Fiyatlandırma" : "Pricing", href: yol("/pricing") },
    { label: "Blog", href: yol("/blog") },
    { label: tr ? "Geliştirici API" : "Developer API", href: yol("/pdf-api") },
    { label: tr ? "Hakkımızda" : "About", href: yol("/about"), action: onOpenAbout },
    contact,
  ];
  const legal: FooterLink[] = [
    { label: copy.footer.termsLabel, href: yol("/terms"), action: onOpenTerms },
    { label: copy.footer.privacyLabel, href: yol("/privacy"), action: onOpenPrivacy },
    ...(tr || workspace
      ? [{ label: tr ? "KVKK Aydınlatma" : "KVKK Disclosure", href: yol("/kvkk"), action: onOpenKvkk }]
      : []),
    ...(tr
      ? [
          { label: "Ön Bilgilendirme", href: yol("/legal/on-bilgilendirme") },
          { label: "Mesafeli Satış", href: yol("/legal/mesafeli-satis") },
          { label: "İptal ve İade", href: yol("/legal/iptal-iade") },
          { label: "Çerez Politikası", href: yol("/legal/cerez-politikasi") },
        ]
      : []),
  ];

  const copyright = `© ${new Date().getFullYear()} NB Global Studio. ${tr ? "Tüm hakları saklıdır." : "All rights reserved."}`;
  const inlineLink = "!min-h-0 !px-0 underline-offset-4 transition-colors hover:text-white hover:underline";
  /* Satıcı bilgisi tek paragraf: ekran genişliğine göre kendiliğinden satırlanır. */
  const seller = (
    <>
      Burak KAYA · {tr ? "Hızırbey V.D." : "Hızırbey Tax Office"} 5300847203 · Toklu Mah. Gürpınar Sk. No: 2/26
      Ortahisar/Trabzon · <a href="tel:+905417849889" className={inlineLink}>0541 784 9889</a> ·{" "}
      <a href="mailto:info@pdfplatform.app" className={inlineLink}>info@pdfplatform.app</a>
    </>
  );

  if (workspace) {
    return (
      <footer className="relative w-full border-t border-white/[0.08] bg-white/[0.02] text-left">
        {/* lg:pr-14: sağ alttaki yüzen düğme metni kapatmasın. */}
        <div className="mx-auto w-full max-w-6xl px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 lg:pr-14">
          <ul className="flex flex-wrap items-center gap-x-4">
            {[...legal, contact].map((link) => (
              <li key={link.href}>
                <FooterAnchor link={link} className="!min-h-[28px] !text-[12px] text-slate-300 md:!min-h-[22px]" />
              </li>
            ))}
            <li className="ml-auto flex items-center">
              <PaytrBadge height={13} tr={tr} />
            </li>
          </ul>
          <p className="mt-1 !text-[11px] leading-relaxed text-slate-400">
            {copyright} {seller}
          </p>
        </div>
      </footer>
    );
  }

  const brand = (
    <>
      <img src="/emblem.png" alt="" aria-hidden="true" className="h-8 w-8 object-contain" />
      <span
        className="ml-2.5 text-base font-extrabold tracking-tight text-white"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        PDF PLATFORM
      </span>
    </>
  );

  return (
    <footer className="relative w-full border-t border-white/[0.08] text-left">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-5 pb-2 pt-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          {onUseWebApp ? (
            <button type="button" onClick={onUseWebApp} aria-label={copy.navbar.productLabel} className="inline-flex items-center !px-0">
              {brand}
            </button>
          ) : (
            <CrawlableLink href={yol("/")} className="inline-flex items-center !px-0">
              {brand}
            </CrawlableLink>
          )}
          {socialLinks.length > 0 ? (
            <nav aria-label={tr ? "Sosyal medya" : "Social media"} className="flex flex-wrap items-center gap-1.5">
              {socialLinks.map((url) => {
                const label = socialLabelFromUrl(url);
                return (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-11 w-10 items-center justify-center rounded-lg !px-0 text-slate-400 transition-colors hover:bg-cyan-400/10 hover:text-white md:h-8 md:w-8"
                  >
                    <SocialIcon platform={socialPlatformFromUrl(url)} className="h-4 w-4" />
                  </a>
                );
              })}
            </nav>
          ) : null}
        </div>

        <FooterRow title={tr ? "Araçlar" : "Tools"} links={popular} more={allTools} />
        <FooterRow title={tr ? "Şirket" : "Company"} links={company} />
        <FooterRow title={tr ? "Yasal" : "Legal"} links={legal} />
      </div>

      {/* Tek alt şerit: telif, satıcı bilgisi, ödeme logosu, tema. */}
      <div className="border-t border-white/[0.08] bg-white/[0.04]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-8 lg:pr-16 xl:pr-8">
          <p className="!text-[12px] leading-relaxed text-slate-400">
            <span className="block text-slate-300">{copyright}</span>
            {seller}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <PaytrBadge height={18} tr={tr} />
            <ThemeToggle tr={tr} className="justify-center !px-0 max-md:!h-11 max-md:!w-11" />
          </div>
        </div>
      </div>
    </footer>
  );
}
