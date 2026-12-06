import { test, expect } from "@playwright/test";
import sharp from "sharp";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";

/**
 * PDF'TEN KESİT AL — gerçek tarayıcıda uçtan uca. Seçilen alan, belgenin gerçek çözünürlüğünde (varsayılan 2x ≈ 216 dpi)
 * görsele çevrilmeli; PNG'de sayfa zemini şeffaf kalmamalı (koyu görüntüleyicide siyah yazı kaybolmasın);
 * döndürülmüş sayfada da seçilen (ekranda görünen) alan alınmalı.
 */

async function ornekPdf(rotation = 0): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 500]);
  const f = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText("Kesit denemesi", { x: 40, y: 440, size: 28, font: f, color: rgb(0, 0, 0) });
  page.drawRectangle({ x: 40, y: 200, width: 320, height: 150, color: rgb(0.1, 0.3, 0.9) });
  if (rotation) page.setRotation(degrees(rotation));
  return Buffer.from(await doc.save());
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "showSaveFilePicker");
  });
});

for (const rot of [0, 90]) {
  test(`kesit PNG olarak iner: dolu zemin, doğru ölçü (sayfa dönüşü ${rot})`, async ({ page }) => {
    await page.goto("/tools/pdf-kesit-al");
    await page.locator('input[type="file"]').first().setInputFiles({
      name: "ornek.pdf",
      mimeType: "application/pdf",
      buffer: await ornekPdf(rot),
    });
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /Kesiti Ekle|Add snip/ }).click();
    const tek = page.getByRole("button", { name: /Bu kesiti görsel olarak indir|Save this snip as an image/ }).first();
    await expect(tek).toBeVisible({ timeout: 30_000 });
    const bekle = page.waitForEvent("download");
    await tek.click();
    const dosya = await bekle;
    const yol = await dosya.path();
    const meta = await sharp(yol).metadata();
    expect(meta.format).toBe("png");
    expect(meta.width).toBeGreaterThan(100);
    expect(meta.height).toBeGreaterThan(100);
    // Zemin şeffaf olmamalı: tüm piksellerin alfası 255.
    const { channels } = await sharp(yol).stats();
    const alfa = channels[3];
    if (alfa) expect(alfa.min).toBe(255);
  });
}
