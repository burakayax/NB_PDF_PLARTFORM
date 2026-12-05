import { useEffect, useRef, useSyncExternalStore } from "react";
import { trackPageView } from "../api/analytics";
import type { Language } from "../i18n/landing";
import { getSpaHrefServerSnapshot, getSpaHrefSnapshot, subscribeSpaHref } from "../lib/spaHrefSync";
import { toTrackedPath } from "../lib/trackedPath";

/**
 * Sunucuya yapı özeti + path ile sayfa görüntüsü gönderir.
 * Path, adres çubuğundaki GERÇEK yoldur (ekran türünden üretilmez).
 * GA4 (gtag): `useGAPageTracking` kullanın — React Router `useLocation` ve yerel SPA history ile her geçişte `page_view` tetiklenir.
 */

/** Ekran değişince adres bir an sonra eşitlenir; eski adresin kaydedilmemesi için kısa bekleme. */
export const PAGE_VIEW_SETTLE_MS = 200;

type AnalyticsTrackingOptions = {
  enabled: boolean;
  /** When false, suppresses tracking even if cookie consent is granted (from `site.settings`). */
  serverAnalyticsEnabled?: boolean;
  view: string;
  language: Language;
  accessToken?: string | null;
};

/** Yönetim ekranı adres değişmeden de açılabilir (?view=admin); sunucu süzgeci yola baktığı için sabitlenir. */
function currentPath(view: string): string {
  const path = toTrackedPath(window.location.pathname);
  if (view === "admin-panel" && !/^(\/en)?\/(admin|nbadmin)(\/|$)/.test(path)) return "/admin";
  if (view === "admin-login" && !/^(\/en)?\/(admin|nbadmin)(\/|$)/.test(path)) return "/nbadmin";
  return path;
}

export function useAnalyticsTracking({
  enabled,
  serverAnalyticsEnabled = true,
  view,
  language,
  accessToken,
}: AnalyticsTrackingOptions) {
  const lastTrackedRef = useRef("");
  const href = useSyncExternalStore(subscribeSpaHref, getSpaHrefSnapshot, getSpaHrefServerSnapshot);

  useEffect(() => {
    if (!enabled || !serverAnalyticsEnabled) {
      return;
    }

    const timer = window.setTimeout(() => {
      const path = currentPath(view);
      const signature = `${view}:${path}:${language}`;
      if (lastTrackedRef.current === signature) {
        return;
      }

      lastTrackedRef.current = signature;
      void trackPageView(
        {
          view,
          path,
          language,
          referrer: document.referrer || undefined,
        },
        accessToken ?? undefined,
      ).catch(() => {
        // Sayfa görüntüleme kaydı başarısız olsa bile akış kesilmez; analitik isteğe bağlıdır.
        // Ağ veya sunucu hatalarında kullanıcı etkileşimi bloke edilmemelidir.
        // Hata yukarı sızdırılırsa gereksiz uyarılar veya yeniden render tetiklenebilir.
      });
    }, PAGE_VIEW_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [accessToken, enabled, language, href, serverAnalyticsEnabled, view]);
}

export { useGAPageTracking } from "./useGAPageTracking";
