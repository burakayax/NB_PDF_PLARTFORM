/**
 * PayTR ile ödeme alınan kart markaları. Amblemler markaların kendi renkleriyle gösterilir
 * (public/payments/card-*). `ratio` = amblemin genişlik / yükseklik oranı; `scale` = beyaz kutu
 * içindeki görsel denge için kutu yüksekliğine göre amblem yüksekliği.
 */
export const CARD_BRANDS = [
  { name: "Visa", src: "/payments/card-visa.svg", ratio: 1000 / 324.68, scale: 0.42 },
  { name: "Mastercard", src: "/payments/card-mastercard.svg", ratio: 1000 / 618, scale: 0.76 },
  { name: "Troy", src: "/payments/card-troy.png", ratio: 209 / 96, scale: 0.55 },
  { name: "American Express", src: "/payments/card-amex.svg", ratio: 1000 / 997.52, scale: 0.9 },
] as const;
