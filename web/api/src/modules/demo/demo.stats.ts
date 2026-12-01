import type { Prisma } from "@prisma/client";

/** Yönetim panelindeki kullanıcı/satış sayıları: demosu SÜREN hesaplar sayılmaz (ücretsize dönen sayılır). */
export const REAL_USERS: Prisma.UserWhereInput = {
  NOT: { demoAccount: { is: { convertedAt: null, releasedAt: null } } },
};
