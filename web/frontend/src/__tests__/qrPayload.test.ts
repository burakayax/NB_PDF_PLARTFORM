import { describe, expect, it } from "vitest";
import { qrInputProblem, qrPayload } from "../lib/qrPayload";

describe("karekod içeriği", () => {
  it("Wi‑Fi adı ve şifresindeki ayraçlar, ters bölü dahil, kaçırılır", () => {
    const payload = qrPayload("wifi", "Ev;Ağı", String.raw`a\b:c"d,e`, "WPA");
    expect(payload).toBe(String.raw`WIFI:T:WPA;S:Ev\;Ağı;P:a\\b\:c\"d\,e;;`);
  });

  it("başında 0 yazılan numara WhatsApp için ülke koduna çevrilir", () => {
    expect(qrPayload("wa", "0555 111 22 33", "", "WPA")).toBe("https://wa.me/905551112233");
    expect(qrPayload("wa", "+90 555 111 22 33", "", "WPA")).toBe("https://wa.me/905551112233");
  });

  it("türe uymayan girdi reddedilir", () => {
    expect(qrInputProblem("tel", "https://ornek.com", true)).toBeTruthy();
    expect(qrInputProblem("wa", "abc", true)).toBeTruthy();
    expect(qrInputProblem("mail", "ornek.com", true)).toBeTruthy();
    expect(qrInputProblem("tel", "+90 (212) 111-22-33", true)).toBeNull();
    expect(qrInputProblem("mail", "ad@ornek.com", true)).toBeNull();
  });
});
