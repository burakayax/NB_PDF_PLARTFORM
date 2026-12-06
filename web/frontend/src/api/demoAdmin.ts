import { adminRequest } from "./admin";
import { getSaasApiBase } from "./saasBase";
import { saasAuthorizedFetch } from "./subscription";
import { readAccessToken } from "../lib/accessTokenStore";
import type { DemoPlanName, DemoStatusName } from "./demo";

export type DemoStartMode = "NOW" | "FIRST_LOGIN" | "SCHEDULED";
export type DemoListStatus = DemoStatusName | "DELETED";

export type DemoConfig = {
  tools: {
    open: string[];
    lockedDisplay: "locked" | "hidden";
    lockedMessage: string;
    perToolLimits: Record<string, number>;
  };
  ops: { daily: number | null; total: number | null };
  fileSizeLimitMB: number;
  batchLimit: number;
  ai: {
    enabled: boolean;
    tools: string[];
    totalCredits: number;
    perToolLimits: Record<string, number>;
    contractQuick: boolean;
    contractDeep: boolean;
    deepCredits: number;
  };
  payments: { enabled: boolean; plans: DemoPlanName[] };
  reminder: { enabled: boolean; hoursBefore: number };
  security: {
    maxSessions: number;
    canChangePassword: boolean;
    canDeleteAccount: boolean;
    canSignatureRequest: boolean;
    canApiKeys: boolean;
  };
};

export type DemoMeta = {
  plans: DemoPlanName[];
  serverTools: string[];
  closedForEveryone: string[];
  aiTools: Array<{ id: string; label: string; closedSitewide: boolean }>;
  aiDisabledSitewide: boolean;
  aiConfigured: boolean;
  defaults: Record<DemoPlanName, DemoConfig>;
  paymentsEnabledSitewide: boolean;
  /** Listede tutulacak en çok biten kayıt sayısı; yenisi bitince en eskisi listeden kalkar. */
  finishedKeep: number;
};

export type DemoRow = {
  id: string;
  userId: string | null;
  email: string;
  name: string | null;
  company: string | null;
  plan: DemoPlanName;
  status: DemoListStatus;
  endingSoon: boolean;
  startMode: DemoStartMode;
  startsAt: string | null;
  endsAt: string | null;
  durationHours: number | null;
  firstLoginDeadline: string | null;
  lastLoginAt: string | null;
  convertedAt: string | null;
  convertedPlan: DemoPlanName | null;
  emailStatus: "NOT_SENT" | "SENT" | "FAILED";
  emailSentAt: string | null;
  emailError: string | null;
  releasedAt: string | null;
  consentAcceptedAt: string | null;
  reminderSentAt: string | null;
  trialGrantedAt: string | null;
  marketing: { permission: "granted" | "revoked" | "none"; iys: "pending" | "uploaded" | null };
  createdAt: string;
  usage: { ops: number; opsTotal: number | null; ai: number; aiTotal: number; blocked: number };
};

type Count = { tool: string; count: number };

export type DemoDetail = DemoRow & {
  cookieChoice: string | null;
  firstName: string;
  lastName: string;
  note: string | null;
  config: DemoConfig;
  mustChangePassword: boolean;
  firstLoginAt: string | null;
  suspendedAt: string | null;
  endedAt: string | null;
  createdByEmail: string;
  deepUsed: number;
  toolUsage: Count[];
  aiToolUsage: Count[];
  blockedAttempts: Count[];
  operations: Array<{ toolType: string; createdAt: string }>;
  aiRequests: Array<{ op: string; units: number; status: string; createdAt: string }>;
  openSessions: number;
  payments: Array<{ plan: string; priceTry: string | number; status: string; completedAt: string | null }>;
};

export type DemoScheduleInput = {
  startMode: DemoStartMode;
  startsAt?: string | null;
  endsAt?: string | null;
  durationHours?: number | null;
  firstLoginDeadline?: string | null;
};

export type DemoDraftInput = DemoScheduleInput & {
  email: string;
  firstName: string;
  lastName: string;
  plan: DemoPlanName;
  forcePasswordChange: boolean;
  password?: string | null;
  /** E-posta ve kullanıcı dili. */
  emailLanguage?: "tr" | "en";
  config: DemoConfig;
};

export type DemoCreateInput = DemoDraftInput & { company: string; note: string; sendEmail: boolean };

export type DemoCredentials = {
  id: string;
  email: string;
  password: string;
  inviteText: string;
  email_status: "NOT_SENT" | "SENT" | "FAILED";
  email_error: string | null;
};

export type DemoAction =
  | { action: "extend"; hours: number }
  | { action: "set-end"; endsAt: string }
  | { action: "suspend" }
  | { action: "resume" }
  | { action: "end" };

async function read<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `İstek başarısız (${response.status}).`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      /* gövde JSON değil */
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

export const demoAdminApi = {
  list: async (token: string, hidden = false) =>
    (await read<{ items: DemoRow[] }>(await adminRequest(token, hidden ? "/demo?hidden=1" : "/demo"))).items,
  meta: async (token: string) => read<DemoMeta>(await adminRequest(token, "/demo/meta")),
  detail: async (token: string, id: string) => read<DemoDetail>(await adminRequest(token, `/demo/${id}`)),
  create: async (token: string, input: DemoCreateInput) =>
    read<DemoCredentials>(await adminRequest(token, "/demo", json("POST", input))),
  update: async (token: string, id: string, input: Partial<Pick<DemoDetail, "firstName" | "lastName" | "plan" | "config">> & { company?: string; note?: string }) =>
    read<DemoDetail>(await adminRequest(token, `/demo/${id}`, json("PATCH", input))),
  action: async (token: string, id: string, input: DemoAction) =>
    read<DemoDetail>(await adminRequest(token, `/demo/${id}/action`, json("POST", input))),
  resetPassword: async (token: string, id: string, input: { password: string | null; forcePasswordChange: boolean; sendEmail: boolean }) =>
    read<DemoCredentials>(await adminRequest(token, `/demo/${id}/password`, json("POST", input))),
  convert: async (token: string, id: string, plan: DemoPlanName) =>
    read<DemoDetail>(await adminRequest(token, `/demo/${id}/convert`, json("POST", { plan }))),
  /** Biten ya da silinen kaydı yönetici listesinden kaldırır (satır ve demo geçmişi silinmez). */
  hideRecord: async (token: string, id: string) => read<{ ok: true }>(await adminRequest(token, `/demo/${id}/hide-record`, json("POST"))),
  /** Listeden kaldırılmış kaydı yeniden listeye alır. */
  restoreRecord: async (token: string, id: string) => read<{ ok: true }>(await adminRequest(token, `/demo/${id}/restore-record`, json("POST"))),
  /** Tek demo kaydının dökümünü (JSON) tarayıcıya indirtir. */
  downloadRecord: async (token: string, id: string) => {
    const response = await adminRequest(token, `/demo/${id}/export`);
    if (!response.ok) await read<unknown>(response);
    const blob = new Blob([await response.text()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `demo-kaydi-${id.slice(0, 8)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  setFinishedKeep: async (token: string, finishedKeep: number) =>
    read<{ finishedKeep: number }>(await adminRequest(token, "/demo/settings", json("PUT", { finishedKeep }))),
  remove: async (token: string, id: string) => read<{ ok: true }>(await adminRequest(token, `/demo/${id}`, json("DELETE"))),
  /** Önizleme bir kayıt işlemi değildir: panel "Kaydedildi" bildirimi göstermesin diye doğrudan istenir. */
  previewEmail: async (token: string, input: DemoDraftInput) =>
    read<{ subject: string; html: string; text: string }>(
      await saasAuthorizedFetch(readAccessToken() ?? token, (t) =>
        fetch(`${getSaasApiBase()}/api/admin/demo/preview-email`, {
          method: "POST",
          headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(input),
        }),
      ),
    ),
};
