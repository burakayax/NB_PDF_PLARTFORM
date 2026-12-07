import { useState } from "react";
import QRCode from "qrcode";
import type { Language } from "../../../i18n/landing";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips, ColorField } from "./fields";

type Kind = "url" | "text" | "wifi" | "tel" | "mail" | "wa";

const esc = (s: string) => s.replace(/([\;,:"])/g, "\\$1");

/** QR KOD OLUŞTUR — bağlantı, metin, Wi‑Fi, telefon, e‑posta, WhatsApp. PNG ya da SVG. */
export function QrMakerTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [kind, setKind] = useState<Kind>("url");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [sec, setSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const [px, setPx] = useState(1024);
  const [svg, setSvg] = useState(false);
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");

  const payload = (): string => {
    const v = a.trim();
    switch (kind) {
      case "wifi": return `WIFI:T:${sec};S:${esc(v)};P:${esc(b)};;`;
      case "tel": return `tel:${v.replace(/\s+/g, "")}`;
      case "mail": return `mailto:${v}${b.trim() ? `?subject=${encodeURIComponent(b.trim())}` : ""}`;
      case "wa": return `https://wa.me/${v.replace(/\D+/g, "")}${b.trim() ? `?text=${encodeURIComponent(b.trim())}` : ""}`;
      case "url": return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
      default: return a;
    }
  };

  return (
    <PhotoToolShell
      toolId="qr-kod-olusturma"
      language={language}
      noFile
      runLabel={{ tr: "QR kodu oluştur", en: "Create QR code" }}
      busyLabel={{ tr: "Oluşturuluyor…", en: "Creating…" }}
      run={async () => {
        if (!a.trim()) throw new Error(tr ? "user:İçeriği doldurun." : "user:Fill in the content.");
        const opts = { errorCorrectionLevel: ecc, margin: 2, color: { dark: fg, light: bg } } as const;
        if (svg) {
          const s = await QRCode.toString(payload(), { ...opts, type: "svg" });
          return { blob: new Blob([s], { type: "image/svg+xml" }), filename: "qr-kod.svg", note: "SVG" };
        }
        const url = await QRCode.toDataURL(payload(), { ...opts, width: px });
        const blob = await (await fetch(url)).blob();
        return { blob, filename: "qr-kod.png", note: `${px} × ${px} px` };
      }}
    >
      {() => (
        <>
          <Chips label={tr ? "Ne için QR kod?" : "What is the QR for?"} value={kind} onChange={setKind} options={[
            { id: "url", text: tr ? "Web sitesi" : "Website" }, { id: "text", text: tr ? "Metin" : "Text" }, { id: "wifi", text: "Wi‑Fi" },
            { id: "tel", text: tr ? "Telefon" : "Phone" }, { id: "mail", text: tr ? "E‑posta" : "Email" }, { id: "wa", text: "WhatsApp" },
          ]} />
          {kind === "text" ? (
            <label className="field field--full"><span>{tr ? "Metin" : "Text"}</span><textarea rows={3} value={a} maxLength={900} onChange={(e) => setA(e.target.value)} /></label>
          ) : (
            <>
              <label className="field field--full">
                <span>{{ url: tr ? "Adres" : "Address", wifi: tr ? "Ağ adı" : "Network name", tel: tr ? "Telefon numarası" : "Phone number", mail: tr ? "E‑posta adresi" : "Email address", wa: tr ? "WhatsApp numarası (ülke kodlu)" : "WhatsApp number (with country code)" }[kind]}</span>
                <input value={a} onChange={(e) => setA(e.target.value)} placeholder={kind === "url" ? "ornek.com" : kind === "wa" ? "905551112233" : ""} />
              </label>
              {kind === "wifi" && (
                <>
                  <label className="field field--full"><span>{tr ? "Şifre" : "Password"}</span><input value={b} onChange={(e) => setB(e.target.value)} /></label>
                  <Chips label={tr ? "Güvenlik" : "Security"} value={sec} onChange={setSec} options={[{ id: "WPA", text: "WPA/WPA2/WPA3" }, { id: "WEP", text: "WEP" }, { id: "nopass", text: tr ? "Şifresiz" : "No password" }]} />
                </>
              )}
              {(kind === "mail" || kind === "wa") && (
                <label className="field field--full"><span>{kind === "mail" ? (tr ? "Konu (isteğe bağlı)" : "Subject (optional)") : tr ? "Hazır mesaj (isteğe bağlı)" : "Prefilled message (optional)"}</span><input value={b} onChange={(e) => setB(e.target.value)} /></label>
              )}
            </>
          )}
          <div className="field--full grid gap-4 sm:grid-cols-2">
            <ColorField label={tr ? "Kod rengi" : "Code colour"} value={fg} onChange={setFg} />
            <ColorField label={tr ? "Zemin rengi" : "Background"} value={bg} onChange={setBg} />
          </div>
          <Chips label={tr ? "Dosya" : "File"} value={svg ? "svg" : "png"} onChange={(v) => setSvg(v === "svg")} options={[{ id: "png", text: "PNG" }, { id: "svg", text: tr ? "SVG (baskıda keskin)" : "SVG (sharp in print)" }]} />
          {!svg && <Chips label={tr ? "PNG boyutu" : "PNG size"} value={px} onChange={setPx} options={[{ id: 512, text: "512" }, { id: 1024, text: "1024" }, { id: 2048, text: "2048" }]} />}
          <Chips label={tr ? "Hata düzeltme" : "Error correction"} value={ecc} onChange={setEcc} options={[{ id: "L", text: tr ? "Düşük" : "Low" }, { id: "M", text: tr ? "Orta (önerilen)" : "Medium (recommended)" }, { id: "Q", text: tr ? "Yüksek" : "High" }, { id: "H", text: tr ? "En yüksek" : "Highest" }]} hint={tr ? "Koyu zemin ya da açık kod rengi seçerseniz okunmayabilir; telefonla deneyin." : "Light code on dark may not scan; test with a phone."} />
        </>
      )}
    </PhotoToolShell>
  );
}
