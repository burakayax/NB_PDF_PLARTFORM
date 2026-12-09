/*
 * Ortak sahne altyapısı: marka, başlık akışı, güvenlik etiketleri, araç kartı ve kapanış vitrini.
 * Hikâye ve ana animasyon her sahne dosyasında AYRI yazılır.
 *
 * Bir öğe kendiliğinden canlansın diye: data-gir="sn" data-cik="sn" data-fx="alt|ust|sol|sag|pat|sol-cik".
 * Diğer her şey sahnenin `ciz(t)` işlevindedir. Her çizim yalnız `t`ye bağlıdır (belirlenimci).
 */
window.KIT = (() => {
  const $ = (id) => document.getElementById(id);
  const kis = (x) => Math.max(0, Math.min(1, x));
  const gec = (t, a, b) => kis((t - a) / (b - a));
  const yum = (p) => 1 - (1 - p) ** 3;
  const yum2 = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  const yay = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(10 * p));
  const ara = (a, b, p) => a + (b - a) * p;
  const sars = (t, a, guc = 26) => (t >= a && t < a + 0.55 ? Math.sin((t - a) * 55) * guc * (1 - (t - a) / 0.55) : 0);
  const tohum = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* Kapanış vitrini biçimleri. (i: kart sırası, n: kart sayısı, x: vitrin zamanı) → alan içinde konum. */
  const B = {
    halka: (i, n, x) => { const a = (i / n) * 6.283 + x * 0.16; return { x: 540 + Math.cos(a) * 375, y: 395 + Math.sin(a) * 340, s: 1.02 + 0.08 * Math.sin(a), w: 270 }; },
    sarmal: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.07) / 0.9)), d = Math.sin(x * 0.8 + i * 0.55); return { x: ara(540, 540 + (i % 2 ? 1 : -1) * (175 + 90 * Math.abs(d)), p), y: 60 + (i * 690) / (n - 1), s: (0.96 + 0.08 * d) * (0.4 + 0.6 * p), o: p, w: 290 }; },
    sutunlar: (i, n, x) => { const s = i % 3, y = ((Math.floor(i / 3) * 200 + x * (s === 1 ? -95 : 95) + 2000) % 800); return { x: 190 + s * 350, y, o: kis(y / 90) * kis((780 - y) / 90) }; },
    yelpaze: (i, n, x) => { const a = (-62 + (124 * i) / (n - 1)) * yum(kis((x - 0.5) / 1.2)); return { x: 540 + Math.sin((a * Math.PI) / 180) * 360, y: 80 + (i * 640) / (n - 1), r: a * 0.24 }; },
    yagmur: (i, n, x) => { const p = yay(kis((x - 0.4 - tohum(i) * 1.2) / 1.1)); return { x: 200 + (i % 3) * 340, y: ara(-420, 150 + Math.floor(i / 3) * 165 + (i % 3) * 30, p), r: (tohum(i + 9) - 0.5) * 14 }; },
    kule: (i, n, x) => { const p = yay(kis((x - 0.45 - (n - 1 - i) * 0.11) / 0.7)); return { x: 540 + Math.sin(i * 1.7 + x * 1.4) * 22, y: ara(-300, 40 + i * 64, p), w: 460 + i * 36, h: 58 }; },
    mozaik: (i, n, x) => { const d = Math.abs((i % 3) - 1) + Math.floor(i / 3); return { x: 205 + (i % 3) * 335, y: 130 + Math.floor(i / 3) * 178, w: 304, h: 148, s: yay(kis((x - 0.45 - d * 0.14) / 0.8)) }; },
    donen: (i, n, x) => { const k = ((i - x * 1.5 + n * 20) % n) - n / 2; return { x: 540, y: 395 + k * 84, s: 1.4 - Math.abs(k) * 0.17, o: kis((4.6 - Math.abs(k)) / 1.6), w: 400 }; },
    dalga: (i, n, x) => ({ x: (i % 2 ? 765 : 315) + Math.sin(x * 2.4 + i) * 40, y: 60 + (i * 680) / (n - 1) + Math.cos(x * 2 + i) * 16 }),
    petek: (i, n, x) => { const sat = Math.floor(i / 2.5), s = i % 5; const kon = [[340, 0], [740, 0], [180, 1], [540, 1], [900, 1]][s]; return { x: kon[0], y: 90 + (Math.floor(i / 5) * 2 + kon[1]) * 150, w: 300, h: 128, s: yay(kis((x - 0.45 - i * 0.09) / 0.8)) * (1 + 0.03 * Math.sin(x * 3 + sat)) }; },
    yildiz: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.05) / 1.1)); return { x: ara(540, (i % 2 ? 790 : 290) + (tohum(i * 3) - 0.5) * 130, p), y: ara(395, 80 + Math.floor(i / 2) * 130 + (i % 2) * 55, p) + Math.sin(x * 1.8 + i) * 12, s: 0.2 + p * (0.84 + tohum(i) * 0.18), w: 400 }; },
    raf: (i, n, x) => { const p = yum(kis((x - 0.45 - Math.floor(i / 3) * 0.2) / 0.7)); return { x: 200 + (i % 3) * 340 + (1 - p) * (Math.floor(i / 3) % 2 ? 1100 : -1100), y: 120 + Math.floor(i / 3) * 180, h: 124, w: 308 }; },
    capraz: (i, n, x) => { const y = ((i * 896) / n + x * 95) % 896 - 40; return { x: (i % 2 ? 740 : 320) + ((y - 390) / 390) * 70, y, r: -8, o: kis((y + 20) / 90) * kis((780 - y) / 90), w: 330 }; },
    domino: (i, n, x) => { const p = yay(kis((x - 0.5 - i * 0.13) / 0.8)); return { x: 190 + i * 62 + (i % 2) * 90, y: 55 + (i * 665) / (n - 1), r: (1 - p) * -80, o: kis((x - 0.5 - i * 0.13) / 0.15) }; },
    kemer: (i, n, x) => { const sat = Math.floor(i / 4), a = Math.PI + ((i % 4) + 0.5) * (Math.PI / 4); return { x: 540 + Math.cos(a) * (400 - sat * 30), y: 270 + sat * 235 + Math.sin(a) * 190 + Math.sin(x * 2 + sat) * 10, s: yay(kis((x - 0.5 - sat * 0.25) / 0.8)) * 0.84 }; },
    kayan: (i, n, x) => { const s = i % 6, yon = s % 2 ? -1 : 1; return { x: ((((i >= 6 ? 760 : 0) + s * 130 + yon * x * 150) % 1520) + 1520) % 1520 - 220, y: 80 + s * 128 }; },
    kartlar: (i, n, x) => { const p = yay(kis((x - 0.5 - i * 0.17) / 0.9)); return { x: ara(540, 300 + (i % 2) * 480, p), y: ara(395, 85 + Math.floor(i / 2) * 126, p), r: (1 - p) * (i % 2 ? 40 : -40) + (tohum(i) - 0.5) * 6, w: 420 }; },
    nabiz: (i, n, x) => { const sat = Math.floor(i / 2), v = Math.max(0, Math.sin(x * 4 - sat * 0.8)); return { x: 300 + (i % 2) * 480, y: 90 + sat * 128, s: yay(kis((x - 0.45 - sat * 0.1) / 0.8)) * (1 + 0.08 * v), w: 420 }; },
    zikzak: (i, n, x) => { const p = yum(kis((x - 0.45 - i * 0.12) / 0.6)); return { x: [260, 540, 820, 540][i % 4], y: 60 + (i * 680) / (n - 1), s: p, r: [-5, 0, 5, 0][i % 4] }; },
    kure: (i, n, x) => { const sat = Math.floor(i / 2), top = Math.ceil(n / 2), y = 80 + (sat * 640) / (top - 1), sis = Math.sqrt(Math.max(0, 1 - Math.pow((y - 400) / 400, 2))), d = Math.sin(x * 1.1 + sat * 0.9), p = yay(kis((x - 0.4 - sat * 0.12) / 0.8)); return { x: 540 + (i % 2 ? 1 : -1) * (160 + 215 * sis + 14 * d), y, s: (0.97 + 0.06 * d) * p, w: 290 }; },
    klasor: (i, n, x) => { const p = yum(kis((x - 0.45 - i * 0.12) / 0.7)); return { x: 540 + ((i % 3) - 1) * 70, y: ara(900, 55 + i * 70, p), w: 620, h: 90, z: i }; },
    carpi: (i, n, x) => { const kol = i % 4, d = 1 + Math.floor(i / 4), a = (kol * Math.PI) / 2 + Math.PI / 4 + Math.sin(x * 0.9) * 0.14; return { x: 540 + Math.cos(a) * d * 150, y: 395 + Math.sin(a) * d * 128, s: yay(kis((x - 0.4 - d * 0.22) / 0.8)) * 0.82 }; },
    pano: (i, n, x) => { const p = kis((x - 0.5 - i * 0.12) / 0.45); return { x: 300 + (i % 2) * 480, y: 90 + Math.floor(i / 2) * 128, sy: p < 1 ? Math.abs(Math.cos(p * Math.PI * 2.5)) * p + 0.02 : 1, w: 440 }; },
    akis: (i, n, x) => { const u = (i / n + x * 0.085) % 1; return { x: 540 + Math.sin(u * 12.566) * 330, y: u * 780, o: kis(u / 0.09) * kis((1 - u) / 0.09) }; },
    kapi: (i, n, x) => { const p = yum2(kis((x - 0.45 - Math.floor(i / 2) * 0.15) / 0.9)); const sol = i % 2 === 0; return { x: ara(sol ? -260 : 1340, sol ? 300 : 780, p), y: 90 + Math.floor(i / 2) * 128, w: 420 }; },
    nisan: (i, n, x) => { const ic = i < 4, m = ic ? 4 : n - 4, k = ic ? i : i - 4, a = (k / m) * 6.283 + x * (ic ? -0.6 : 0.32) + (ic ? 0.78 : 0); return { x: 540 + Math.cos(a) * (ic ? 170 : 385), y: 395 + Math.sin(a) * (ic ? 135 : 345), s: ic ? 0.92 : 1, w: 270 }; },
    merdiven: (i, n, x) => { const p = yay(kis((x - 0.45 - i * 0.14) / 0.8)); return { x: 200 + (i * 680) / (n - 1), y: 740 - (i * 670) / (n - 1) + (1 - p) * 240, o: kis((x - 0.45 - i * 0.14) / 0.2), s: 0.92 }; },
    yarik: (i, n, x) => { const p = yum2(kis((x - 0.45 - Math.floor(i / 2) * 0.1) / 0.8)), yon = i % 2 ? 1 : -1; return { x: 540 + yon * ara(6, 250, p), y: 75 + Math.floor(i / 2) * 130, r: yon * 4 * p, w: 400 }; },
    takla: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.1) / 0.9)); return { x: 200 + (i % 3) * 340, y: 130 + Math.floor(i / 3) * 175, r: (1 - p) * -360, s: p, h: 112, w: 300 }; },
    toplan: (i, n, x) => { const bos = [0, 2, 4, 5, 7, 9, 10, 12, 13, 15, 16, 17][i], p = yum2(kis((x - 1.0 - i * 0.06) / 0.8)); return { x: ara(160 + (bos % 3) * 380, 300 + (i % 2) * 480, p), y: ara(60 + Math.floor(bos / 3) * 135, 90 + Math.floor(i / 2) * 128, p), w: ara(300, 440, p) }; },
    sirala: (i, n, x) => { const k = (i * 5) % n, p = yay(kis((x - 0.8 - i * 0.14) / 0.8)); return { x: ara(200 + tohum(i + 3) * 680, 540, p), y: ara(60 + tohum(i + 7) * 680, 45 + i * 64, p), r: (1 - p) * (tohum(i) - 0.5) * 70, w: ara(300, 640, p), h: 58, z: i }; },
    kalem: (i, n, x) => { const sat = Math.floor(i / 3), sira = sat % 2 ? 2 - (i % 3) : i % 3, p = yum(kis((x - 0.4 - i * 0.13) / 0.5)); return { x: 200 + sira * 340, y: 130 + sat * 175 + Math.sin(sira * 2.1 + x * 2.2) * 26, o: p, s: 0.6 + 0.4 * p, r: -6, w: 300 }; },
    isaret: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.11) / 0.55)); return { x: (i % 2 ? 745 : 335) - (1 - p) * 900, y: 55 + (i * 680) / (n - 1), r: i % 2 ? 2.5 : -2.5, w: 430 }; },
    cerceve: (i, n, x) => { const YER = [[200, 60], [540, 60], [880, 60], [880, 225], [880, 390], [880, 555], [880, 720], [540, 720], [200, 720], [200, 555], [200, 390], [200, 225]]; const k = YER[i % 12], p = yum(kis((x - 0.4 - i * 0.1) / 0.7)); return { x: ara(540, k[0], p), y: ara(390, k[1], p) + Math.sin(x * 2.2 + i) * 6, s: 0.3 + 0.7 * p, w: 300, h: 124 }; },
    tarama: (i, n, x) => { const sat = Math.floor(i / 3), p = yay(kis((x - 0.5 - sat * 0.4) / 0.7)); return { x: 200 + (i % 3) * 340, y: 130 + sat * 178, sy: kis(p), s: 0.9 + 0.1 * p + 0.05 * Math.max(0, Math.sin(x * 3.2 - sat * 1.2)), w: 308, h: 130 }; },
    kareler: (i, n, x) => { const sat = Math.floor(i / 2), kay = sat % 2 ? 55 : -55, p = yay(kis((x - 0.45 - tohum(i + 2) * 1.1) / 0.7)); return { x: 540 + (i % 2 ? 228 : -228) + kay, y: 90 + sat * 128, s: p, w: 400, h: 108 }; },
    fihrist: (i, n, x) => { const alt = i % 3 !== 0, p = yum(kis((x - 0.4 - i * 0.13) / 0.5)); return { x: (alt ? 600 : 520) + (1 - p) * 1100, y: 42 + i * 64, w: alt ? 640 : 800, h: 56 }; },
    formalar: (i, n, x) => { const sat = Math.floor(i / 2), p = yum2(kis((x - 0.5 - sat * 0.28) / 0.8)); return { x: 540 + (i % 2 ? 1 : -1) * 232 * p, y: ara(395, 80 + sat * 130, p), w: 456, h: 112, o: sat === 0 ? 1 : kis(p * 4), z: 12 - i, s: 1 + 0.02 * Math.sin(x * 2.4 + sat) }; },
    muhur: (i, n, x) => { const p = kis((x - 0.5 - i * 0.16) / 0.28); return { x: 300 + (i % 2) * 480 + (tohum(i) - 0.5) * 34, y: 90 + Math.floor(i / 2) * 128, r: (tohum(i + 5) - 0.5) * 9, s: p < 1 ? 2.3 - 1.3 * yum(p) : 1, o: kis(p * 2.5), w: 430 }; },
    daktilo: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.2) / 0.3)); return { x: 200 + (i % 3) * 340 - (1 - p) * 154, y: 130 + Math.floor(i / 3) * 175, sx: p, w: 308, h: 108 }; },
    cevir: (i, n, x) => { const p = kis((x - 0.5 - (i % 3) * 0.18 - Math.floor(i / 3) * 0.22) / 0.7); return { x: 200 + (i % 3) * 340, y: 135 + Math.floor(i / 3) * 175, sx: Math.max(0.03, Math.abs(Math.cos((1 - p) * Math.PI * 3))), o: kis(p * 4), w: 308, h: 140, s: 1 + 0.03 * Math.sin(x * 2.5 + i) }; },
    perde: (i, n, x) => { const sat = Math.floor(i / 2), p = yum(kis((x - 0.45 - sat * 0.24) / 0.6)); return { x: 285 + (i % 2) * 510, y: ara(-30, 70 + sat * 132, p), sy: 0.15 + 0.85 * p, o: kis(p * 3), w: 480, h: 112, z: 12 - i }; },
    kolaj: (i, n, x) => { const p = yay(kis((x - 0.45 - i * 0.12) / 0.8)); return { x: 205 + (i % 3) * 335 + (tohum(i + 1) - 0.5) * 40, y: 100 + Math.floor(i / 3) * 190 + (i % 3 === 1 ? 52 : 0), r: (tohum(i + 11) - 0.5) * 18, s: 1 + (1 - p) * 0.9, o: kis((x - 0.45 - i * 0.12) / 0.2), w: 300, h: 120 }; },
    tus: (i, n, x) => { const a = (x * 1.9 + tohum(i) * 5) % 2.4, bas = a < 0.3 ? Math.sin((a / 0.3) * Math.PI) : 0; return { x: 200 + (i % 3) * 340, y: 130 + Math.floor(i / 3) * 178 + 20 * bas, s: yay(kis((x - 0.4 - i * 0.07) / 0.7)) * (1 - 0.1 * bas), w: 296, h: 138 }; },
    piramit: (i, n, x) => { const YER = [[540, 55, 560], [300, 190, 430], [780, 190, 430], [200, 340, 310], [540, 340, 310], [880, 340, 310], [200, 480, 310], [540, 480, 310], [880, 480, 310], [200, 620, 310], [540, 620, 310], [880, 620, 310]]; const k = YER[i % 12], p = yay(kis((x - 0.45 - i * 0.1) / 0.8)); return { x: ara(540, k[0], p), y: k[1] - (1 - p) * 160, o: kis((x - 0.45 - i * 0.1) / 0.2), w: k[2], h: 104 }; },
    burgu: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.07) / 1.3)), hx = 300 + (i % 2) * 480, hy = 90 + Math.floor(i / 2) * 128, a = (1 - p) * 8 + i; return { x: hx + Math.cos(a) * 420 * (1 - p), y: hy + Math.sin(a) * 420 * (1 - p), r: (1 - p) * 220, s: 0.35 + 0.65 * p, o: kis((x - 0.4 - i * 0.07) / 0.25), w: 430 }; },
    sarkac: (i, n, x) => { const sat = Math.floor(i / 2), sal = Math.sin(x * 3.1 - sat * 0.5) * Math.exp(-x * 0.42); return { x: 300 + (i % 2) * 480 + sal * 150, y: 90 + sat * 128, r: sal * 9, s: yay(kis((x - 0.4 - sat * 0.1) / 0.8)), w: 420 }; },
    yaprak: (i, n, x) => { const p = yum2(kis((x - 0.45 - Math.floor(i / 2) * 0.12 - (i % 2) * 0.45) / 0.75)); return { x: 540 + (i % 2 ? 1 : -1) * 232, y: 90 + Math.floor(i / 2) * 128, sx: p, o: kis(p * 3), r: (1 - p) * (i % 2 ? -14 : 14), w: 440 }; },
    raylar: (i, n, x) => { const s = Math.floor(i / 3), yon = s % 2 ? -1 : 1; return { x: ((((i % 3) * 460 + s * 150 + yon * x * 125) % 1380) + 1380) % 1380 - 150, y: 100 + s * 195, w: 390, h: 140 }; },
    akordeon: (i, n, x) => { const ac = yay(kis((x - 0.5) / 1.4)), nefes = 1 + 0.03 * Math.sin(x * 2.6), k = i - (n - 1) / 2; return { x: 540 + (i % 2 ? 1 : -1) * 24 * ac, y: 395 + k * 64 * ac * nefes, w: 840 - Math.abs(k) * 46, h: 56, z: 12 - Math.round(Math.abs(k)) }; },
    terazi: (i, n, x) => { const sol = i % 2 === 0, e = Math.sin(x * 2.7) * Math.exp(-x * 0.55) * 120; return { x: sol ? 290 : 790, y: 130 + Math.floor(i / 2) * 118 + (sol ? e : -e), r: -e * 0.035, o: kis((x - 0.4 - Math.floor(i / 2) * 0.09) / 0.35), w: 420, h: 100 }; },
    zarf: (i, n, x) => { const p = yum(kis((x - 0.5 - i * 0.13) / 0.75)); return { x: ara(540, 200 + (i % 3) * 340, p), y: ara(760, 100 + Math.floor(i / 3) * 170, p) - Math.sin(Math.PI * p) * 90, s: 0.45 + 0.55 * p, o: kis((x - 0.5 - i * 0.13) / 0.15), w: 305, h: 130, z: i }; },
    kose: (i, n, x) => { const p = yay(kis((x - 0.45 - i * 0.08) / 0.9)), sut = i % 4, sat = Math.floor(i / 4); return { x: ara(sut < 2 ? -260 : 1340, 150 + sut * 260, p), y: ara(sat < 2 ? -160 : 900, 160 + sat * 200, p), r: (1 - p) * (sut < 2 ? -40 : 40), o: kis((x - 0.45 - i * 0.08) / 0.2), w: 238, h: 170 }; },
    dagit: (i, n, x) => { const p = yum2(kis((x - 0.9 - i * 0.17) / 0.55)); return { x: ara(540 + i * 5, 200 + (i % 3) * 340, p), y: ara(380 - i * 6, 100 + Math.floor(i / 3) * 175, p), r: ara((i % 2 ? 1 : -1) * 4, 0, p), o: kis((x - 0.35) / 0.3), w: 305, h: 138, z: p > 0 && p < 1 ? 20 : 12 - i }; },
    kapan: (i, n, x) => { const sat = Math.floor(i / 2), ust = sat < 3, sira = ust ? 2 - sat : sat - 3, p = yum(kis((x - 0.45 - sira * 0.28) / 0.7)); return { x: 300 + (i % 2) * 480, y: ara(ust ? -140 : 930, 80 + sat * 118 + (ust ? 0 : 26), p), o: kis(p * 3), w: 440, h: 96 }; },
    ekolayzer: (i, n, x) => { const sut = i % 4, sat = Math.floor(i / 4), dalga = Math.sin(x * 5.2 + sut * 1.7) * 38 * kis(x - 0.6); return { x: 150 + sut * 260, y: 190 + sat * 195 + dalga, sy: 1 + 0.07 * Math.sin(x * 5.2 + sut * 1.7 + sat), o: kis((x - 0.4 - sut * 0.12) / 0.4), w: 238, h: 165 }; },
    vesika: (i, n, x) => { const sut = i % 4, sat = Math.floor(i / 4), p = yum(kis((x - 0.45 - sut * 0.28) / 1.1)), hy = 160 + sat * 225; return { x: 150 + sut * 260, y: hy - (1 - p) * 700, o: kis((hy - (1 - p) * 700 + 110) / 120) * kis(p * 5), r: sut % 2 ? 1.6 : -1.6, w: 238, h: 208 }; },
    kaydirak: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.12) / 0.9)), hx = 200 + (i % 3) * 340, hy = 120 + Math.floor(i / 3) * 172, yol = (1 - p) * 900; return { x: hx - yol, y: hy - yol * 0.62, r: -(1 - p) * 31, o: kis((x - 0.4 - i * 0.12) / 0.3), w: 300, h: 128, z: i }; },
    asansor: (i, n, x) => { const sut = i % 3, p = yum2(kis((x - 0.45 - sut * 0.2) / 1.5)); return { x: 200 + sut * 340, y: 120 + Math.floor(i / 3) * 172 + (1 - p) * (sut === 1 ? -820 : 820), o: kis(p * 3), w: 300, h: 128 }; },
    yatir: (i, n, x) => { const p = yay(kis((x - 0.5 - i * 0.11) / 0.85)); return { x: 300 + (i % 2) * 480, y: 90 + Math.floor(i / 2) * 128, r: (1 - p) * -90, s: 0.5 + 0.5 * p, o: kis((x - 0.5 - i * 0.11) / 0.2), w: 430 }; },
    mercek: (i, n, x) => { const hy = 120 + Math.floor(i / 3) * 172, goz = ((x * 330) % 1000) - 120, yakin = Math.max(0, 1 - Math.abs(hy - goz) / 150) * kis(x - 1); return { x: 200 + (i % 3) * 340, y: hy, s: yay(kis((x - 0.4 - i * 0.06) / 0.6)) * (1 + 0.1 * yakin), w: 300, h: 128, z: yakin > 0.2 ? 12 : 1 }; },
    yapboz: (i, n, x) => { const p = yum(kis((x - 0.45 - ((i * 5) % 12) * 0.13) / 0.55)); return { x: 200 + (i % 3) * 340 + (tohum(i + 2) - 0.5) * 190 * (1 - p), y: 140 + Math.floor(i / 3) * 150 + (tohum(i + 9) - 0.5) * 150 * (1 - p), r: (tohum(i + 4) - 0.5) * 50 * (1 - p), s: 1 + 0.07 * Math.sin(Math.PI * kis((x - 1.0 - ((i * 5) % 12) * 0.13) / 0.25)), o: 0.35 * kis((x - 0.3) / 0.3) + 0.65 * p, w: 332, h: 142 }; },
    ucak: (i, n, x) => { const p = yum2(kis((x - 0.4 - i * 0.14) / 1.0)), hx = 300 + (i % 2) * 480, hy = 90 + Math.floor(i / 2) * 128; return { x: ara(-280, hx, p), y: ara(760, hy, p) - Math.sin(Math.PI * p) * 360, r: Math.sin(Math.PI * p) * -22, s: 0.4 + 0.6 * p, o: kis((x - 0.4 - i * 0.14) / 0.15), w: 430, z: i }; },
    yigil: (i, n, x) => { const dus = yum(kis((x - 0.35 - i * 0.07) / 0.5)), ac = yay(kis((x - 1.7 - i * 0.05) / 0.9)), hx = 200 + (i % 3) * 340, hy = 120 + Math.floor(i / 3) * 172; return { x: ara(540 + (tohum(i + 1) - 0.5) * 26, hx, ac), y: ara(ara(-220, 378 - i * 5, dus), hy, ac), r: (tohum(i + 6) - 0.5) * 18 * (1 - ac), o: kis(dus * 3), w: 300, h: 128, z: i }; },
    baloncuk: (i, n, x) => { const p = yay(kis((x - 0.4 - i * 0.19) / 0.7)), sol = i % 2 === 0; return { x: sol ? 330 : 750, y: 62 + Math.floor(i / 2) * 120 + (sol ? 0 : 38), s: p, o: kis((x - 0.4 - i * 0.19) / 0.18), w: 400, h: 94 }; },
    takas: (i, n, x) => { const sut = i % 2, p = yum2(kis((x - 0.5 - Math.floor(i / 2) * 0.22) / 1.15)); return { x: ara(sut ? 300 : 780, sut ? 780 : 300, p), y: 90 + Math.floor(i / 2) * 128 + Math.sin(Math.PI * p) * (sut ? 54 : -54), s: 1 + Math.sin(Math.PI * p) * (sut ? -0.16 : 0.1), o: kis((x - 0.35 - i * 0.04) / 0.3), w: 430, z: sut ? 1 : 3 }; },
    optik: (i, n, x) => { const sut = i % 4, sat = Math.floor(i / 4), a = 0.45 + (sut + sat) * 0.22, p = yay(kis((x - a) / 0.6)), isaretli = [1, 2, 0][sat] === sut, v = Math.sin(Math.PI * kis((x - 2.5 - sat * 0.35) / 0.5)); return { x: 150 + sut * 260, y: 180 + sat * 220, s: p * (1 + (isaretli ? 0.14 * v : 0)), o: kis((x - a) / 0.2), w: 236, h: 180 }; },
    ayna: (i, n, x) => { const sol = i % 2 === 0, p = yum(kis((x - 0.4 - Math.floor(i / 2) * 0.18) / 1.05)), hx = sol ? 296 : 784; return { x: ara(sol ? -300 : 1380, hx, p), y: 90 + Math.floor(i / 2) * 128, sx: ara(-1, 1, yum2(kis((x - 1.0 - Math.floor(i / 2) * 0.18) / 0.6))), o: kis(p * 3), w: 430 }; },
    huni: (i, n, x) => { const sat = Math.floor(i / 3), sut = i % 3, p = yum2(kis((x - 0.45 - i * 0.1) / 1.0)), hx = 200 + sut * 340, bas = 540 + (sut - 1) * 520; return { x: p < 0.5 ? ara(bas, 540, p * 2) : ara(540, hx, p * 2 - 1), y: p < 0.5 ? ara(-160, 300, p * 2) : ara(300, 120 + sat * 172, p * 2 - 1), s: 1 - 0.65 * Math.sin(Math.PI * p), o: kis((x - 0.45 - i * 0.1) / 0.15), w: 300, h: 128, z: i }; },
    makara: (i, n, x) => { const sat = Math.floor(i / 3), sut = i % 3, yon = sat % 2 ? -1 : 1, p = yum(kis((x - 0.4 - (yon > 0 ? 2 - sut : sut) * 0.28 - sat * 0.07) / 1.25)), hx = 200 + sut * 340; return { x: hx - yon * (1 - p) * 1300, y: 120 + sat * 172 - Math.abs(Math.sin((1 - p) * 11)) * 46 * (1 - p), r: -yon * (1 - p) * 360, o: kis(p * 4), w: 300, h: 128 }; },
    madde: (i, n, x) => { const p = yum(kis((x - 0.4 - i * 0.16) / 0.6)), sol = i < 6; return { x: (sol ? 70 : 560) + 225 * p, y: 96 + (i % 6) * 120, sx: Math.max(0.02, p), o: kis((x - 0.4 - i * 0.16) / 0.15), w: 450, h: 96 }; },
    pervane: (i, n, x) => { const ic = i % 2 === 0, a = (i / n) * 6.283 * 2 + x * (ic ? 0.42 : -0.3), r = ic ? 150 : 330, p = yay(kis((x - 0.4 - i * 0.07) / 0.8)); return { x: 540 + Math.cos(a) * r * p * (ic ? 1.3 : 1.0), y: 395 + Math.sin(a) * r * p * (ic ? 0.95 : 1.05), s: 0.6 + 0.4 * p, o: kis(p * 2), w: 280 }; },
    saat: (i, n, x) => { const a = (i / n) * 6.283 - 1.5708, ak = Math.floor(x * 1.3) % n, yakin = i === ak ? Math.sin(Math.PI * kis((x * 1.3) % 1)) : 0, p = yay(kis((x - 0.4 - i * 0.06) / 0.8)); return { x: 540 + Math.cos(a) * 410 * p, y: 395 + Math.sin(a) * 340 * p, s: (0.92 + 0.3 * yakin) * (0.4 + 0.6 * p), z: i === ak ? 5 : 1, w: 212, h: 100 }; },
    damla: (i, n, x) => { const sat = Math.floor(i / 3), t0 = 0.4 + i * 0.16, d = x - t0, yuk = 690 - sat * 150, sek = d < 0 ? 0 : Math.abs(Math.cos(d * 7.5)) * Math.exp(-d * 3.2) * 110; return { x: 200 + (i % 3) * 340, y: d < 0 ? -200 : yuk - sek - Math.max(0, 1 - d * 2.6) * 900, o: kis(d / 0.1) }; },
    dama: (i, n, x) => { const sut = i % 3, sat = Math.floor(i / 3), dal = Math.sin(x * 3.1 - (sut + sat) * 0.95); return { x: 200 + sut * 340, y: 130 + sat * 172, s: yay(kis((x - 0.4 - (sut + sat) * 0.12) / 0.7)) * (1 + 0.1 * dal), r: dal * 2.4 }; },
  };

  const HAP_YERI = [["sol", 554], ["sag", 1505], ["sol", 1615]];
  const KILIT = '<svg viewBox="0 0 100 110"><path d="M28 52V34a22 22 0 0 1 44 0v18" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><rect x="12" y="50" width="76" height="56" rx="14" fill="currentColor"/></svg>';

  function kur(c) {
    const kok = document.documentElement;
    const koyuVitrin = /^#f/i.test(c.renk?.vyazi || "");
    Object.entries({ vadres: koyuVitrin ? "#fff" : "#0b1220", vadresyazi: koyuVitrin ? "#0b1220" : "#fff", ...c.renk }).forEach(([k, v]) => kok.style.setProperty("--" + k, v));
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div id="leke"></div><div id="sahne">${c.html}</div><div id="baslik"></div>` +
        `<div id="arac"><span><img src="__EMBLEM__">${c.ad}</span></div>` +
        `<div id="haplar">${c.haplar.liste.map((h, i) => { const [yan, ust] = (c.haplar.yer || HAP_YERI)[i]; const x = yan === "sol" ? "left:20px" : yan === "sag" ? "right:20px" : `left:${yan}px`; return `<span style="${x};top:${ust}px">✓ ${h}</span>`; }).join("")}</div>` +
        `<div id="marka"><img src="__EMBLEM__"><span>PDF Platform</span></div>` +
        `<div id="son"><img id="sonLogo" src="__EMBLEM__"><div id="sonMetin"><h1>${c.son.baslik}</h1><div class="ad">${c.ad}</div>` +
        `<div class="rozet">${c.son.kilit === false ? "" : KILIT}<span>${c.son.rozet}</span></div><div class="site">pdfplatform.app</div><div class="not">${c.son.not || ""}</div></div></div>` +
        `<div id="vitrin"><div id="vUst">${c.vitrin.ust}</div><div id="vBuyuk"><span id="vSay">0</span> araç</div><div id="vAlt">${c.vitrin.alt}</div>` +
        `<div id="vAlan">${c.vitrin.araclar.map((a) => `<div class="vk">${a}</div>`).join("")}</div>` +
        `<div id="vCta"><span>${c.vitrin.cta}</span></div><div id="vBag"></div><div id="vAdres"></div></div>`,
    );
    const S = c.sonBitis; // araç kartının bittiği, vitrinin başladığı an
    const SB = c.sonBas;
    const bicim = B[c.vitrin.bicim];
    if (!bicim) throw new Error("bilinmeyen vitrin biçimi: " + c.vitrin.bicim);
    const oto = [...document.querySelectorAll("#sahne [data-gir]")].map((el) => ({ el, temel: el.style.transform || "" }));
    const u = { $, kis, gec, yum, yum2, yay, ara, sars, tohum };

    const govde = (t) => {
      $("leke").style.transform = `translate(${Math.sin(t * 0.45) * 90}px, ${Math.cos(t * 0.35) * 70}px) scale(${1 + Math.sin(t * 0.75) * 0.06})`;
      const m = c.metin.find(([a, b]) => t >= a && t < b);
      if (m) {
        if ($("baslik").dataset.a !== String(m[0])) { $("baslik").innerHTML = m[2]; $("baslik").dataset.a = String(m[0]); let boy = 84; $("baslik").style.fontSize = boy + "px"; while (boy > 54 && $("baslik").offsetHeight > boy * 2.4) $("baslik").style.fontSize = (boy -= 2) + "px"; }
        const p = yay(gec(t, m[0], m[0] + 0.7));
        $("baslik").style.opacity = kis(p * 2) * (m === c.metin[c.metin.length - 1] ? 1 : gec(m[1] - t, 0, 0.18));
        $("baslik").style.transform = `translateY(${(1 - p) * 80}px)`;
      } else $("baslik").style.opacity = 0;

      for (const { el, temel } of oto) {
        const a = +el.dataset.gir, b = el.dataset.cik ? +el.dataset.cik : 999, fx = el.dataset.fx || "alt";
        if (t < a || t >= b) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "visible";
        const p = yay(gec(t, a, a + 0.8)), cik = yum2(gec(t, b - 0.35, b));
        const sapma = fx === "alt" ? [0, (1 - p) * 700] : fx === "ust" ? [0, (p - 1) * 700] : fx === "sol" ? [(p - 1) * 1100, 0] : fx === "sag" ? [(1 - p) * 1100, 0] : [0, 0];
        const olcek = fx === "pat" ? p : 1;
        const yuz = fx === "pat" ? 0 : Math.sin(t * 1.5 + a * 3) * 6;
        el.style.transform = `translate(${sapma[0] - cik * 1150}px, ${sapma[1] + yuz}px) scale(${olcek * (1 - cik * 0.1)}) ${temel}`;
        el.style.opacity = kis(gec(t, a, a + 0.16)) * (1 - cik);
      }

      const ac = yay(gec(t, c.cozum, c.cozum + 0.7));
      $("arac").style.opacity = t >= c.cozum && t < SB ? kis(ac * 2) : 0;
      $("arac").style.transform = `translateY(${(1 - ac) * 40}px)`;

      [...$("haplar").children].forEach((el, i) => {
        const x = t - c.haplar.bas - i * 0.6;
        el.style.opacity = t < (c.haplar.bit ?? SB) ? kis(x / 0.15) * kis(((c.haplar.bit ?? 999) - t) / 0.25) : 0;
        el.style.transform = `scale(${yay(kis(x / 0.8))}) translateY(${Math.sin(t * 2 + i * 2) * 9}px)`;
      });

      if (c.ciz) c.ciz(t, u);

      $("son").style.display = t >= SB ? "block" : "none";
      $("son").style.clipPath = `circle(${yum2(gec(t, SB, SB + 0.9)) * 1500}px at 540px 1100px)`;
      $("sonLogo").style.transform = `scale(${yay(gec(t, SB + 0.4, SB + 1.4))})`;
      const sm = yum(gec(t, SB + 0.8, SB + 1.6));
      $("sonMetin").style.opacity = sm;
      $("sonMetin").style.transform = `translateY(${(1 - sm) * 70}px)`;
    };

    const vitrin = (x) => {
      $("vitrin").style.display = x >= 0 ? "block" : "none";
      if (x < 0) return;
      $("vitrin").style.clipPath = `circle(${yum(kis(x / 0.55)) * 1500}px at 540px 1150px)`;
      $("vSay").textContent = Math.round(window.ARAC_SAYISI * yum(kis((x - 0.3) / 1.3)));
      const gir = (id, a, dy) => { const p = yum(kis((x - a) / 0.5)); $(id).style.opacity = p; $(id).style.transform = `translateY(${(1 - p) * dy}px)`; };
      gir("vUst", 0.2, 40); gir("vBuyuk", 0.3, 60); gir("vAlt", 0.8, 40);
      const kartlar = [...document.querySelectorAll(".vk")];
      kartlar.forEach((el, i) => {
        const k = bicim(i, kartlar.length, x);
        const w = k.w || 316, h = k.h || 86;
        el.style.width = w + "px"; el.style.height = h + "px"; el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
        el.style.zIndex = k.z ?? 1;
        el.style.opacity = (k.o ?? 1) * kis((x - 0.4 - i * 0.04) / 0.25);
        el.style.transform = `translate(${k.x}px, ${k.y}px) rotate(${k.r || 0}deg) scale(${k.s ?? 1}) scale(${k.sx ?? 1}, ${k.sy ?? 1})`;
      });
      $("vCta").style.opacity = kis((x - 2.6) / 0.15);
      $("vCta").style.transform = `scale(${yay(kis((x - 2.6) / 0.8)) * (1 + (x > 3.4 ? 0.035 * Math.max(0, Math.sin((x - 3.4) * 5)) : 0))})`;
      gir("vAdres", 3.0, 70);
      $("vBag").textContent = window.BAGLANTI || "";
      gir("vBag", 3.6, 24);
      const metin = "pdfplatform.app";
      $("vAdres").textContent = metin.slice(0, Math.round(metin.length * kis((x - 3.25) / 1.0))) + (x < 4.6 && Math.floor(x * 3.5) % 2 === 0 ? "|" : "");
    };

    window.META = {
      sure: S + 5.5,
      cozum: c.cozum,
      hap: c.haplar.bas,
      son: SB,
      vitrin: S,
      sesler: c.sesler,
      kontrol: [...c.kontrol, S + 3.9],
    };
    window.render = (t) => {
      govde(Math.min(t, S - 0.001));
      vitrin(t - S);
    };
  }

  return { kur };
})();
