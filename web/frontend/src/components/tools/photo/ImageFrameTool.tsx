import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { baseName, resolveOutFormat } from "../../../lib/imageEdit";
import { buildFrame, canvasToBlob, fileToCanvas, type FrameStyle } from "../../../lib/imageOps";
import { extForFormat } from "../../../lib/imageCompress";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips, ColorField, LiveCanvas, Slider } from "./fields";

/** ÇERÇEVE VE KENARLIK EKLE — düz, polaroid, çift, yuvarlak köşe, gölgeli. */
export function ImageFrameTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [style, setStyle] = useState<FrameStyle>("plain");
  const [thick, setThick] = useState(4);
  const [color, setColor] = useState("#ffffff");
  const [inner, setInner] = useState("#111827");

  return (
    <PhotoToolShell
      toolId="resme-cerceve-ekleme"
      language={language}
      hidePreview
      runLabel={{ tr: "Çerçeveyi ekle", en: "Add frame" }}
      busyLabel={{ tr: "Ekleniyor…", en: "Adding…" }}
      run={async (file) => {
        const c = buildFrame(await fileToCanvas(file!), { style, thicknessPct: thick, color, inner });
        // Yuvarlak köşe şeffaflık ister → PNG; diğerleri JPG.
        const fmt = style === "rounded" ? "image/png" : resolveOutFormat("auto", file!);
        return { blob: await canvasToBlob(c, fmt, 0.95, color), filename: `${baseName(file!.name)}-cerceveli.${extForFormat(fmt)}`, note: `${c.width} × ${c.height} px` };
      }}
    >
      {(ctx) => (
        <>
          {ctx.previewUrl && (
            <div className="field field--full">
              <span>{tr ? "Önizleme" : "Preview"}</span>
              <LiveCanvas
                url={ctx.previewUrl}
                maxSide={520}
                draw={(c, w, h, img) => {
                  const src = document.createElement("canvas");
                  src.width = w; src.height = h;
                  src.getContext("2d")!.drawImage(img, 0, 0, w, h);
                  const f = buildFrame(src, { style, thicknessPct: thick, color, inner });
                  c.canvas.width = f.width; c.canvas.height = f.height;
                  c.drawImage(f, 0, 0);
                }}
              />
            </div>
          )}
          <Chips
            label={tr ? "Çerçeve türü" : "Frame style"}
            value={style}
            onChange={setStyle}
            options={[
              { id: "plain", text: tr ? "Düz kenarlık" : "Plain border" },
              { id: "polaroid", text: "Polaroid" },
              { id: "double", text: tr ? "Çift çizgili" : "Double" },
              { id: "rounded", text: tr ? "Yuvarlak köşe" : "Rounded" },
              { id: "shadow", text: tr ? "Gölgeli" : "Shadow" },
            ]}
          />
          <div className="field--full grid gap-4 sm:grid-cols-2">
            <Slider label={tr ? "Kalınlık" : "Thickness"} value={thick} min={1} max={15} unit="%" onChange={setThick} />
            <ColorField label={tr ? "Çerçeve rengi" : "Frame colour"} value={color} onChange={setColor} />
            {style === "double" && <ColorField label={tr ? "Dış çizgi rengi" : "Outer line colour"} value={inner} onChange={setInner} />}
          </div>
        </>
      )}
    </PhotoToolShell>
  );
}
