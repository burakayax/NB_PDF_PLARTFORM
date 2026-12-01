import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/prisma.js", () => ({ prisma: {} }));

const { seatProration, monthSeatQuote } = await import("../lib/seat-pricing.js");

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 1);
const ends = (days: number) => new Date(now + days * DAY);

describe("dönem içi ek koltuk fiyatı", () => {
  it("kalan gün kadar ücretlenir", () => {
    expect(seatProration(ends(30), false, now)?.factor).toBeCloseTo(1);
    expect(seatProration(ends(15), false, now)?.factor).toBeCloseTo(0.5);
  });

  it("yıllık dönemde koltuk tek aylık parayla yıl boyu ALINAMAZ", () => {
    const q = seatProration(ends(365), true, now)!;
    // Tam yıl = yenilemedeki koltuk fiyatı (12 ay, %17 indirimli).
    expect(q.factor).toBeCloseTo(12 * 0.83);
  });

  it("yıllık pakette 1 aylık koltuk: tek aylık fiyat, 30 gün", () => {
    const month = monthSeatQuote(seatProration(ends(300), true, now), now)!;
    expect(month).toMatchObject({ billedDays: 30, factor: 1, yearly: false });
    expect(month.periodEndsAt).toBe(ends(30).toISOString());
  });

  it("pakette 30 gün ya da daha az kaldıysa 1 aylık seçeneği yoktur", () => {
    expect(monthSeatQuote(seatProration(ends(30), false, now), now)).toBeNull();
    expect(monthSeatQuote(null, now)).toBeNull();
  });

  it("son günlerde en az 7 gün ücretlenir", () => {
    expect(seatProration(ends(1), false, now)?.billedDays).toBe(7);
  });

  it("bitmiş ya da süresiz (panel) dönemde satılmaz", () => {
    expect(seatProration(ends(-1), false, now)).toBeNull();
    expect(seatProration(ends(36_500), false, now)).toBeNull();
  });
});
