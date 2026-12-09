/** Yüklenen fotoğrafı belgeye uygun hâle getirir: en çok 1800 px'e küçültür (PDF şişmesin), şeffaflığı korur. */
export type LoadedImage = { src: string; w: number; h: number };

const MAX_SIDE = 1800;
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export async function fileToImage(file: File): Promise<LoadedImage> {
  if (!file.type.startsWith("image/")) throw new Error("Yalnızca resim dosyaları eklenebilir.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Resim 25 MB'tan büyük olamaz.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Bu resim açılamadı (HEIC gibi biçimleri önce JPG'ye çevirin)."));
      i.src = url;
    });
    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;
    const k = Math.min(1, MAX_SIDE / Math.max(nw, nh));
    const w = Math.max(1, Math.round(nw * k));
    const h = Math.max(1, Math.round(nh * k));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("Resim işlenemedi.");
    const keepPng = file.type === "image/png" || file.type === "image/svg+xml" || file.type === "image/webp" || file.type === "image/gif";
    if (!keepPng) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    return { src: keepPng ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.9), w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}
