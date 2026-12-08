import { degrees } from "pdf-lib";

/**
 * pdf-lib bir sayfayı başka sayfaya gömerken sayfanın dönüş bilgisini (/Rotate) TAŞIMAZ;
 * taranmış belgelerde sık görülen çevrilmiş sayfalar çıktıda yan ya da ters durur.
 * Bu yardımcılar sayfayı görüntüleyicide göründüğü yönde yerleştirir.
 */
export const donusAcisi = (aci: number) => (((Math.round(aci / 90) * 90) % 360) + 360) % 360;

/** Sayfanın EKRANDA görünen ölçüsü. */
export function gorunenBoyut(en: number, boy: number, aci: number): { en: number; boy: number } {
  return donusAcisi(aci) % 180 === 0 ? { en, boy } : { en: boy, boy: en };
}

/** Görünen ölçüsüyle `yer` kutusuna oturacak `drawPage` ayarları. */
export function donukCizim(yer: { x: number; y: number; width: number; height: number }, aci: number) {
  const r = donusAcisi(aci);
  const { x, y, width: w, height: h } = yer;
  if (r === 90) return { x, y: y + h, width: h, height: w, rotate: degrees(-90) };
  if (r === 180) return { x: x + w, y: y + h, width: w, height: h, rotate: degrees(180) };
  if (r === 270) return { x: x + w, y, width: h, height: w, rotate: degrees(90) };
  return { x, y, width: w, height: h };
}
