import { useCallback, useEffect, useRef, useState } from "react";
import { fetchDemoView, type DemoView } from "../api/demo";
import { AI_QUOTA_CHANGED_EVENT } from "../api/ai";

const REFRESH_MS = 60_000;

/**
 * Oturumdaki kullanıcının demo bilgisi (demo değilse null).
 * `refreshKey` (ör. paket adı) değişince hemen yeniden okunur: satın alma sonrası demo anında kalkar.
 * Geçici ağ hatasında son bilinen bilgi korunur.
 */
export function useDemoAccount(accessToken: string | null, userId: string | null, refreshKey: string) {
  const [demo, setDemo] = useState<DemoView | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const tokenRef = useRef(accessToken);
  // En güncel jeton (aşağıdaki okuma etkisinden ÖNCE güncellenir).
  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);
  const signedIn = Boolean(accessToken && userId);

  const reload = useCallback(async () => {
    const token = tokenRef.current;
    if (!token || !userId) return;
    try {
      const next = await fetchDemoView(token);
      setDemo(next);
      setLoadedFor(userId);
    } catch {
      /* son bilinen bilgi kalır; gerçek kapı sunucudadır */
    }
  }, [userId]);

  useEffect(() => {
    if (!signedIn) return;
    const first = window.setTimeout(() => void reload(), 0);
    const timer = window.setInterval(() => void reload(), REFRESH_MS);
    const onWake = () => void reload();
    window.addEventListener("focus", onWake);
    window.addEventListener(AI_QUOTA_CHANGED_EVENT, onWake);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      window.removeEventListener("focus", onWake);
      window.removeEventListener(AI_QUOTA_CHANGED_EVENT, onWake);
    };
  }, [signedIn, reload, refreshKey]);

  // Başka kullanıcının bilgisi bir an bile gösterilmez.
  return { demo: signedIn && loadedFor === userId ? demo : null, reload };
}
