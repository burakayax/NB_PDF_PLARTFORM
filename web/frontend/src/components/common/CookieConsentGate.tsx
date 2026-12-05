import { useEffect, useState } from "react";
import { useCookieConsent } from "../../hooks/useCookieConsent";
import { getExplicitLanguage, withLangPrefix } from "../../hooks/usePreferredLanguage";
import { CookieNotice } from "./CookieNotice";

function readLanguage(): "tr" | "en" {
  const lang = document.documentElement.lang;
  if (lang === "en" || lang === "tr") return lang;
  return getExplicitLanguage() ?? "tr";
}

/**
 * Çerez kutusunun TEK çizildiği yer (main.tsx). Ekran ne olursa olsun (blog, araç sayfası,
 * misafir ekranı…) onay vermemiş ziyaretçiye görünür. Ekranların içine ayrıca CookieNotice koymayın.
 */
export function CookieConsentGate() {
  const { decided, isReady, acceptAll, acceptNecessaryOnly, savePreferences } = useCookieConsent();
  const [language, setLanguage] = useState<"tr" | "en">(readLanguage);

  useEffect(() => {
    const sync = () => setLanguage(readLanguage());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
  }, []);

  return (
    <CookieNotice
      language={language}
      visible={isReady && !decided}
      onAcceptAll={acceptAll}
      onAcceptNecessaryOnly={acceptNecessaryOnly}
      onSavePreferences={savePreferences}
      // Yeni sekme: ziyaretçinin araca yüklediği dosya / yarım işi kaybolmasın.
      onOpenPrivacy={() => window.open(withLangPrefix("/privacy", language), "_blank", "noopener")}
    />
  );
}
