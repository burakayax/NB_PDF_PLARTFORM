import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { baseName, drawWatermark, loadLogo, type WmPosition } from "../../../lib/imageEdit";
import { canvasToBlob, fileToCanvas } from "../../../lib/imageOps";
import { extForFormat, type OutputFormat } from "../../../lib/imageCompress";
import { PhotoToolShell } from "./PhotoToolShell";
import { Collapsible } from "../../common/Collapsible";
import { Chips, ColorField, Slider, Warn } from "./fields";

/** TOPLU GÖRSEL İŞLEME — yüzlerce fotoğrafı aynı anda küçült, türünü değiştir, filigran ekle; ZIP olarak indir. */
export function BatchImageTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [maxSide, setMaxSide] = useState(2048);
  const [fmt, setFmt] = useState<OutputFormat>("image/jpeg");
  const quality = 100; // her zaman en iyi kalite
  const [wm, setWm] = useState("");
  const [kind, setKind] = useState<"text" | "logo">("text");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoName, setLogoName] = useState("");
  const [logoPct, setLogoPct] = useState(16);
  const [pos, setPos] = useState<WmPosition>("br");
  const [wmSize, setWmSize] = useState(5);
  const [wmOpacity, setWmOpacity] = useState(55);
  const [wmColor, setWmColor] = useState("#ffffff");
  const [suffix, setSuffix] = useState("");

  return (
    <PhotoToolShell
      toolId="toplu-resim-boyutlandirma"
      language={language}
      multiple
      hidePreview
      note={{ tr: "Çok sayıda görsel ekleyebilirsiniz · hepsi cihazınızda işlenir", en: "Add as many images as you like · all processed on your device" }}
      runLabel={{ tr: "Hepsini işle (ZIP)", en: "Process all (ZIP)" }}
      busyLabel={{ tr: "İşleniyor…", en: "Processing…" }}
      run={async (file) => {
        const c = await fileToCanvas(file!, maxSide || undefined);
        const hasWm = kind === "logo" ? !!logo : !!wm.trim();
        if (hasWm) drawWatermark(c.getContext("2d")!, c.width, c.height, { text: wm, color: wmColor, opacity: wmOpacity / 100, sizePct: wmSize, angle: pos === "tile" ? -30 : 0, position: pos, logo: kind === "logo" ? logo : null, logoPct });
        const blob = await canvasToBlob(c, fmt, quality / 100);
        return { blob, filename: `${baseName(file!.name)}${suffix}.${extForFormat(fmt)}` };
      }}
    >
      {(ctx) => (
        <>
          <p className="field--full text-[13px] text-slate-300">{tr ? `${ctx.files.length} görsel hazır.` : `${ctx.files.length} image(s) ready.`}</p>
          <Chips label={tr ? "En uzun kenar" : "Longest side"} value={maxSide} onChange={setMaxSide} options={[{ id: 0, text: tr ? "Olduğu gibi" : "Keep" }, { id: 1024, text: "1024" }, { id: 1600, text: "1600" }, { id: 2048, text: "2048" }, { id: 3000, text: "3000" }]} hint={tr ? "Piksel cinsinden; küçük görseller büyütülmez." : "In pixels; small images are not enlarged."} />
          <Chips label={tr ? "Dosya türü" : "File type"} value={fmt} onChange={setFmt} options={[{ id: "image/jpeg", text: "JPG" }, { id: "image/png", text: "PNG" }, { id: "image/webp", text: "WebP" }]} />
          <div className="field--full">
            <Collapsible
              title={tr ? "Filigran (isteğe bağlı): yazı ya da logo" : "Watermark (optional): text or logo"}
              summary={kind === "logo" ? (logo ? `Logo · ${logoName}` : tr ? "Logo seçilmedi" : "No logo chosen") : wm.trim() ? wm : tr ? "Yok" : "None"}
            >
              <div className="grid gap-4">
                <Chips
                  label={tr ? "Filigran türü" : "Watermark type"}
                  value={kind}
                  onChange={setKind}
                  options={[{ id: "text", text: tr ? "Yazı" : "Text" }, { id: "logo", text: "Logo" }]}
                />
                {kind === "text" ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="field"><span>{tr ? "Filigran yazısı" : "Watermark text"}</span><input value={wm} onChange={(e) => setWm(e.target.value)} maxLength={60} placeholder={tr ? "© Adınız" : "© Your name"} /></label>
                    <ColorField label={tr ? "Yazı rengi" : "Text colour"} value={wmColor} onChange={setWmColor} />
                    <Slider label={tr ? "Yazı boyutu" : "Text size"} value={wmSize} min={2} max={20} unit="%" onChange={setWmSize} />
                  </div>
                ) : (
                  <div className="field">
                    <span>{tr ? "Logo dosyası" : "Logo file"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,.heic,.heif"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try { setLogo(await loadLogo(f)); setLogoName(f.name); } catch { setLogo(null); setLogoName(""); }
                      }}
                    />
                    <Slider label={tr ? "Logo boyutu" : "Logo size"} value={logoPct} min={4} max={50} unit="%" onChange={setLogoPct} />
                  </div>
                )}
                <Chips
                  label={tr ? "Nerede dursun?" : "Where should it go?"}
                  value={pos}
                  onChange={setPos}
                  options={[
                    { id: "br", text: tr ? "Sağ alt" : "Bottom right" },
                    { id: "bl", text: tr ? "Sol alt" : "Bottom left" },
                    { id: "mc", text: tr ? "Orta" : "Centre" },
                    { id: "tr", text: tr ? "Sağ üst" : "Top right" },
                    { id: "tl", text: tr ? "Sol üst" : "Top left" },
                    { id: "tile", text: tr ? "Tüm görsele tekrarla" : "Repeat across image" },
                  ]}
                />
                <Slider label={tr ? "Saydamlık" : "Opacity"} value={wmOpacity} min={10} max={100} unit="%" onChange={setWmOpacity} />
              </div>
            </Collapsible>
          </div>
          <label className="field field--full"><span>{tr ? "Dosya adı eki (isteğe bağlı)" : "File name suffix (optional)"}</span><input value={suffix} onChange={(e) => setSuffix(e.target.value)} placeholder="-kucuk" maxLength={20} /></label>
          <Warn>{tr ? "Toplu işlemde görseller yeniden kaydedilir; kamera ve konum (EXIF) bilgileri dosyada kalmaz. Orijinallerinizi saklayın." : "Images are re-saved in batch mode; camera and location (EXIF) data is not kept. Keep your originals."}</Warn>
        </>
      )}
    </PhotoToolShell>
  );
}
