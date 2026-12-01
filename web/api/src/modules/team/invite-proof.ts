import { normalizeEmailForStorage } from "../../lib/email-identity-normalize.js";
import { prisma } from "../../lib/prisma.js";
import { isAdminEmail } from "../../lib/role-policy.js";

function sameMailbox(a: string, b: string): boolean {
  try {
    return normalizeEmailForStorage(a) === normalizeEmailForStorage(b);
  } catch {
    return false;
  }
}

/** Davet edilen adres ile hesabın adresi aynı posta kutusu mu? */
export function inviteMatchesEmail(inviteEmail: string, email: string): boolean {
  return sameMailbox(inviteEmail, email);
}

/**
 * Kayıtta e-posta doğrulamasını atlamanın TEK gerekçesi: bu adrese gönderilmiş, bekleyen bir ekip
 * daveti kodu (kod yalnız o kutuya gider, hiçbir yanıtta dönmez). Yönetici adresinde asla atlanmaz.
 */
export async function inviteProvesEmail(inviteToken: unknown, email: string): Promise<boolean> {
  if (typeof inviteToken !== "string" || inviteToken.length < 16 || inviteToken.length > 200) return false;
  if (isAdminEmail(email)) return false;
  const invite = await prisma.teamMember.findUnique({
    where: { inviteToken },
    select: { inviteEmail: true, inviteStatus: true },
  });
  return !!invite && invite.inviteStatus === "PENDING" && sameMailbox(invite.inviteEmail, email);
}

/** Davet kodu istemciye ASLA dönmez (davet eden de görmemeli). */
export function withoutInviteToken<T extends { inviteToken?: string | null }>(member: T): Omit<T, "inviteToken"> {
  const { inviteToken: _gizli, ...rest } = member;
  return rest;
}
