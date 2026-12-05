import type { Language } from "../../i18n/landing";
import { SiteFooter } from "./SiteFooter";

type LegalKind = "terms" | "privacy" | "kvkk";

interface Props {
  language: Language;
  onOpenLegal: (kind: LegalKind) => void;
  onContact: () => void;
  /** Sayfa içeriğinin sütun sınıfları (menü kapalıyken genişler): alt bilgi onunla aynı hizada durur. */
  columnClass?: string;
}

/**
 * Çalışma alanı (giriş yapmış kullanıcı) alt bilgisi: ortak SiteFooter. Yasal sayfalar ve iletişim
 * uygulama içinde açılır (çalışma alanından çıkarmaz). Kısa sayfalarda en alta oturur.
 */
export function WorkspaceFooter({ language, onOpenLegal, onContact, columnClass }: Props) {
  return (
    <div className="mt-auto w-full shrink-0">
      <SiteFooter
        workspace
        columnClass={columnClass}
        language={language}
        onContact={onContact}
        onOpenTerms={() => onOpenLegal("terms")}
        onOpenPrivacy={() => onOpenLegal("privacy")}
        onOpenKvkk={() => onOpenLegal("kvkk")}
      />
    </div>
  );
}
