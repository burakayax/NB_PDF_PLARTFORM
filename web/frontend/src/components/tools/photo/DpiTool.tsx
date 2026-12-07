import { useEffect, useState } from "react";
import type { Language } from "../../../i18n/landing";
import { baseName, humanSize } from "../../../lib/imageEdit";
import { readPrintInfo, setJpegDpi, setPngDpi, type PrintInfo } from "../../../lib/printMeta";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips } from "./fields";

/** DPI DEĞİŞTİR / KONTROL ET — pikselleri değiştirmeden dosyanın baskı çözünürlüğünü (DPI) yazar. Kalite kaybı yok. */
export function DpiTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [dpi, setDpi] = useState(300);
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<PrintInfo | null>(null);

  useEffect(() => {
    let alive = true;
    setInfo(null);
    if (file) void file.arrayBuffer().then((b) => { if (alive) setInfo(readPrintInfo(new Uint8Array(b))); });
    return () => { alive = false; };
  }, [file]);

  const dims = info?.width && info?.height ? { w: info.width, h: info.height } : null;

  return (
    <PhotoToolShell
      toolId="resim-dpi-degistirme"
      language={language}
      multiple
      accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
      note={{ tr: "JPG ve PNG", en: "JPG and PNG" }}
      filter={(f) => /image\/(jpe?g|png)/.test(f.type) || /\.(jpe?g|png)$/i.test(f.name)}
      onFileChange={(f) => setFile(f)}
      runLabel={{ tr: "DPI'yı yaz", en: "Write DPI" }}
      busyLabel={{ tr: "Yazılıyor…", en: "Writing…" }}
      run={async (f) => {
        const b = new Uint8Array(await f!.arrayBuffer());
        const jpeg = b[0] === 0xff;
        const out = jpeg ? setJpegDpi(b, dpi) : setPngDpi(b, dpi);
        return { blob: new Blob([out as BlobPart], { type: jpeg ? "image/jpeg" : "image/png" }), filename: `${baseName(f!.name)}-${dpi}dpi.${jpeg ? "jpg" : "png"}`, note: `${dpi} DPI · ${humanSize(out.length)}` };
      }}
    >
      {() => (
        <>
          <div className="field field--full">
            <span>{tr ? "Şu anki durum" : "Current state"}</span>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[13px] text-slate-200">
              {!info ? (tr ? "Okunuyor…" : "Reading…") : (
                <>
                  <div>{tr ? "Piksel" : "Pixels"}: <b>{dims ? `${dims.w} × ${dims.h}` : "?"}</b></div>
                  <div>DPI: <b>{info.dpiX ? `${info.dpiX}` : tr ? "yazılı değil" : "not set"}</b></div>
                  {dims && <div>{tr ? `${dpi} DPI'da baskı boyutu` : `Print size at ${dpi} DPI`}: <b>{(dims.w / dpi * 2.54).toFixed(1)} × {(dims.h / dpi * 2.54).toFixed(1)} cm</b></div>}
                </>
              )}
            </div>
          </div>
          <Chips label={tr ? "Yazılacak DPI" : "DPI to write"} value={dpi} onChange={setDpi} options={[72, 96, 150, 200, 300, 600].map((n) => ({ id: n, text: String(n) }))} hint={tr ? "DPI yalnızca baskı boyutunu belirler; piksel sayısı ve görüntü kalitesi değişmez." : "DPI only sets the print size; pixel count and quality stay the same."} />
        </>
      )}
    </PhotoToolShell>
  );
}
