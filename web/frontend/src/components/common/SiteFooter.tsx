import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Lock, ShieldCheck, Zap } from "lucide-react";
import { landingTranslations, type Language } from "../../i18n/landing";
import { useSettings } from "../../hooks/useSettings";
import { TOOLS } from "../../lib/toolCatalog";
import { localizedPath } from "../../seo/enSlugs.mjs";
import { CrawlableLink } from "../seo/CrawlableLink";
import { ThemeToggle } from "./ThemeToggle";
import { PaytrBadge } from "./PaytrBadge";
import { SocialIcon, socialLabelFromUrl, socialPlatformFromUrl } from "./socialIcons";

/**
 * Sitenin TEK alt bilgisi: ana sayfa, araç sayfaları, blog ve çalışma alanı aynı tasarımı kullanır.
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
  /** Giriş yapmış kullanıcının çalışma alanı: güven rozetleri görünür, KVKK İngilizcede de listelenir. */
  workspace?: boolean;
};

const POPULAR_IDS = [
  "merge", "split", "compress", "pdf-to-word", "word-to-pdf", "pdf-to-image",
  "image-to-pdf", "pdf-duzenle", "pdf-imzala", "taranmis-pdf-ocr", "pdf-ozetle", "unlock-pdf",
];

type FooterLink = { label: string; href: string; action?: () => void };

const linkClass =
  "!min-h-[40px] w-full !px-0 text-[14px] leading-snug text-slate-300 underline-offset-4 transition-colors hover:text-white hover:underline md:!min-h-0 md:w-auto md:text-[13px] md:text-slate-400";

function FooterLinkItem({ link }: { link: FooterLink }) {
  const { action } = link;
  return (
    <li>
      <a
        href={link.href}
        className={`inline-flex items-center ${linkClass}`}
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
    </li>
  );
}

/** Masaüstünde başlık + açık liste; telefonda akordeon (bağlantılar kapalıyken de sayfada durur). */
function FooterGroup({ title, links, listClass = "" }: { title: string; links: FooterLink[]; listClass?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const heading = "!text-[12px] font-bold uppercase tracking-[0.14em] text-slate-300";
  return (
    <div className="border-b border-white/[0.08] md:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`flex !min-h-[48px] w-full items-center justify-between !px-0 text-left md:hidden ${heading}`}
      >
        {title}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <p className={`mb-3 hidden md:block ${heading}`}>{title}</p>
      <ul id={id} className={`${open ? "grid" : "hidden"} content-start gap-x-6 pb-3 md:grid md:gap-y-2.5 md:pb-0 ${listClass}`}>
        {links.map((link) => (
          <FooterLinkItem key={link.href} link={link} />
        ))}
      </ul>
    </div>
  );
}

function Badge({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 text-[12px] text-slate-400">
      <span aria-hidden="true" className="text-cyan-300">{icon}</span>
      {children}
    </li>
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

  const product: FooterLink[] = [
    { label: tr ? "Tüm Araçlar" : "All Tools", href: yol(onUseWebApp ? "/#tools" : "/"), action: onUseWebApp },
    { label: tr ? "Fiyatlandırma" : "Pricing", href: yol("/pricing") },
    { label: "Blog", href: yol("/blog") },
    { label: tr ? "Geliştirici API" : "Developer API", href: yol("/pdf-api") },
  ];
  const popular: FooterLink[] = POPULAR_IDS.map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is (typeof TOOLS)[number] => Boolean(t))
    .map((t) => ({
      label: tr ? t.tr.name : t.en.name,
      href: yol(`/tools/${t.id === "merge" ? "merge-pdf" : t.id === "split" ? "split-pdf" : t.id}`),
    }));
  const company: FooterLink[] = [
    { label: tr ? "Hakkımızda" : "About", href: yol("/about"), action: onOpenAbout },
    { label: tr ? "İletişim" : "Contact", href: yol("/contact"), action: onContact },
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

  const brand = (
    <>
      <img src="/emblem.png" alt="" aria-hidden="true" className="h-10 w-10 object-contain" />
      <span className="ml-3 text-left">
        <span
          className="block text-lg font-extrabold leading-tight tracking-tight text-white"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          PDF PLATFORM
        </span>
        <span className="block text-[12px] text-slate-400">by NB Global Studio</span>
      </span>
    </>
  );
  const contactLink = "!px-0 text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline";

  return (
    <footer className="relative w-full border-t border-white/[0.08] bg-white/[0.02] text-left">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-10 sm:px-8 md:pt-12">
        <div className="grid gap-8 lg:grid-cols-[19rem_1fr] lg:gap-10">
          {/* Marka */}
          <div>
            {onUseWebApp ? (
              <button type="button" onClick={onUseWebApp} aria-label={copy.navbar.productLabel} className="inline-flex items-center !px-0">
                {brand}
              </button>
            ) : (
              <CrawlableLink href={yol("/")} className="inline-flex items-center !px-0">
                {brand}
              </CrawlableLink>
            )}
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-slate-400">
              {tr
                ? "Belgelerinizi birleştirin, dönüştürün, sıkıştırın ve düzenleyin. Tek yerden, hızlı ve güvenle."
                : "Merge, convert, compress and edit your documents. In one place, fast and secure."}
            </p>
            {socialLinks.length > 0 ? (
              <nav aria-label={tr ? "Sosyal medya" : "Social media"} className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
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
                      className="flex h-11 w-10 items-center justify-center rounded-lg border border-white/10 !px-0 text-slate-400 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white md:h-9 md:w-9"
                    >
                      <SocialIcon platform={socialPlatformFromUrl(url)} className="h-4 w-4" />
                    </a>
                  );
                })}
              </nav>
            ) : null}
          </div>

          {/* Bağlantı sütunları */}
          <div className="border-t border-white/[0.08] md:grid md:grid-cols-[1fr_2.2fr_1fr] md:gap-x-8 md:border-t-0 lg:border-t-0">
            <div className="md:space-y-8">
              <FooterGroup title={tr ? "Ürün" : "Product"} links={product} />
              <FooterGroup title={tr ? "Şirket" : "Company"} links={company} />
            </div>
            <FooterGroup title={tr ? "Popüler Araçlar" : "Popular Tools"} links={popular} listClass="grid-cols-2" />
            <FooterGroup title={tr ? "Yasal" : "Legal"} links={legal} />
          </div>
        </div>

        {/* Satıcı bilgisi + ödeme */}
        <div className="mt-2 flex flex-col gap-5 border-white/[0.08] pt-6 md:mt-10 md:border-t md:flex-row md:items-center md:justify-between">
          <address className="space-y-1 text-[12px] not-italic leading-relaxed text-slate-400">
            <p>
              <span className="font-semibold text-slate-300">Burak KAYA</span> · {tr ? "Hızırbey V.D." : "Hızırbey Tax Office"} 5300847203
            </p>
            <p>Toklu Mah. Gürpınar Sk. No: 2/26 Ortahisar/Trabzon</p>
            <p>
              <a href="tel:+905417849889" className={contactLink}>0541 784 9889</a>
              {" · "}
              <a href="mailto:info@pdfplatform.app" className={contactLink}>info@pdfplatform.app</a>
            </p>
          </address>
          <div className="flex flex-col gap-3 md:items-end">
            <PaytrBadge height={18} tr={tr} />
            {workspace ? (
              <ul className="flex flex-wrap gap-x-4 gap-y-1.5 md:justify-end">
                <Badge icon={<Lock className="h-3.5 w-3.5" />}>{tr ? "Şifreli bağlantı" : "Encrypted connection"}</Badge>
                <Badge icon={<ShieldCheck className="h-3.5 w-3.5" />}>{tr ? "Güvenli oturum" : "Secure session"}</Badge>
                <Badge icon={<Zap className="h-3.5 w-3.5" />}>{tr ? "Hızlı işleme" : "Fast processing"}</Badge>
              </ul>
            ) : null}
          </div>
        </div>

        {/* Alt satır. lg:pr-14: sağ alttaki yüzen düğme metni kapatmasın. */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 text-[12px] text-slate-400 lg:pr-14 xl:pr-0">
          <p>
            © {new Date().getFullYear()} NB Global Studio. {tr ? "Tüm hakları saklıdır." : "All rights reserved."}
          </p>
          <div className="flex items-center gap-3">
            <p>{tr ? "Verimlilik için ❤️ ile yapıldı" : "Made with ❤️ for productivity"}</p>
            <ThemeToggle tr={tr} className="justify-center !px-0 max-md:!h-11 max-md:!w-11" />
          </div>
        </div>
      </div>
    </footer>
  );
}
