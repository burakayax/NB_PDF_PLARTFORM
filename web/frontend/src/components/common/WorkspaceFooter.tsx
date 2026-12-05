import type { Language } from "../../i18n/landing";
import { SiteFooter } from "./SiteFooter";

type LegalKind = "terms" | "privacy" | "kvkk";

interface Props {
  language: Language;
  onOpenLegal: (kind: LegalKind) => void;
  onContact: () => void;
}

/**
 * Çalışma alanı (giriş yapmış kullanıcı) alt bilgisi: ortak SiteFooter. Yasal sayfalar ve iletişim
 * uygulama içinde açılır (çalışma alanından çıkarmaz). Kısa sayfalarda en alta oturur.
 */
export function WorkspaceFooter({ language, onOpenLegal, onContact }: Props) {
  return (
    <div className="mt-auto w-full shrink-0">
      <SiteFooter
        workspace
        language={language}
        onContact={onContact}
        onOpenTerms={() => onOpenLegal("terms")}
        onOpenPrivacy={() => onOpenLegal("privacy")}
        onOpenKvkk={() => onOpenLegal("kvkk")}
      />
    </div>
  );
}
