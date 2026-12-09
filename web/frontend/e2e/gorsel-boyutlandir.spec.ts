import { test, expect } from "@playwright/test";
import sharp from "sharp";

/**
 * GÖRSEL BOYUTLANDIR — gerçek tarayıcıda uçtan uca: yüklenen görsel istenen ölçüde çıkmalı,
 * sığdırma modunda boşluk rengi, doldurma modunda tam ölçü korunmalı; bozuk (yarım inmiş) dosya
 * sessizce gri görsel üretmemeli, anlaşılır uyarı vermeli. Ölçekleme canvas/pica ile yapıldığından
 * yalnızca gerçek tarayıcıda doğrulanabilir.
 */

async function foto(w: number, h: number): Promise<Buffer> {
  const px = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      px[i] = Math.round((x / w) * 255);
      px[i + 1] = Math.round((y / h) * 255);
      px[i + 2] = 120;
    }
  }
  return sharp(px, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 92 }).toBuffer();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "showSaveFilePicker");
  });
});

test("ölçüyü tam tutturur: Biyometrik 50x60 mm, doldur modu", async ({ page }) => {
  await page.goto("/tools/gorsel-boyutlandir");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "portre.jpg",
    mimeType: "image/jpeg",
    buffer: await foto(1600, 1200),
  });
  // Varsayılan "oranı koru" açıktır; ölçüyü iki kenardan da elle vereceğiz.
  await page.getByText(/^(Orantılı|Proportional)$/).click();
  await expect(page.getByRole("checkbox", { name: /Orantılı|Proportional/ })).not.toBeChecked();
  await page.getByLabel(/Genişlik \(piksel\)|Width \(pixels\)/).fill("591");
  await page.getByLabel(/Yükseklik \(piksel\)|Height \(pixels\)/).fill("709");
  await page.getByRole("button", { name: /^Boyutlandır$|^Resize$/ }).click();

  const indir = page.getByRole("button", { name: /^İndir$|^Download$/ });
  await expect(indir).toBeVisible({ timeout: 30_000 });
  const bekle = page.waitForEvent("download");
  await indir.click();
  const dosya = await bekle;
  const yol = await dosya.path();
  const meta = await sharp(yol).metadata();
  expect(meta.width).toBe(591);
  expect(meta.height).toBe(709);
});

test("Orantılı sonradan açılınca diğer kenar hemen güncellenir", async ({ page }) => {
  await page.goto("/tools/gorsel-boyutlandir");
  await page.locator('input[type="file"]').first().setInputFiles({ name: "a.jpg", mimeType: "image/jpeg", buffer: await foto(1600, 1200) });
  const en = page.getByLabel(/Genişlik \(piksel\)|Width \(pixels\)/);
  const boy = page.getByLabel(/Yükseklik \(piksel\)|Height \(pixels\)/);
  const orantili = page.getByText(/^(Orantılı|Proportional)$/);
  await orantili.click(); // kapat
  await en.fill("800");
  await expect(boy).toHaveValue("1200");
  await orantili.click(); // aç
  await expect(boy).toHaveValue("600");
  await orantili.click();
  await boy.fill("300");
  await orantili.click();
  await expect(en).toHaveValue("400");
});

test("yarım inmiş JPEG için anlaşılır uyarı verir, çıktı üretmez", async ({ page }) => {
  await page.goto("/tools/gorsel-boyutlandir");
  const tam = await foto(1600, 1200);
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "yarim.jpg",
    mimeType: "image/jpeg",
    buffer: tam.subarray(0, Math.floor(tam.length / 3)),
  });
  await page.getByRole("button", { name: /^Boyutlandır$|^Resize$/ }).click();
  await expect(page.getByText(/bozuk ya da yarım|damaged or incomplete/i)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: /^İndir$|^Download$/ })).toHaveCount(0);
});
