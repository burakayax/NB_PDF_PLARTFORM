import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { baseName } from "../../../lib/imageEdit";
import { convertToTarget, type ConvertTargetId } from "../../../lib/imageFormats";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips } from "./fields";

/**
 * UZANTI DEĞİŞTİR — görselin türünü değiştirir: JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, ICO.
 * Girdi: bunların hepsi + HEIC (iPhone), SVG. Kalite her zaman en yüksektir (kullanıcıya sorulmaz).
 * Şeffaf yerler JPG ve BMP'de beyaz olur. Birden çok dosya eklenirse hepsi çevrilir, ZIP olarak iner.
 */
export function ImageConvertTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [target, setTarget] = useState<ConvertTargetId>("jpg");

  return (
    <PhotoToolShell
      toolId="resim-donusturucu"
      language={language}
      multiple
      accept="image/*,.heic,.heif,.tif,.tiff,.svg,.avif,.ico,.bmp"
      note={{
        tr: "JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, SVG, ICO, HEIC · birden çok dosya olur",
        en: "JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, SVG, ICO, HEIC · multiple files allowed",
      }}
      runLabel={{ tr: "Dönüştür", en: "Convert" }}
      busyLabel={{ tr: "Dönüştürülüyor…", en: "Converting…" }}
      run={async (file) => {
        const r = await convertToTarget(file!, target, "#ffffff");
        return { blob: r.blob, filename: `${baseName(file!.name)}.${r.ext}`, note: `${r.width} × ${r.height} px` };
      }}
    >
      {() => (
        <Chips
          label={tr ? "Neye çevirmek istersin?" : "What do you want to convert to?"}
          value={target}
          onChange={setTarget}
          options={[
            { id: "jpg" as ConvertTargetId, text: "JPG", hint: tr ? "Her yerde açılır" : "Opens everywhere" },
            { id: "png" as ConvertTargetId, text: "PNG", hint: tr ? "Şeffaflığı korur" : "Keeps transparency" },
            { id: "webp" as ConvertTargetId, text: "WebP", hint: tr ? "Web için küçük dosya" : "Small file for the web" },
            { id: "avif" as ConvertTargetId, text: "AVIF", hint: tr ? "En küçük dosya" : "Smallest file" },
            { id: "gif" as ConvertTargetId, text: "GIF", hint: tr ? "256 renk, basit görseller" : "256 colours, simple images" },
            { id: "bmp" as ConvertTargetId, text: "BMP", hint: tr ? "Eski programlar, büyük dosya" : "Old programs, large file" },
            { id: "tiff" as ConvertTargetId, text: "TIFF", hint: tr ? "Baskı ve arşiv, büyük dosya" : "Print and archive, large file" },
            { id: "ico" as ConvertTargetId, text: "ICO", hint: tr ? "Windows ve site simgesi" : "Windows and website icon" },
          ]}
          hint={tr ? "Görüntü her zaman en yüksek kalitede kaydedilir. Şeffaf yerler JPG ve BMP'de beyaz olur." : "Images are always saved at the highest quality. Transparent areas turn white in JPG and BMP."}
        />
      )}
    </PhotoToolShell>
  );
}
