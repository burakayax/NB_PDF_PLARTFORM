/**
 * Executes iyzico Checkout Form initialization HTML (form auto-submit / script bootstrap).
 */

import { CARD_BRANDS } from "../components/common/cardBrands";

/** Tam ekran kaplama içinde PayTR ödeme sayfasını iframe olarak açar (kapatma düğmesiyle). */
export function openPaytrFrame(url: string): void {
  document.getElementById("paytr-frame-overlay")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "paytr-frame-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column;";
  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;background:#0f172a;";
  const en = !/^tr/i.test(document.documentElement.lang || navigator.language || "tr");
  const label = document.createElement("span");
  label.textContent = en
    ? "Secure payment — processed by PayTR (licensed payment institution)"
    : "Güvenli ödeme — ödemeniz PayTR altyapısında işlenir";
  label.style.cssText = "color:#e2e8f0;font-size:13px;line-height:1.3;";
  const logo = document.createElement("img");
  logo.src = "/paytr-logo-white.svg";
  logo.alt = "PayTR";
  logo.style.cssText = "height:18px;width:auto;flex:none;";
  const brand = document.createElement("div");
  brand.style.cssText = "display:flex;align-items:center;gap:10px;min-width:0;";
  brand.append(logo, label);
  bar.appendChild(brand);
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Kapat / Close";
  close.style.cssText = "color:#fff;background:transparent;border:1px solid #475569;border-radius:8px;padding:6px 12px;font-size:13px;cursor:pointer;";
  close.addEventListener("click", () => overlay.remove());
  bar.appendChild(close);
  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = "PayTR";
  frame.setAttribute("allow", "payment");
  frame.style.cssText = "flex:1;width:100%;border:0;background:#fff;";
  const note = document.createElement("div");
  note.textContent = en
    ? "Your card details are processed by PayTR and are not shared with us."
    : "Kart bilgileriniz PayTR tarafından işlenir, bizimle paylaşılmaz.";
  note.style.cssText = "padding:8px 12px;background:#0f172a;color:#cbd5e1;font-size:12px;text-align:center;line-height:1.3;";
  const cards = document.createElement("div");
  cards.style.cssText = "display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:6px;";
  for (const card of CARD_BRANDS) {
    const chip = document.createElement("span");
    chip.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:37px;height:24px;background:#fff;border-radius:4px;";
    const img = document.createElement("img");
    img.src = card.src;
    img.alt = card.name;
    const h = Math.round(24 * card.scale);
    img.style.cssText = `height:${h}px;width:${Math.round(h * card.ratio)}px;`;
    chip.appendChild(img);
    cards.appendChild(chip);
  }
  note.appendChild(cards);
  overlay.append(bar, frame, note);
  document.body.appendChild(overlay);
}

export function launchIyzicoCheckout(r: {
  checkoutFormContent: string;
  paymentPageUrl?: string | null;
}): void {
  if (r.paymentPageUrl) {
    // PayTR iFrame API'sinin standart kullanımı: ödeme sayfası bizim sayfamızda iframe içinde açılır.
    // Tam sayfa yönlendirmede tarayıcı otomatik kart doldurma sayfayı geçersiz kılabiliyordu.
    if (/^https:\/\/www\.paytr\.com\//.test(r.paymentPageUrl)) {
      openPaytrFrame(r.paymentPageUrl);
      return;
    }
    window.location.href = r.paymentPageUrl;
    return;
  }
  const wrap = document.createElement("div");
  wrap.innerHTML = r.checkoutFormContent;
  document.body.appendChild(wrap);
  const form = wrap.querySelector("form");
  if (form instanceof HTMLFormElement) {
    form.submit();
    return;
  }
  wrap.querySelectorAll("script").forEach((s) => {
    const clone = document.createElement("script");
    clone.textContent = s.textContent;
    document.body.appendChild(clone);
  });
}
