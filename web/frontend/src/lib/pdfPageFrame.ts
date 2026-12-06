/**
 * Sayfanın OKUYUCUDA GÖRÜNEN çerçevesi — imza/işaretleme gibi "ekranda şuraya koydum" araçları için.
 *
 * Kullanıcı sayfayı ekranda gördüğü haliyle (döndürülmüş ve kırpılmış) işaretler; koordinatlar bu görünür
 * alana oranlı (0..1, sol-üst başlangıçlı) gelir. PDF'in içine yazarken ise sayfanın kendi koordinat sistemi
 * gerekir: sayfa döndürülmüşse (90/180/270) ya da CropBox MediaBox'tan farklıysa, düz `genişlik × oran`
 * hesabı işareti yanlış yere koyar. Bu yardımcı ikisini de hesaba katar (okuyucu CropBox'ı gösterir).
 */
import type { PDFPage } from "pdf-lib";

export type PageFrame = {
  /** Görünen genişlik/yükseklik (nokta) — döndürme uygulanmış. */
  visW: number;
  visH: number;
  /** Sayfa dönüşü (0/90/180/270). */
  rot: number;
  /** Görünen alanda sol-üstten (dx, dy) nokta → PDF sayfa koordinatı. */
  toPdf: (dx: number, dy: number) => { x: number; y: number };
};

export function pageFrame(page: PDFPage): PageFrame {
  const b = page.getCropBox();
  const rot = ((Math.round(page.getRotation().angle / 90) * 90) % 360 + 360) % 360;
  const swap = rot === 90 || rot === 270;
  const visW = swap ? b.height : b.width;
  const visH = swap ? b.width : b.height;
  const toPdf = (dx: number, dy: number) => {
    switch (rot) {
      case 90:
        return { x: b.x + dy, y: b.y + dx };
      case 180:
        return { x: b.x + b.width - dx, y: b.y + dy };
      case 270:
        return { x: b.x + b.width - dy, y: b.y + b.height - dx };
      default:
        return { x: b.x + dx, y: b.y + b.height - dy };
    }
  };
  return { visW, visH, rot, toPdf };
}

/**
 * Görünen alandaki bir dikdörtgenin (sol-üst dx,dy ve w×h, nokta) görünür yönde DİK durması için
 * pdf-lib `drawImage`/`drawText` argümanları: sol-alt köşe + dönüş açısı. `extraCwDeg` görsele ekranda
 * saat yönünde verilmiş ek eğimdir (merkez etrafında).
 */
export function uprightPlacement(
  f: PageFrame,
  dx: number,
  dy: number,
  w: number,
  h: number,
  extraCwDeg = 0,
): { x: number; y: number; angleDeg: number } {
  const c = f.toPdf(dx + w / 2, dy + h / 2);
  // Sayfa saat yönünde f.rot kadar gösterilir; içerik dik görünsün diye PDF uzayında saat tersi f.rot,
  // ekrandaki ek eğim kadar da saat yönü uygulanır.
  const angleDeg = f.rot - extraCwDeg;
  const t = (angleDeg * Math.PI) / 180;
  return {
    x: c.x + (-(w / 2) * Math.cos(t) + (h / 2) * Math.sin(t)),
    y: c.y + (-(w / 2) * Math.sin(t) - (h / 2) * Math.cos(t)),
    angleDeg,
  };
}
