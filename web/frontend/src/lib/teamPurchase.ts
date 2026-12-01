/**
 * Ekipte satın alma yetkisi (ekran tarafı; asıl kural sunucuda: api/src/lib/purchaser.ts).
 *
 * Yalnız paket sahibi ya da sahibin "yönetici" olarak belirlediği kişi alım ve iade yapabilir.
 */
export type TeamPurchaseRole = "self" | "manager" | "employee";

type TeamUser = { isTeamMember?: boolean; teamMemberRole?: "MEMBER" | "MANAGER" | null } | null | undefined;

export function teamPurchaseRole(user: TeamUser): TeamPurchaseRole {
  if (!user?.isTeamMember) return "self";
  return user.teamMemberRole === "MANAGER" ? "manager" : "employee";
}

/** Oturumdaki kullanıcının rolü — kullanıcıyı almayan pencereler (kredi satın alma) buradan okur. */
let current: TeamPurchaseRole = "self";

export function rememberTeamPurchaseRole(user: TeamUser): void {
  current = teamPurchaseRole(user);
}

export function currentTeamPurchaseRole(): TeamPurchaseRole {
  return current;
}
