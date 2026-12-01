import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.hoisted(() => vi.fn());
vi.mock("../lib/prisma.js", () => ({ prisma: { teamMember: { findUnique } } }));

const { inviteProvesEmail, inviteMatchesEmail, withoutInviteToken } = await import("../modules/team/invite-proof.js");
const { ADMIN_EMAIL } = await import("../lib/role-policy.js");

const token = "a".repeat(64);

describe("kayıtta e-posta doğrulaması yalnız davet kanıtıyla atlanır", () => {
  beforeEach(() => {
    findUnique.mockReset();
    findUnique.mockResolvedValue({ inviteEmail: "davetli@example.test", inviteStatus: "PENDING" });
  });

  it("davet kodu yoksa atlanmaz", async () => {
    expect(await inviteProvesEmail(undefined, "davetli@example.test")).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("kod başka adrese aitse atlanmaz", async () => {
    expect(await inviteProvesEmail(token, "baskasi@example.test")).toBe(false);
  });

  it("kullanılmış ya da olmayan davetle atlanmaz", async () => {
    findUnique.mockResolvedValue({ inviteEmail: "davetli@example.test", inviteStatus: "REVOKED" });
    expect(await inviteProvesEmail(token, "davetli@example.test")).toBe(false);
    findUnique.mockResolvedValue(null);
    expect(await inviteProvesEmail(token, "davetli@example.test")).toBe(false);
  });

  it("doğru adrese ait bekleyen davetle atlanır", async () => {
    expect(await inviteProvesEmail(token, "davetli@example.test")).toBe(true);
  });

  it("yönetici adresinde asla atlanmaz", async () => {
    findUnique.mockResolvedValue({ inviteEmail: ADMIN_EMAIL, inviteStatus: "PENDING" });
    expect(await inviteProvesEmail(token, ADMIN_EMAIL)).toBe(false);
  });

  it("adres karşılaştırması büyük harf ve Gmail noktasını aynı sayar; kod yanıttan silinir", () => {
    expect(inviteMatchesEmail("Ad.Soyad@Gmail.com", "adsoyad@gmail.com")).toBe(true);
    expect(inviteMatchesEmail("a@example.test", "b@example.test")).toBe(false);
    expect(withoutInviteToken({ id: "1", inviteToken: "gizli" })).toEqual({ id: "1" });
  });
});
