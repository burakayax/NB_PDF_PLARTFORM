/**
 * Yeni sahnelerin müzikleri. Her aracın temposu, tonu, akor yürüyüşü, ritim karakteri ve ezgisi ayrıdır.
 * Satır: [bpm, ton (yarım ses), yürüyüş, karakter, ezgi tohumu]
 * Olay sesleri sahnedeki `sesler: [[sn, "tik"|"olumsuz"|"basari"|"gecis"]]` listesinden gelir.
 */
const AKOR = {
  I: [60, 64, 67, 72], ii: [62, 65, 69, 74], iii: [59, 64, 67, 71], IV: [60, 65, 69, 72],
  V: [59, 62, 67, 71], vi: [60, 64, 69, 72], Imaj: [59, 64, 67, 72], IVmaj: [60, 64, 65, 69],
  i: [60, 63, 67, 72], iv: [60, 65, 68, 72], VI: [60, 63, 68, 72], III: [58, 63, 67, 70], VII: [58, 62, 65, 70], I7: [58, 60, 64, 67],
  ii7: [60, 62, 65, 69], V7: [59, 62, 65, 67], bVII: [58, 62, 65, 70],
};
const KOK = { i: 48, iv: 41, VI: 44, III: 51, VII: 46, I7: 48, I: 48, Imaj: 48, ii: 50, ii7: 50, iii: 52, IV: 41, IVmaj: 41, V: 43, V7: 43, vi: 45, bVII: 46 };

export const PARCALAR = {
  compress: [108, -2, ["i", "iv", "bVII", "V7"], "pompa", 541],
  merge: [128, 0, ["I", "I", "IV", "V"], "metro", 547],
  "cv-olustur": [96, 2, ["IVmaj", "V", "iii", "vi"], "arpej", 5],
  "grayscale-pdf": [92, -3, ["ii7", "V7", "Imaj", "vi"], "bossa", 17],
  "flatten-pdf": [108, 1, ["I", "V", "vi", "IV"], "ukulele", 23],
  "pdf-to-word": [80, 2, ["vi", "IVmaj", "Imaj", "V"], "cozulme", 563],
  "pdf-to-ppt": [118, -3, ["vi", "ii7", "V7", "Imaj"], "disko", 619],
  "word-to-pdf": [116, -6, ["i", "i", "iv", "V7"], "tango", 569],
  "excel-to-pdf": [122, 2, ["I", "IV", "vi", "V"], "kilit-ritmi", 613],
  "ppt-to-pdf": [84, -5, ["i", "VI", "III", "VII"], "fanfar", 653],
  "pdf-to-text": [112, 5, ["I", "IV", "ii", "V7"], "elekritmi", 677],
  "pdf-to-pdfa": [72, -2, ["Imaj", "iii", "IVmaj", "V"], "sarkac", 661],
  "deskew-pdf": [114, 0, ["vi", "I", "IV", "V"], "ukulele", 53],
  "repair-pdf": [76, -3, ["i", "iv", "VI", "VII"], "kalpatisi", 673],
  "extract-images": [120, 2, ["IV", "V", "vi", "I"], "marimba", 61],
  "resize-pdf": [98, 3, ["I", "ii", "IV", "V"], "marimba", 67],
  "flip-pdf": [126, -1, ["I", "bVII", "IV", "V"], "ukulele", 71],
  encrypt: [110, -6, ["i", "i", "VI", "VII"], "nabiz", 641],
  "unlock-pdf": [117, 1, ["I", "IV", "I", "V7"], "turnike", 647],
  "pdf-to-image": [96, 4, ["IVmaj", "I", "ii7", "V"], "ucus", 617],
  "image-to-pdf": [138, 1, ["I", "V7", "V7", "I"], "polka", 577],
  "alternate-mix-pdf": [100, -1, ["I", "V", "ii", "IV"], "bossa", 97],
  "gorsel-boyutlandir": [116, -3, ["IVmaj", "I", "ii7", "V"], "indie", 101],
  "html-to-pdf": [124, 3, ["I", "iii", "vi", "IV"], "rulo", 659],
  "ustveri-temizle": [86, 0, ["vi", "ii", "V", "I"], "indie", 107],
  "form-doldur": [134, 2, ["I", "vi", "IV", "V"], "adimadim", 701],
  "taranmis-pdf-ocr": [104, 4, ["i", "VI", "iv", "V7"], "mekanik", 571],
  split: [132, -2, ["I", "vi", "ii7", "V7"], "swing", 557],
  "rotate-pdf": [78, 5, ["I", "IV", "I", "V"], "reggae", 601],
  "delete-pages": [94, -5, ["i", "VI", "iv", "V7"], "kule", 599],
  "organize-pdf": [100, 0, ["I", "ii", "IV", "V"], "basamak", 607],
  "belge-tara": [105, -1, ["IV", "V", "I", "vi"], "indie", 149],
  "pdf-imzala": [120, -4, ["I", "iii", "IVmaj", "I"], "ray", 593],
  "pdf-yorumla": [92, -1, ["Imaj", "IVmaj", "ii7", "V7"], "kafe", 709],
  "pdf-kesit-al": [119, 1, ["I", "V", "IV", "V"], "funk", 163],
  "pdf-qr-ekle": [127, -3, ["vi", "V", "IV", "I"], "dans", 167],
  "pdf-birlestir-icindekiler": [101, 2, ["I", "iii", "IV", "V"], "marimba", 173],
  "sayfa-duzeni": [107, -4, ["IVmaj", "iii", "ii7", "Imaj"], "bossa", 179],
  "pdf-to-udf": [93, 0, ["I", "vi", "IV", "V"], "arpej", 181],
  "word-to-udf": [109, 5, ["ii", "IV", "I", "V"], "indie", 191],
  "udf-to-word": [115, -2, ["I", "IV", "bVII", "IV"], "ukulele", 193],
  "udf-viewer": [85, 3, ["Imaj", "ii7", "iii", "IVmaj"], "bossa", 197],
  "image-to-udf": [121, -5, ["vi", "I", "V", "IV"], "marimba", 199],
  "txt-to-pdf": [91, 1, ["I", "ii7", "V7", "I"], "vals", 211],
  "markdown-to-pdf": [125, 4, ["vi", "IV", "ii", "V"], "dans", 223],
  "rtf-to-pdf": [97, -1, ["IV", "ii", "V", "I"], "indie", 227],
  "odt-to-pdf": [103, 2, ["I", "vi", "iii", "IV"], "ukulele", 229],
  "epub-to-pdf": [89, -3, ["vi", "iii", "ii", "V"], "arpej", 233],
  "pdf-to-epub": [113, 0, ["I", "IV", "I", "V"], "marimba", 239],
  "pdf-to-markdown": [119, 5, ["ii7", "V7", "vi", "IVmaj"], "funk", 241],
  "e-basvuru-uyumluluk": [105, -4, ["I", "V", "IV", "ii"], "dans", 251],
  "dilekce-sablonlari": [83, -1, ["IVmaj", "V", "Imaj", "vi"], "bossa", 257],
  "kimlik-karti-tek-sayfa": [99, 3, ["vi", "V", "I", "IV"], "indie", 263],
  "resim-donusturucu": [121, 2, ["I", "V", "vi", "IV"], "dans", 307],
  "fotograflari-birlestirme": [106, -2, ["IVmaj", "iii", "vi", "V"], "marimba", 311],
  "resimden-yaziya-cevir": [98, 4, ["ii7", "V7", "Imaj", "vi"], "bossa", 313],
  "exif-silme": [92, -3, ["vi", "ii", "IV", "V"], "arpej", 317],
  "basvuru-fotografi-hazirla": [110, 1, ["I", "bVII", "IV", "V"], "funk", 331],
  "qr-kod-olusturma": [104, 0, ["I", "IV", "vi", "V"], "ukulele", 337],
  "resim-buyutme": [84, 3, ["Imaj", "vi", "IVmaj", "V"], "vals", 347],
  "fotograf-kirpma": [99, 1, ["Imaj", "vi", "ii7", "V7"], "bossa", 353],
  "fotograf-dondurme": [88, -2, ["I", "iii", "IV", "V"], "vals", 359],
  "online-fotograf-duzenleme": [112, 2, ["vi", "IV", "I", "V"], "funk", 367],
  "resme-yazi-ekleme": [118, -4, ["I", "V", "vi", "IV"], "dans", 373],
  "resme-cerceve-ekleme": [96, 5, ["IVmaj", "I", "V", "vi"], "arpej", 379],
  "resme-filigran-ekleme": [90, -5, ["vi", "IV", "ii", "V"], "indie", 383],
  "fotograf-bulaniklastirma": [102, -1, ["I", "bVII", "IV", "I"], "marimba", 389],
  "fotograf-kolaji-yapma": [114, 3, ["I", "vi", "IV", "V"], "ukulele", 397],
  "youtube-kucuk-resim-yapma": [124, 0, ["vi", "V", "IV", "V"], "funk", 401],
  "exif-goruntuleyici": [106, -3, ["I", "IV", "ii", "V"], "marimba", 409],
  "fotografi-yuvarlak-yapma": [99, 4, ["vi", "IV", "I", "V"], "ukulele", 419],
  "fotograftan-gif-yapma": [120, -2, ["I", "V", "vi", "iii"], "dans", 421],
  "instagram-fotograf-bolme": [116, 2, ["IV", "V", "iii", "vi"], "funk", 431],
  "toplu-resim-boyutlandirma": [108, -4, ["I", "I7", "IV", "iv"], "arpej", 433],
  "raw-jpg-cevirme": [86, 0, ["vi", "V", "IV", "V"], "indie", 439],
  "fotograf-baski-boyutu": [94, -1, ["I", "iii", "vi", "V"], "bossa", 443],
  "vesikalik-fotograf-baski-sayfasi": [100, 6, ["I", "vi", "ii", "V"], "vals", 449],
  "seffaf-imza-yapma": [92, -6, ["vi", "iii", "IV", "I"], "indie", 457],
  "toplu-dosya-adi-degistirme": [112, 1, ["I", "iii", "IV", "V"], "marimba", 461],
  "fotografa-telif-hakki-ekleme": [84, -5, ["vi", "iii", "IV", "I"], "vals", 463],
  "resimden-renk-bulma": [102, 3, ["I", "IV", "ii", "V"], "funk", 467],
  "kontak-sayfasi": [96, -3, ["i", "VI", "III", "VII"], "arpej", 479],
  "resim-dpi-degistirme": [124, -1, ["I", "V", "IV", "V"], "dans", 487],
  "resim-baski-kalitesi-kontrol": [88, 2, ["ii", "V", "I", "vi"], "bossa", 491],
  "kupa-baski-hazirlama": [106, 5, ["I", "vi", "ii", "V"], "ukulele", 499],
  "magnet-baski-sayfasi": [118, -2, ["IV", "I", "V", "vi"], "dans", 503],
  "tasma-payi-verme": [92, 4, ["i", "iv", "VII", "III"], "arpej", 509],
  "belge-fotografi-duzeltme": [100, -4, ["I", "IV", "vi", "V"], "marimba", 521],
  "urun-fotografi-hazirlama": [110, 6, ["vi", "IV", "I", "V"], "funk", 523],
  "tiff-to-pdf": [117, -3, ["I", "ii", "vi", "V"], "ukulele", 269],
  "pdf-ust-alt-bilgi": [109, 1, ["IV", "I", "vi", "V"], "marimba", 271],
  "pdf-sesli-oku": [82, 2, ["I", "iii", "IVmaj", "V"], "vals", 277],
  "ai-fotograf-studyosu": [123, -2, ["Imaj", "vi", "IV", "V"], "dans", 281],
  watermark: [72, -1, ["Imaj", "vi", "IVmaj", "iii"], "damla", 631],
  "page-numbers": [90, 3, ["ii7", "V7", "Imaj", "I7"], "lobi", 643],
  "pdf-yatay-yap": [101, -2, ["IV", "bVII", "I", "V"], "indie", 307],
  "pdf-tablo-buyut": [106, 2, ["I", "iii", "IV", "V"], "marimba", 353],
  "hassas-veri-gizle": [90, -4, ["i", "iv", "i", "V7"], "dedektif", 683],
  "pdf-duzenle": [76, 3, ["Imaj", "iii", "IVmaj", "ii7"], "salon", 587],
  "imza-iste": [97, 0, ["Imaj", "V", "ii7", "IVmaj"], "bossa", 317],
  "pdf-ozetle": [126, -1, ["vi", "IV", "I", "V"], "gerisayim", 727],
  "pdf-sohbet": [107, 5, ["I", "ii", "V", "IV"], "marimba", 337],
  "pdf-ceviri": [104, -2, ["IVmaj", "iii", "ii7", "Imaj"], "frekans", 719],
  "pdf-sinav-olustur": [125, 1, ["I", "V", "vi", "iii"], "dans", 349],
  "pdf-karsilastir": [96, 4, ["ii7", "V7", "iii", "vi"], "kefe", 691],
  "pdf-veri-cikar": [119, -4, ["I", "IV", "ii7", "V7"], "funk", 359],
  "ai-toplu-islem": [127, 2, ["IV", "V", "I", "bVII"], "ukulele", 367],
  "sozlesme-denetci": [84, -5, ["vi", "IV", "ii", "iii"], "vals", 373],
};

/** Tek bir videoya ait ritim karakterleri (on altılık adım i, ölçü o). */
const OZEL = {
  // turnike: çift tık mandal, açılınca yürüyen bas
  turnike({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 4 || i === 5 || (dolu && i === 12)) s.tahta(t, i === 5 ? 0.06 : 0.11, 76 + ton);
    if (i % 4 === 0) { s.bas(t, kok + [0, 4, 7, 9][i / 4], dolu ? 0.24 : 0.16, 0.24); if (dolu) s.kick(t, 0.4); }
    if (i % 8 === 6) s.akor(t, a, dolu ? 0.085 : 0.055, 0.35);
    if (dolu && i === 12) s.alkis(t, 0.25);
    if (nota) s.tel(t, nota, dolu ? 0.1 : 0.065, 0.4, 0.3);
  },
  // fanfar: ağır perde açılışı, davul ve geniş akor
  fanfar({ s, t, i, a, kok, dolu, nota }) {
    if (i === 0) { s.akor(t, a, 0.075, 2.2); s.bas(t, kok, 0.26, 1.0); }
    if (i === 0 || (dolu && i === 8)) s.kick(t, 0.46);
    if (i === 10 || i === 12 || i === 13) s.tom(t, 45 + (13 - i) * 3, dolu ? 0.15 : 0.08);
    if (i % 4 === 2) s.tel(t, a[(i >> 2) % 4] + 12, 0.075, 0.9, -0.3);
    if (dolu && nota) s.epiyano(t, nota + 12, 0.1, 0.8, 0.3);
    if (dolu && i === 8) s.alkis(t, 0.22);
  },
  // rulo: akıp giden on altılık tel ve makas tıkları
  rulo({ s, t, i, o, a, kok, ton, dolu, nota }) {
    s.tel(t, a[(i + o) % 4] + (i % 8 > 3 ? 12 : 0), i % 4 === 0 ? 0.085 : 0.042, 0.22, ((i % 8) - 4) * 0.13);
    if (i % 8 === 0) { s.kick(t, dolu ? 0.46 : 0.28); s.bas(t, kok, 0.23, 0.4); }
    if (i === 12) { s.alkis(t, dolu ? 0.28 : 0.13); s.tahta(t + 0.06, 0.07, 98 + ton); }
    if (dolu && nota) s.marimba(t, nota + 12, 0.085, 0.35);
  },
  // sarkaç: yılları sayan tik tak ve uzun zemin
  sarkac({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i % 4 === 0) s.tahta(t, 0.06, (i % 8 ? 79 : 86) + ton, i % 8 ? 0.4 : -0.4);
    if (i === 0) { s.ped(t, 3.1, a, 0.026); s.bas(t, kok, 0.22, 1.5); }
    if (i === 2 || i === 7 || i === 11) s.epiyano(t, a[(i % 3) + 1] + 12, dolu ? 0.1 : 0.07, 1.2, 0.2);
    if (dolu) { if (i === 0) s.kick(t, 0.36); if (i % 2 === 0) s.tel(t, a[(i >> 1) % 4], 0.05, 0.7, -0.35); if (nota) s.marimba(t, nota + 12, 0.07, 0.3); }
  },
  // kalp atışı: seyrek çift vuruş, onarımla dolan ritim
  kalpatisi({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 0 || i === 3) { s.kick(t, i ? 0.3 : 0.5); s.bas(t, kok, i ? 0.14 : 0.24, 0.2); }
    if (i === 8) s.marimba(t, 88 + ton, 0.07);
    if (i === 0) s.ped(t, 2.9, a, 0.02);
    if (dolu) { if (i === 8 || i === 11) s.kick(t, 0.38); if (i % 2 === 0) s.tel(t, a[(i >> 1) % 4] + 12, 0.075, 0.5, i % 4 ? 0.35 : -0.35); if (i === 12) s.alkis(t, 0.24); if (nota) s.epiyano(t, nota, 0.09, 0.7); }
  },
  // elek: sallanan tahta ve zıplayan marimba
  elekritmi({ s, t, i, a, kok, ton, dolu, nota }) {
    s.tahta(t, i % 4 === 0 ? 0.055 : 0.02, 90 + ton + (i % 2) * 5, i % 2 ? 0.45 : -0.45);
    if (i === 0 || i === 7 || i === 10) { s.bas(t, kok, 0.23, 0.22); s.kick(t, dolu ? 0.44 : 0.24); }
    if (i === 2 || i === 5 || i === 8 || i === 13) s.marimba(t, a[i % 4] + 12, dolu ? 0.14 : 0.09, i % 2 ? 0.3 : -0.3);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.2);
    if (dolu && nota) s.tel(t, nota, 0.08, 0.5);
  },
  // dedektif: parmak ucu bas yürüyüşü
  dedektif({ s, t, i, a, kok, dolu, nota }) {
    if (i % 4 === 0 || i === 14) s.bas(t, kok + [0, 3, 5, 6][Math.floor(i / 4)], 0.25, 0.3);
    if (i === 4 || i === 12) s.alkis(t, dolu ? 0.18 : 0.08);
    if (i === 7 || i === 15) s.akor(t, a, 0.055, 0.25);
    if (nota) s.tel(t, nota, dolu ? 0.11 : 0.08, 0.35, -0.2);
    if (dolu) { if (i === 0 || i === 10) s.kick(t, 0.42); if (i === 8) s.epiyano(t, a[3] + 12, 0.09, 0.9, 0.35); }
  },
  // kefe: iki yana sallanan soru-cevap
  kefe({ s, t, i, a, kok, dolu, nota }) {
    if (i === 0 || i === 3) s.marimba(t, a[i ? 2 : 0] + 12, 0.12, -0.6);
    if (i === 8 || i === 11) s.marimba(t, a[i === 8 ? 3 : 1] + 12, 0.12, 0.6);
    if (i === 0 || i === 8) s.bas(t, kok + (i ? 7 : 0), 0.24, 0.55);
    if (i === 0) s.akor(t, a, 0.045, 1.8);
    if (dolu) { if (i % 8 === 0) s.kick(t, 0.4); if (i === 4 || i === 12) s.alkis(t, 0.18); if (nota) s.epiyano(t, nota, 0.09, 0.6); if (i % 4 === 2) s.tel(t, a[(i >> 2) % 4], 0.06, 0.4); }
  },
  // adım adım: hızlı, tırmanan doldurma ritmi
  adimadim({ s, t, i, o, a, kok, dolu, nota }) {
    if (i % 4 === 0) s.kick(t, dolu ? 0.48 : 0.26);
    if (i % 2 === 0) s.bas(t, kok + (i % 4 ? 12 : 0), 0.16, 0.12);
    if (i % 4 === 2) s.tel(t, a[(i >> 2) % 4] + 12, 0.11, 0.3, 0.3);
    if (i === 4 || i === 12) s.alkis(t, dolu ? 0.26 : 0.12);
    if (dolu && i >= 12) s.marimba(t, a[i - 12] + 12 + (o % 2) * 12, 0.085, (i - 14) * 0.25);
    if (nota && dolu) s.epiyano(t, nota, 0.07, 0.35);
  },
  // kafe: yumuşak tel ve fincan tıkı
  kafe({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 0 || i === 6 || i === 9) a.forEach((m, j) => s.tel(t + j * 0.022, m, 0.06, 0.8, -0.4 + j * 0.25));
    if (i === 0 || i === 9) s.bas(t, kok, 0.2, 0.45);
    if (i === 12) s.tahta(t, 0.06, 101 + ton, 0.5);
    if (nota) s.epiyano(t, nota + 12, dolu ? 0.095 : 0.065, 0.8, 0.2);
    if (dolu) { if (i === 0 || i === 8) s.kick(t, 0.34); if (i === 4 || i === 12) s.alkis(t, 0.14); if (i === 14) s.marimba(t, a[2] + 24, 0.07, -0.4); }
  },
  // frekans: ayar arayan kayık notalar, sonra net yayın
  frekans({ s, t, i, a, kok, ton, dolu, nota }) {
    if (!dolu && (i === 1 || i === 5 || i === 6 || i === 11)) s.marimba(t, a[i % 4] + 23 + (i % 3), 0.05, ((i % 5) - 2) * 0.3);
    if (i === 0 || i === 8) { s.bas(t, kok, 0.24, 0.4); s.kick(t, dolu ? 0.42 : 0.26); }
    if (i === 4 || i === 12) s.akor(t, a, dolu ? 0.09 : 0.05, 0.6);
    if (dolu) { if (i % 2 === 0) s.tel(t, a[[0, 1, 2, 3, 3, 2, 1, 2][i / 2]] + 12, 0.07, 0.4, 0.25); if (i === 12) s.alkis(t, 0.24); if (nota) s.epiyano(t, nota, 0.08, 0.6, -0.3); }
    if (i % 4 === 2) s.tahta(t, 0.032, 95 + ton);
  },
  // geri sayım: tik tak üstünde sıkışan, sonra ferahlayan akış
  gerisayim({ s, t, i, a, kok, ton, dolu, nota }) {
    if (!dolu) { if (i % 2 === 0) s.tahta(t, 0.065, (i % 4 ? 84 : 91) + ton); if (i % 4 === 0) s.bas(t, kok, 0.2, 0.13); if (i === 0 || i === 10) s.kick(t, 0.34); if (nota) s.tel(t, nota, 0.065, 0.25); return; }
    if (i === 0) s.ped(t, 1.8, a, 0.022);
    if (i === 0 || i === 6 || i === 8) { s.kick(t, 0.46); s.bas(t, kok, 0.23, 0.26); }
    if (i % 2 === 0) s.marimba(t, a[(i >> 1) % 4] + 12, 0.08, i % 4 ? 0.35 : -0.35);
    if (i === 4 || i === 12) s.alkis(t, 0.28);
    if (nota) s.epiyano(t, nota, 0.1, 0.6);
  },
  // metro: raylarda düz yürüyen vuruş, durak çanı
  metro({ s, t, i, o, a, kok, dolu, nota }) {
    if (i % 4 === 0) s.kick(t, dolu ? 0.5 : 0.3);
    if (i % 2 === 0) s.bas(t, kok + (i % 8 === 6 ? 12 : 0), 0.17, 0.12);
    if (i % 4 === 2) s.tahta(t, 0.09, 84);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.24);
    if ([1, 4, 7, 10, 13].includes(i)) s.marimba(t, a[(i + o) % 4], dolu ? 0.1 : 0.06, i % 2 ? 0.4 : -0.4);
    if (i === 0 && o % 2 === 1) { s.epiyano(t, a[2] + 12, 0.11, 0.9); s.epiyano(t + 0.22, a[0] + 12, 0.1, 1.1); }
    if (dolu && nota) s.tel(t, nota, 0.08, 0.5, 0.3);
  },
  // swing: yürüyen bas ve salınan piyano
  swing({ s, t, i, o, a, kok, dolu, nota }) {
    if (i % 4 === 0) s.bas(t, kok + [0, 4, 7, 9][(i / 4 + o * 2) % 4], 0.27, 0.3);
    if (i === 4 || i === 12) { s.alkis(t, dolu ? 0.3 : 0.18); s.akor(t, a, 0.07, 0.25); }
    if (i % 4 === 0 || i % 8 === 7) s.tahta(t, 0.045, 96);
    if (i === 0 && dolu) s.kick(t, 0.36);
    if (nota) s.epiyano(t, nota, dolu ? 0.12 : 0.08, 0.5, 0.2);
    if (dolu && (i === 10 || i === 11)) s.marimba(t, a[i - 8] + 12, 0.09, -0.3);
  },
  // pompa: emme-basma; her vuruşta nefes alan kalın bas
  pompa({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 0 || i === 8) s.kick(t, dolu ? 0.55 : 0.4);
    if (i === 4 || i === 12) s.tom(t, 52 + ton, 0.24);
    if ([2, 3, 6, 10, 11, 14].includes(i)) s.bas(t, kok + (i % 4 === 3 ? 12 : 0), 0.25, 0.14);
    if (i % 4 === 2) s.akor(t, a, dolu ? 0.075 : 0.045, 0.18);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.2);
    if (dolu && nota) s.marimba(t, nota + 12, 0.1, 0.35);
  },
  // çözülme: başta seyrek buz damlaları, çözüm sonrası sıcak akış
  cozulme({ s, t, i, o, a, kok, ton, dolu, nota }) {
    if (!dolu) {
      if (i === 0) s.ped(t, 2.9, a, 0.022);
      if (i === 3 || i === 9 || i === 14) s.marimba(t, a[(i + o) % 4] + 24, 0.075, i === 9 ? 0.5 : -0.5);
      if (i === 0) s.bas(t, kok, 0.18, 1.2);
    } else {
      if (i % 2 === 0) s.tel(t, a[[0, 2, 3, 1, 2, 3, 1, 2][i / 2]], 0.12, 0.9, ((i % 8) - 4) * 0.1);
      if (i === 0 || i === 10) s.kick(t, 0.4);
      if (i === 8) s.alkis(t, 0.24);
      if (i === 0 || i === 8) s.bas(t, kok, 0.25, 0.7);
      if (nota) s.epiyano(t, nota + (ton > 0 ? 0 : 12), 0.11, 0.9);
      if (i % 4 === 2) s.marimba(t, a[(i >> 2) % 4] + 24, 0.05, 0.4);
    }
  },
  // tango: habanera bası ve keskin vurgular
  tango({ s, t, i, a, kok, dolu, nota }) {
    if (i === 0 || i === 3 || i === 4 || i === 8 || i === 11 || i === 12) s.bas(t, kok + (i === 4 || i === 12 ? 7 : 0), i % 8 === 0 ? 0.28 : 0.17, 0.22);
    if (i % 4 === 0) s.akor(t, a, dolu ? 0.08 : 0.055, 0.14);
    if (i === 14 || i === 15) s.akor(t, a, 0.07, 0.1);
    if (i === 0 || i === 8) s.kick(t, dolu ? 0.42 : 0.26);
    if (dolu && i === 12) s.alkis(t, 0.26);
    if (nota) s.tel(t, nota, dolu ? 0.14 : 0.09, 0.45, -0.25);
  },
  // mekanik: mıknatıs tıkırtısı, tahta ve tom
  mekanik({ s, t, i, o, a, kok, ton, dolu, nota }) {
    if ([0, 3, 6, 8, 11, 14].includes(i)) s.tahta(t, i % 8 === 0 ? 0.13 : 0.07, 72 + ton + (i % 3) * 5, i % 2 ? 0.4 : -0.4);
    if (i === 0 || i === 10) s.kick(t, dolu ? 0.46 : 0.3);
    if (i === 6) s.tom(t, 45 + ton, 0.2);
    if (i === 12) s.tom(t, 50 + ton, dolu ? 0.24 : 0.12);
    if (i === 0 || i === 6) s.bas(t, kok, 0.24, 0.35);
    if (i % 2 === 0 && (dolu || o % 2 === 0)) s.marimba(t, a[(i / 2) % 3], 0.08, 0);
    if (dolu && nota) s.epiyano(t, nota + 12, 0.09, 0.4);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.18);
  },
  // polka: körüklü um-pa
  polka({ s, t, i, a, kok, dolu, nota }) {
    if (i % 8 === 0) { s.bas(t, kok, 0.27, 0.2); s.kick(t, 0.34); }
    if (i % 8 === 4) { s.akor(t, a, dolu ? 0.1 : 0.07, 0.22); s.alkis(t, dolu ? 0.2 : 0.08); }
    if (i === 12) s.bas(t, kok + 7, 0.16, 0.14);
    if (nota) s.epiyano(t, nota + 12, dolu ? 0.1 : 0.07, 0.35, 0.3);
    if (dolu && i % 2 === 0) s.marimba(t, a[(i / 2) % 4] + 12, 0.06, -0.35);
    if (dolu && i % 4 === 2) s.tahta(t, 0.05, 91);
  },
  // salon: ağır, zarif tel dörtlüsü ve çan
  salon({ s, t, i, o, a, kok, dolu, nota }) {
    if (i === 0) { s.ped(t, 3.0, a, 0.016); s.bas(t, kok, 0.22, 1.1); }
    if (i % 4 === 0) a.slice(1).forEach((m, j) => s.tel(t + j * 0.045, m, i === 0 ? 0.11 : 0.07, 0.9, -0.4 + j * 0.4));
    if (nota) s.epiyano(t, nota + 12, dolu ? 0.11 : 0.075, 1.2, 0.15);
    if (dolu && i === 8) s.kick(t, 0.3);
    if (dolu && (i === 6 || i === 14)) s.tahta(t, 0.06, 88);
    if (dolu && i === 12 && o % 2 === 0) s.marimba(t, a[3] + 24, 0.08, 0.4);
  },
  // ray: tren takırtısı (iki çift vuruş) ve açık gökyüzü ezgisi
  ray({ s, t, i, a, kok, dolu, nota }) {
    if (i % 8 === 0 || i % 8 === 1) s.tom(t, 40, i % 8 === 0 ? 0.17 : 0.11);
    if (i % 8 === 4 || i % 8 === 5) s.tahta(t, i % 8 === 4 ? 0.09 : 0.055, 69);
    if (i === 0) { s.kick(t, dolu ? 0.45 : 0.28); s.akor(t, a, 0.05, 1.8); }
    if (i === 0 || i === 10) s.bas(t, kok, 0.23, 0.55);
    if ([2, 6, 9, 14].includes(i)) s.tel(t, a[(i + 1) % 4] + 12, dolu ? 0.1 : 0.07, 0.8, 0.35);
    if (nota && dolu) s.marimba(t, nota + 12, 0.11, -0.3);
    if (dolu && i === 12) s.alkis(t, 0.2);
  },
  // kule: seyrek tahta vuruşları gerilim kurar, çözümde bas oturur
  kule({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 0 || i === 7) s.tahta(t, 0.13, 67 + ton, -0.3);
    if (i === 12) s.tahta(t, 0.09, 74 + ton, 0.3);
    if (i === 0) { s.bas(t, kok, 0.24, 0.9); s.akor(t, a, 0.035, 1.6); }
    if (i === 8) s.tom(t, 43 + ton, 0.16);
    if (nota) s.tel(t, nota, dolu ? 0.12 : 0.075, 0.7, 0.2);
    if (dolu) { if (i % 8 === 0) s.kick(t, 0.44); if (i === 4 || i === 12) s.alkis(t, 0.24); if (i % 4 === 2) s.marimba(t, a[(i >> 2) % 4] + 12, 0.07, 0.35); if (i === 10) s.bas(t, kok + 7, 0.18, 0.3); }
  },
  // reggae: boşlukta vuran akor, tembel bas
  reggae({ s, t, i, a, kok, dolu, nota }) {
    if (i === 4 || i === 12) { s.akor(t, a, dolu ? 0.11 : 0.075, 0.16); s.kick(t, dolu ? 0.42 : 0.26); }
    if ([0, 3, 10, 11].includes(i)) s.bas(t, kok + (i === 10 ? 7 : 0), 0.28, i === 0 ? 0.35 : 0.18);
    if (i % 4 === 2) s.tahta(t, 0.06, 90);
    if (dolu && i === 12) s.alkis(t, 0.2);
    if (nota) s.marimba(t, nota, dolu ? 0.13 : 0.08, -0.3);
  },
  // basamak: her ölçüde tırmanan marimba dizisi
  basamak({ s, t, i, a, kok, ton, dolu }) {
    const dizi = [60, 62, 64, 65, 67, 69, 71, 72];
    if (i % 2 === 0 && (dolu || i < 8)) s.marimba(t, dizi[i / 2] + ton + (dolu ? 12 : 0), 0.09 + i * 0.003, (i - 8) * 0.06);
    if (i === 0) { s.akor(t, a, 0.05, 1.7); s.bas(t, kok, 0.25, 0.5); }
    if (i === 8) s.bas(t, kok + 7, 0.19, 0.4);
    if (i % 8 === 0) s.kick(t, dolu ? 0.46 : 0.28);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.24);
    if (dolu && i % 4 === 2) s.tel(t, a[(i >> 2) % 4], 0.07, 0.4, 0.4);
  },
  // kilit-ritmi: parçaları birbirine geçen tel ve tahta
  "kilit-ritmi"({ s, t, i, a, kok, ton, dolu, nota }) {
    if ([0, 3, 5, 8, 11, 13].includes(i)) s.tel(t, a[[0, 2, 1, 3, 2, 1][[0, 3, 5, 8, 11, 13].indexOf(i)]] + 12, dolu ? 0.12 : 0.08, 0.3, i % 2 ? 0.4 : -0.4);
    if ([2, 6, 10, 14, 15].includes(i)) s.tahta(t, i === 15 ? 0.04 : 0.07, 81 + ton, i % 4 ? 0.3 : -0.3);
    if (i === 0 || i === 6 || i === 10) s.kick(t, dolu ? 0.48 : 0.3);
    if (i === 0 || i === 3 || i === 8) s.bas(t, kok + (i === 8 ? 12 : 0), 0.23, 0.2);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.28);
    if (dolu && nota) s.epiyano(t, nota, 0.09, 0.4);
  },
  // uçuş: geniş, süzülen akorlar ve yükselen ezgi
  ucus({ s, t, i, o, a, kok, ton, dolu, nota }) {
    if (i === 0) { s.ped(t, 2.6, a, 0.024); s.bas(t, kok, 0.2, 1.2); }
    if (i % 3 === 0) s.tel(t, a[(i / 3) % 4] + (i > 8 ? 12 : 0), 0.085, 1.1, ((i % 9) - 4) * 0.12);
    if (nota) s.epiyano(t, nota + 12, dolu ? 0.1 : 0.07, 1.1, -0.2);
    if (dolu) { if (i === 0 || i === 10) s.kick(t, 0.4); if (i === 8) s.alkis(t, 0.22); if (i % 2 === 0) s.tahta(t, 0.03, 94 + ton); if (i === 14 && o % 2) s.marimba(t, a[3] + 24, 0.08, 0.5); }
  },
  // disko: dört vuruş, oktav bas
  disko({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i % 4 === 0) s.kick(t, dolu ? 0.5 : 0.3);
    if (i % 4 === 2) { s.tahta(t, dolu ? 0.1 : 0.06, 96 + ton); s.bas(t, kok + 12, 0.2, 0.14); }
    if (i % 4 === 0) s.bas(t, kok, 0.23, 0.16);
    if (i === 4 || i === 12) s.alkis(t, dolu ? 0.3 : 0.14);
    if (i === 3 || i === 10) s.akor(t, a, dolu ? 0.095 : 0.06, 0.35);
    if (dolu && nota) s.tel(t, nota + 12, 0.1, 0.35, -0.35);
  },
  // damla: ağır su damlaları ve derin bas
  damla({ s, t, i, o, a, kok, dolu, nota }) {
    if (i === 0) { s.bas(t, kok, 0.28, 1.3); s.ped(t, 3.2, a, 0.018); }
    if ([0, 5, 7, 11].includes(i)) { const n = a[(i + o) % 4] + 24; s.marimba(t, n, 0.09, i % 2 ? 0.5 : -0.5); s.marimba(t + 0.19, n, 0.04, i % 2 ? -0.5 : 0.5); }
    if (nota) s.epiyano(t, nota, dolu ? 0.1 : 0.065, 1.3, 0.1);
    if (dolu) { if (i === 8) { s.kick(t, 0.42); s.alkis(t, 0.14); } if (i === 0) s.kick(t, 0.3); if (i % 4 === 2) s.tel(t, a[(i >> 2) % 4] + 12, 0.06, 0.7, 0.3); }
  },
  // nabız: yürek atışı gibi bas, kısa ve gizemli notalar
  nabiz({ s, t, i, a, kok, ton, dolu, nota }) {
    if (i === 0 || i === 2 || i === 8 || i === 10) s.bas(t, kok, i % 8 ? 0.17 : 0.27, 0.16);
    if (i === 0 || i === 8) s.kick(t, dolu ? 0.46 : 0.3);
    if ([3, 6, 9, 12, 14].includes(i)) s.tel(t, a[i % 4] + 12, dolu ? 0.1 : 0.065, 0.25, i % 2 ? 0.45 : -0.45);
    if (i % 2 === 1 && dolu) s.tahta(t, 0.032, 98 + ton);
    if (i === 0) s.akor(t, a, 0.04, 1.4);
    if (dolu && (i === 4 || i === 12)) s.alkis(t, 0.26);
    if (nota && dolu) s.marimba(t, nota + 12, 0.08, 0);
  },
  // lobi: asansör salonu cazı, yumuşak piyano ve yürüyen bas
  lobi({ s, t, i, o, a, kok, dolu, nota }) {
    if (i % 4 === 0) s.bas(t, kok + [0, 7, 9, 5][(i / 4 + o) % 4], 0.22, 0.35);
    if (i === 0 || i === 7) s.akor(t, a, dolu ? 0.075 : 0.055, i ? 0.5 : 1.0);
    if (i % 4 === 2 || i % 8 === 7) s.tahta(t, 0.04, 93);
    if (nota) s.marimba(t, nota + 12, dolu ? 0.11 : 0.075, 0.25);
    if (dolu) { if (i === 0) s.kick(t, 0.3); if (i === 12) s.alkis(t, 0.16); if (i === 10) s.epiyano(t, a[3] + 12, 0.08, 0.8, -0.3); }
  },
};

function ezgiUret(tohum) {
  let a = tohum;
  const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 16 }, (_, i) => (i % 2 === 0 && r() < 0.62 ? 1 + Math.floor(r() * 4) : 0));
}

export function cal(id, meta, studyo, izgara) {
  const satir = PARCALAR[id];
  if (!satir) throw new Error(`${id}: müzik tanımlı değil`);
  const [bpm, ton, yol, tur, tohum] = satir;
  const s = studyo(meta.sure);
  const ezgi = ezgiUret(tohum);
  izgara(bpm, 0.1, meta.sure - 1.6, (t, i, o) => {
    const ad = yol[o % 4];
    const a = AKOR[ad].map((m) => m + ton);
    const kok = KOK[ad] + ton - 12;
    const dolu = t >= meta.cozum;
    const nota = ezgi[i] ? a[ezgi[i] - 1] + 12 : 0;
    if (OZEL[tur]) {
      OZEL[tur]({ s, t, i, o, a, kok, ton, dolu, nota });
    } else if (tur === "funk") {
      if (i === 0 || i === 8 || (dolu && (i === 4 || i === 12))) s.kick(t, dolu ? 0.5 : 0.32);
      if (i === 4 || i === 12) s.alkis(t, dolu ? 0.28 : 0.15);
      if ([0, 3, 6, 10, 11, 14].includes(i)) s.bas(t, kok + (i === 6 || i === 14 ? 12 : 0), 0.26, 0.2);
      if ([2, 7, 10].includes(i)) s.akor(t, a, dolu ? 0.085 : 0.06, i === 10 ? 0.7 : 0.3);
      if (dolu && nota) s.tel(t, nota, 0.11, 0.6, 0.4);
      if (i % 2 === 0 && t > 4) s.tahta(t, i % 4 === 2 ? 0.065 : 0.03, 91 + ton);
    } else if (tur === "marimba") {
      if (i === 0 || i === 8 || (dolu && i === 10)) s.kick(t, dolu ? 0.46 : 0.3);
      if (i === 4 || i === 12) s.alkis(t, dolu ? 0.24 : 0.1);
      if (i % 4 === 0) s.bas(t, kok + (i === 12 ? 7 : 0), 0.22, 0.28);
      if (i % 2 === 0) s.marimba(t, a[[0, 2, 1, 3, 2, 1, 3, 2][i / 2]] + 12, i % 8 === 0 ? 0.15 : 0.085, i % 4 ? 0.35 : -0.35);
      if (i === 0) s.akor(t, a, 0.045, 1.5);
      if (dolu && nota) s.tel(t, nota, 0.09, 0.7, 0.45);
      if (dolu && i % 4 === 2) s.tahta(t, 0.07, 86 + ton);
    } else if (tur === "arpej") {
      if (i % 2 === 0) s.tel(t, a[[0, 1, 2, 3, 2, 1, 3, 2][i / 2]], i % 8 === 0 ? 0.17 : 0.115, 1.2, ((i % 8) - 4) * 0.1);
      if (i === 0) { s.bas(t, kok, 0.24, 0.8); s.akor(t, a, 0.04, 1.7); }
      if (t > 4 && (i === 0 || i === 10 || (dolu && i === 8))) s.kick(t, dolu ? 0.44 : 0.26);
      if (t > meta.cozum * 0.6 && (i === 4 || i === 12)) s.alkis(t, dolu ? 0.22 : 0.1);
      if (dolu && i % 2 === 0) s.tahta(t, i % 4 === 2 ? 0.055 : 0.025, 88 + ton);
      if (dolu && nota) s.marimba(t, nota + 12, 0.085, -0.3);
    } else if (tur === "ukulele") {
      if ([0, 4, 6, 10, 12, 14].includes(i)) a.forEach((m, j) => s.tel(t + j * 0.014, m, i === 6 || i === 14 ? 0.052 : 0.082, 0.45, -0.3 + j * 0.2));
      if (i === 0 || i === 8) { s.kick(t, 0.4); s.bas(t, kok, 0.24, 0.34); }
      if (i === 6 || i === 14) s.bas(t, kok + 7, 0.17, 0.16);
      if (i === 4 || i === 12) s.alkis(t, dolu ? 0.28 : 0.18);
      if (nota && (dolu || o % 2 === 0)) s.marimba(t, nota, dolu ? 0.14 : 0.09, 0.35);
    } else if (tur === "dans") {
      if (i % 4 === 0 && (dolu || i % 8 === 0)) s.kick(t, dolu ? 0.54 : 0.34);
      if (i % 4 === 2) { s.bas(t, kok, 0.26, 0.2); s.tahta(t, dolu ? 0.095 : 0.05, 93 + ton); }
      if (i === 4 || i === 12) s.alkis(t, dolu ? 0.3 : 0.13);
      if ([3, 6, 11, 14].includes(i)) s.akor(t, a, dolu ? 0.08 : 0.05, 0.28);
      if (dolu && nota) s.marimba(t, nota, 0.12, i % 4 ? 0.4 : -0.4);
      if (!dolu && i === 0) s.ped(t, (60 / bpm) * 3.6, a, 0.02);
    } else if (tur === "bossa") {
      if (i === 0 || i === 8) { s.bas(t, kok, 0.25, 0.5); s.kick(t, dolu ? 0.34 : 0.22); }
      if (i === 6 || i === 14) s.bas(t, kok + 7, 0.18, 0.24);
      if ([0, 3, 6, 10, 13].includes(i)) a.forEach((m, j) => s.tel(t + j * 0.01, m, 0.062, 0.55, -0.35 + j * 0.2));
      if ([4, 11].includes(i)) s.tahta(t, dolu ? 0.12 : 0.07, 79 + ton);
      if (i % 2 === 0 && dolu) s.alkis(t, i % 4 === 2 ? 0.09 : 0.04);
      if (nota && (dolu || o % 2 === 1)) s.epiyano(t, nota, dolu ? 0.1 : 0.075, 0.7, 0.25);
    } else if (tur === "indie") {
      if (i % 2 === 0) s.tel(t, a[i % 4 === 0 ? 0 : 2] - (i % 8 === 0 ? 12 : 0), 0.085, 0.5, i % 4 ? 0.3 : -0.3);
      if (i === 0 || i === 7 || i === 8) s.kick(t, dolu ? 0.48 : 0.28);
      if ((i === 4 || i === 12) && t > 5) s.alkis(t, dolu ? 0.3 : 0.14);
      if (i === 0 || i === 6 || i === 10) s.bas(t, kok, 0.23, 0.3);
      if (i === 0) s.akor(t, a, 0.055, 1.4);
      if (nota && dolu) s.marimba(t, nota + 12, 0.1, 0.3);
      if (nota && !dolu && o % 2 === 1) s.epiyano(t, nota, 0.08, 0.6);
    } else {
      // vals: on altılık ızgarada 0 - 6 - 11 vurguları
      if (i === 0) { s.bas(t, kok, 0.26, 0.6); s.kick(t, dolu ? 0.32 : 0.18); }
      if (i === 6 || i === 11) a.forEach((m, j) => s.tel(t + j * 0.012, m, 0.07, 0.6, -0.3 + j * 0.2));
      if (dolu && i === 6) s.alkis(t, 0.14);
      if (nota) s.epiyano(t, nota, dolu ? 0.115 : 0.08, 1.0, 0.2);
      if (dolu && i % 4 === 2) s.marimba(t, a[(i >> 1) % 4] + 24, 0.06, -0.35);
    }
  });
  // güven etiketleri belirirken sıcak iki notalık işaret
  [[0.15, 79], [0.35, 86]].forEach(([g, n]) => s.marimba(meta.hap + g, n + ton, 0.13));
  for (const [t, olay] of meta.sesler) {
    if (olay === "basari") s.basari(t, 72 + ton);
    else if (typeof s[olay] === "function") s[olay](t);
    else throw new Error(`${id}: bilinmeyen ses olayı "${olay}"`);
  }
  const V = meta.vitrin;
  s.basari(V + 0.1, 72 + ton);
  for (let i = 0; i < 8; i++) s.marimba(V + 0.65 + i * 0.16, [72, 76, 79, 84][(i + tohum) % 4] + ton, 0.09, i % 2 ? 0.4 : -0.4);
  s.basari(V + 2.65, 77 + ton);
  s.tik(V + 4.3);
  return s.bitir();
}
