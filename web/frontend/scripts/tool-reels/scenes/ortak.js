/*
 * El yapımı sahnelerin ORTAK TESİSATI: yalnız matematik ve üç küçük yardımcı (altyazı akışı, güvenlik hapları,
 * kapanıştaki sayaç / çağrı / adres yazımı). Görünüm, yerleşim, hareket ve hikâye sahne dosyasındadır;
 * burada hiçbir şey çizilmez. (KIT'in aksine hazır çerçeve, başlık yeri ya da kapanış kartı YOKTUR.)
 */
window.ORTAK = (() => {
  const $ = (id) => document.getElementById(id);
  const kis = (x) => Math.max(0, Math.min(1, x));
  const gec = (t, a, b) => kis((t - a) / (b - a));
  const yum = (p) => 1 - (1 - p) ** 3;
  const yum2 = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  const yay = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(10 * p));
  const ara = (a, b, p) => a + (b - a) * p;
  const tohum = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /** Altyazı akışı: liste [[baş, son, html]...]; fx = giriş hareketi. Son kayıt kapanışa kadar kalır. */
  function altyazi(t, liste, el, fx = "alt") {
    const m = liste.find(([a, b]) => t >= a && t < b);
    if (!m) { el.style.opacity = 0; return; }
    if (el.dataset.a !== String(m[0])) { el.innerHTML = m[2]; el.dataset.a = String(m[0]); }
    const p = yay(gec(t, m[0], m[0] + 0.7)), c = gec(m[1] - t, 0, 0.22);
    const g = { alt: [0, (1 - p) * 70, 1], sol: [(p - 1) * 140, 0, 1], sag: [(1 - p) * 140, 0, 1], ust: [0, (p - 1) * 70, 1], buyu: [0, 0, 0.82 + 0.18 * p] }[fx];
    el.style.opacity = kis(p * 2) * c;
    el.style.transform = `translate(${g[0]}px, ${g[1]}px) scale(${g[2]})`;
  }

  /** Güvenlik hapları: kökün çocukları sırayla yaylanarak gelir, süzülür, bitişte söner. */
  function hapCiz(t, kok, bas, bit) {
    [...kok.children].forEach((el, i) => {
      const x = t - bas - i * 0.6;
      el.style.opacity = kis(x / 0.15) * kis((bit - t) / 0.25);
      el.style.transform = `scale(${yay(kis(x / 0.8))}) translateY(${Math.sin(t * 2 + i * 2) * 9}px)`;
    });
  }

  /** Kapanış: araç sayısı sayacı, çağrı hapı, bağlantı satırı ve yazılarak gelen adres. x = vitrin zamanı. */
  function vitrinOrtak(x, sayacBas = 0.3) {
    const say = $("vSay");
    if (say) say.textContent = Math.round(window.ARAC_SAYISI * yum(kis((x - sayacBas) / 1.3)));
    const cta = $("vCta");
    if (cta) {
      cta.style.opacity = kis((x - 2.6) / 0.15);
      cta.style.transform = `scale(${yay(kis((x - 2.6) / 0.8)) * (1 + (x > 3.4 ? 0.035 * Math.max(0, Math.sin((x - 3.4) * 5)) : 0))})`;
    }
    const gir = (id, a, dy) => { const e = $(id); if (!e) return; const p = yum(kis((x - a) / 0.5)); e.style.opacity = p; e.style.transform = `translateY(${(1 - p) * dy}px)`; };
    gir("vAdres", 3.0, 70);
    if ($("vBag")) { $("vBag").textContent = window.BAGLANTI || ""; gir("vBag", 3.6, 24); }
    if ($("vAdres")) {
      const metin = "pdfplatform.app";
      $("vAdres").textContent = metin.slice(0, Math.round(metin.length * kis((x - 3.25) / 1.0))) + (x < 4.6 && Math.floor(x * 3.5) % 2 === 0 ? "|" : "");
    }
  }

  return { $, kis, gec, yum, yum2, yay, ara, tohum, altyazi, hapCiz, vitrinOrtak };
})();
