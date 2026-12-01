import { buildSaasApiUrl } from "./saasHttp";
import { saasAuthorizedFetch } from "./subscription";
import { readAccessToken } from "../lib/accessTokenStore";

export type DemoPlanName = "FREE" | "STARTER" | "PLUS" | "PRO" | "BUSINESS";

export type DemoStatusName =
  | "AWAITING_LOGIN"
  | "SCHEDULED"
  | "ACTIVE"
  | "SUSPENDED"
  | "EXPIRED"
  | "ENDED"
  | "CONVERTED";

/** `GET /api/user/demo` — yalnız demo hesaplarında dolu gelir. */
export type DemoView = {
  status: DemoStatusName;
  /** İlk giriş onayı (şartlar, aydınlatma, çerez) henüz verilmedi. */
  consentRequired: boolean;
  /** Süre bitti, hesap ücretsize döndü ve bu bilgi henüz okunmadı. */
  noticePending: boolean;
  /** Süre bitince verilen ve şu an kullanılabilir olan hediye yapay zekâ hakkı; yoksa 0. */
  giftCredits: number;
  plan: DemoPlanName;
  startsAt: string | null;
  endsAt: string | null;
  message: string | null;
  mustChangePassword: boolean;
  tools: { open: string[]; lockedDisplay: "locked" | "hidden"; lockedMessage: string };
  ai: { enabled: boolean; tools: string[]; contractQuick: boolean; contractDeep: boolean };
  usage: {
    opsUsed: number;
    opsTotal: number | null;
    opsDaily: number | null;
    aiUsed: number;
    aiTotal: number;
    deepUsed: number;
    deepTotal: number;
  };
  payments: { open: boolean; plans: DemoPlanName[] };
  security: {
    maxSessions: number;
    canChangePassword: boolean;
    canDeleteAccount: boolean;
    canSignatureRequest: boolean;
    canApiKeys: boolean;
  };
  contactEmail: string;
};

export async function fetchDemoView(accessToken: string): Promise<DemoView | null> {
  const response = await saasAuthorizedFetch(readAccessToken() ?? accessToken, (token) =>
    fetch(buildSaasApiUrl("/api/user/demo"), {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    }),
  );
  if (!response.ok) throw new Error(`demo ${response.status}`);
  const body = (await response.json()) as { demo: DemoView | null };
  return body.demo ?? null;
}

async function postDemo(accessToken: string, path: string, body?: unknown): Promise<DemoView | null> {
  const response = await saasAuthorizedFetch(readAccessToken() ?? accessToken, (token) =>
    fetch(buildSaasApiUrl(`/api/user/demo/${path}`), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body ?? {}),
    }),
  );
  const data = (await response.json().catch(() => ({}))) as { demo?: DemoView | null; message?: string };
  if (!response.ok) throw new Error(data.message || `demo ${response.status}`);
  return data.demo ?? null;
}

export type DemoConsentInput = {
  termsAccepted: true;
  privacyNoticeRead: true;
  marketingConsent: boolean;
  cookies: { analytics: boolean; errorMonitoring: boolean; marketing: boolean };
  language: "tr" | "en";
};

export const submitDemoConsent = (accessToken: string, input: DemoConsentInput) => postDemo(accessToken, "consent", input);
export const markDemoNoticeSeen = (accessToken: string) => postDemo(accessToken, "notice-seen");
