import { test, expect } from "@playwright/test";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { readFileSync } from "node:fs";

/**
 * TIFF'TEN PDF'E — gerçek tarayıcıda uçtan uca. 300 dpi'lik A4 tarama, "taramanın kendi boyutu"
 * seçeneğinde gerçek A4 (595x842 punto) çıkmalı; 87x124 cm'lik dev sayfa değil. Yarım inmiş dosya
 * siyah sayfa üretmemeli, anlaşılır hata vermeli.
 */

async function a4Tarama300dpi(): Promise<Buffer> {
  return sharp({ create: { width: 2480, height: 3508, channels: 3, background: { r: 250, g: 250, b: 250 } } })
    .withMetadata({ density: 300 })
    .tiff({ compression: "lzw" })
    .toBuffer();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "showSaveFilePicker");
  });
});

test("300 dpi A4 tarama, kendi boyutunda gerçek A4 sayfa olur", async ({ page }) => {
  await page.goto("/tools/tiff-to-pdf");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "tarama.tif",
    mimeType: "image/tiff",
    buffer: await a4Tarama300dpi(),
  });
  await page.getByRole("button", { name: /PDF'e çevir|Convert to PDF|Çevir/i }).first().click();
  const indir = page.getByRole("button", { name: /^İndir$|^Download$/ });
  await expect(indir).toBeVisible({ timeout: 60_000 });
  const bekle = page.waitForEvent("download");
  await indir.click();
  const dosya = await bekle;
  const pdf = await PDFDocument.load(readFileSync(await dosya.path()));
  expect(pdf.getPageCount()).toBe(1);
  const { width, height } = pdf.getPage(0).getSize();
  expect(Math.abs(width - 595)).toBeLessThan(3);
  expect(Math.abs(height - 842)).toBeLessThan(3);
});

test("yarım inmiş TIFF için anlaşılır hata verir", async ({ page }) => {
  await page.goto("/tools/tiff-to-pdf");
  const tam = await a4Tarama300dpi();
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "yarim.tif",
    mimeType: "image/tiff",
    buffer: tam.subarray(0, Math.floor(tam.length / 3)),
  });
  await page.getByRole("button", { name: /PDF'e çevir|Convert to PDF|Çevir/i }).first().click();
  await expect(page.getByText(/Dosya çevrilemedi|Could not convert/i)).toBeVisible({ timeout: 30_000 });
});
