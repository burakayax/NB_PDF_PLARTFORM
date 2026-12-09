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

type Kutu = { x: number; y: number; width: number; height: number };

/**
 * Ekranda görünen sayfanın SOL-ALT köşesine göre verilen koordinatı sayfanın kendi
 * koordinatına çeviren dönüşüm matrisi [a b c d e f]. `alan` = sayfanın CropBox'ı.
 */
export function gorunenMatris(alan: Kutu, aci: number): [number, number, number, number, number, number] {
  const r = donusAcisi(aci);
  const { x, y, width: w, height: h } = alan;
  if (r === 90) return [0, 1, -1, 0, x + w, y];
  if (r === 180) return [-1, 0, 0, -1, x + w, y + h];
  if (r === 270) return [0, -1, 1, 0, x, y + h];
  return [1, 0, 0, 1, x, y];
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
