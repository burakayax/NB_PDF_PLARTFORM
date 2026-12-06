/**
 * SATIN ALMA VE İADE YETKİSİ — tek kaynak.
 *
 * Ekipte alım ve iade işlerini yalnız PAKET SAHİBİ ya da sahibin "yönetici" olarak belirlediği kişi yapar.
 * Yöneticinin yaptığı işlem sahibin hesabına yazılır (paket, koltuk, kredi ve fatura sahibindir);
 * işlemi yapan kişi ayrıca kaydedilir. Ekip üyesi olmayan herkes kendi adına işlem yapar.
 */
import { HttpError } from "./http-error.js";
import { prisma } from "./prisma.js";

export const TEAM_MEMBER_PURCHASE_MESSAGE =
  "Ekip üyeleri satın alma ve iade işlemi yapamaz. Bu işlemleri paket sahibi ya da yönetici olarak belirlediği kişi yapabilir.";

export type Purchaser = {
  /** İşlemi yapan (oturum açmış) kişi. */
  actorId: string;
  /** İşlemin yazılacağı hesap: ekipte paket sahibi. */
  payerId: string;
  /** Yönetici, paket sahibi adına işlem yapıyor. */
  onBehalf: boolean;
};

export async function resolvePurchaser(userId: string): Promise<Purchaser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isTeamMember: true, teamOwnerId: true, teamMemberRole: true },
  });
  if (!user?.isTeamMember || !user.teamOwnerId || user.teamOwnerId === userId) {
    return { actorId: userId, payerId: userId, onBehalf: false };
  }
  if (user.teamMemberRole !== "MANAGER") {
    throw new HttpError(403, TEAM_MEMBER_PURCHASE_MESSAGE);
  }
  return { actorId: userId, payerId: user.teamOwnerId, onBehalf: true };
}
