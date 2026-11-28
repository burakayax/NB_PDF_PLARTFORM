/** Yazılı logoyu zemine göre seçer: koyu/renkli zeminde beyaz yazılı, açık zeminde koyu yazılı. Kutu ya da levha çizilmez. */
import { join } from "node:path";
import sharp from "sharp";

const cache = new Map();

/** `base`: logonun üstüne konacağı görsel (Buffer). Dönen: composite için logo PNG'si. */
export async function brandLogoFor(base, { publicDir, width, left, top }) {
  const height = Math.round((width * 320) / 935);
  // Zemin, yazının geleceği bölgede ölçülür (simgenin sağı).
  const textLeft = left + Math.round(width * 0.3);
  const region = await sharp(base)
    .extract({ left: textLeft, top, width: Math.round(width * 0.65), height })
    .removeAlpha()
    .png()
    .toBuffer();
  const [r, g, b] = (await sharp(region).stats()).channels.map((c) => c.mean);
  const file = 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 ? "logo-dark.png" : "logo.png";
  const key = `${publicDir}|${file}|${width}`;
  if (!cache.has(key)) cache.set(key, await sharp(join(publicDir, file)).resize({ width }).png().toBuffer());
  return cache.get(key);
}
