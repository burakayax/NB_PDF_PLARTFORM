import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { encodeGif } from "../../../lib/gifEncoder";
import { drawFit, fileToCanvas, makeCanvas } from "../../../lib/imageOps";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips, ColorField, Slider } from "./fields";

/** GIF OLUŞTUR — birkaç fotoğraftan döngülü animasyonlu GIF. */
export function GifMakerTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [delay, setDelay] = useState(600);
  const [side, setSide] = useState(480);
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [bg, setBg] = useState("#000000");

  return (
    <PhotoToolShell
      toolId="fotograftan-gif-yapma"
      language={language}
      multiple
      combine
      note={{ tr: "2–30 fotoğraf · sıra, eklediğiniz sıradır", en: "2–30 photos · order is the order you add them" }}
      runLabel={{ tr: "GIF oluştur", en: "Create GIF" }}
      busyLabel={{ tr: "Oluşturuluyor…", en: "Creating…" }}
      run={async (_f, ctx) => {
        const files = ctx.files.slice(0, 30);
        if (files.length < 2) throw new Error(tr ? "user:GIF için en az 2 fotoğraf ekleyin." : "user:Add at least 2 photos for a GIF.");
        const first = await fileToCanvas(files[0]!, 2000);
        const asp = first.width / first.height;
        const W = asp >= 1 ? side : Math.round(side * asp), H = asp >= 1 ? Math.round(side / asp) : side;
        const frames: ImageData[] = [];
        for (const f of files) {
          const src = f === files[0] ? first : await fileToCanvas(f, 2000);
          const { ctx: g } = makeCanvas(W, H);
          g.fillStyle = bg; g.fillRect(0, 0, W, H);
          drawFit(g, src, src.width, src.height, 0, 0, W, H, fit);
          frames.push(g.getImageData(0, 0, W, H));
        }
        const bytes = encodeGif(frames, delay);
        return { blob: new Blob([bytes as BlobPart], { type: "image/gif" }), filename: "animasyon.gif", note: `${files.length} ${tr ? "kare" : "frames"} · ${W} × ${H} px` };
      }}
    >
      {() => (
        <>
          <div className="field--full grid gap-4 sm:grid-cols-2">
            <Slider label={tr ? "Her kare ne kadar kalsın" : "Time per frame"} value={delay} min={100} max={3000} step={100} unit=" ms" onChange={setDelay} />
            <Chips label={tr ? "Boyut (uzun kenar)" : "Size (long side)"} value={side} onChange={setSide} options={[{ id: 320, text: "320" }, { id: 480, text: "480" }, { id: 640, text: "640" }, { id: 800, text: "800" }]} hint={tr ? "Büyük boyut = büyük dosya." : "Larger size = larger file."} />
          </div>
          <Chips label={tr ? "Kareler nasıl otursun?" : "How frames fit"} value={fit} onChange={setFit} options={[{ id: "cover", text: tr ? "Kırpıp doldur" : "Fill (crop)" }, { id: "contain", text: tr ? "Tamamı görünsün" : "Show all" }]} />
          {fit === "contain" && <div className="field--full"><ColorField label={tr ? "Boşluk rengi" : "Padding colour"} value={bg} onChange={setBg} /></div>}
          <p className="field--full text-[12px] text-slate-400">{tr ? "GIF 256 renkle sınırlıdır; fotoğraflarda hafif renk geçiş izi görülebilir." : "GIF is limited to 256 colours; photos may show slight banding."}</p>
        </>
      )}
    </PhotoToolShell>
  );
}
