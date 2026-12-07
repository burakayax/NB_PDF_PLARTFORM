import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { baseName } from "../../../lib/imageEdit";
import { canvasToBlob, drawFit, fileToCanvas, makeCanvas } from "../../../lib/imageOps";
import { mmToPx, PAPERS, withDpi, customPaper, CUSTOM_PAPER_OPTION } from "../../../lib/printMeta";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips, ColorField, LiveCanvas, Warn, SizeInput } from "./fields";

/** BASKI BOYUTU HAZIRLA — fotoğrafı seçtiğiniz kâğıt boyutuna (10×15, 13×18, A4…) ve 300 DPI'a getirir. */
export function PrintSizeTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [paper, setPaper] = useState("10x15");
  const [dpi, setDpi] = useState(300);
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [bg, setBg] = useState("#ffffff");
  const [orient, setOrient] = useState<"auto" | "portrait" | "landscape">("auto");
  const [cw, setCw] = useState(150);
  const [chh, setChh] = useState(200);
  const p = paper === "custom" ? customPaper(cw, chh) : PAPERS.find((x) => x.id === paper)!;

  const dimsFor = (iw: number, ih: number) => {
    const land = orient === "auto" ? iw >= ih : orient === "landscape";
    const w = land ? Math.max(p.w, p.h) : Math.min(p.w, p.h), h = land ? Math.min(p.w, p.h) : Math.max(p.w, p.h);
    return { w, h };
  };

  return (
    <PhotoToolShell
      toolId="fotograf-baski-boyutu"
      language={language}
      multiple
      hidePreview
      runLabel={{ tr: "Baskıya hazırla", en: "Prepare for print" }}
      busyLabel={{ tr: "Hazırlanıyor…", en: "Preparing…" }}
      run={async (file) => {
        const src = await fileToCanvas(file!, 9000);
        const d = dimsFor(src.width, src.height);
        const W = mmToPx(d.w, dpi), H = mmToPx(d.h, dpi);
        const { c, ctx } = makeCanvas(W, H);
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        drawFit(ctx, src, src.width, src.height, 0, 0, W, H, fit);
        const blob = await withDpi(await canvasToBlob(c, "image/jpeg", 0.95, bg), dpi);
        return { blob, filename: `${baseName(file!.name)}-${p.id}-${dpi}dpi.jpg`, note: `${d.w / 10} × ${d.h / 10} cm · ${W} × ${H} px · ${dpi} DPI` };
      }}
    >
      {(ctx) => (
        <>
          <Chips label={tr ? "Kâğıt boyutu" : "Paper size"} value={paper} onChange={setPaper} options={[...PAPERS.map((x) => ({ id: x.id, text: tr ? x.tr : x.en })), { id: CUSTOM_PAPER_OPTION.id, text: tr ? CUSTOM_PAPER_OPTION.tr : CUSTOM_PAPER_OPTION.en }]} />
          {paper === "custom" && <SizeInput tr={tr} wMm={cw} hMm={chh} onChange={(w, h) => { setCw(w); setChh(h); }} />}
          <Chips label={tr ? "Yön" : "Orientation"} value={orient} onChange={setOrient} options={[{ id: "auto", text: tr ? "Fotoğrafa göre" : "Match photo" }, { id: "portrait", text: tr ? "Dikey" : "Portrait" }, { id: "landscape", text: tr ? "Yatay" : "Landscape" }]} />
          <Chips label={tr ? "Fotoğraf nasıl otursun?" : "How should the photo fit?"} value={fit} onChange={setFit} options={[{ id: "cover", text: tr ? "Kâğıdı doldur (kenarlar kesilebilir)" : "Fill paper (edges may be cut)" }, { id: "contain", text: tr ? "Tamamı görünsün (boşluk kalır)" : "Show all (leaves margins)" }]} />
          <Chips label={tr ? "Baskı kalitesi" : "Print quality"} value={dpi} onChange={setDpi} options={[{ id: 300, text: tr ? "300 DPI (önerilen)" : "300 DPI (recommended)" }, { id: 200, text: "200 DPI" }, { id: 150, text: "150 DPI" }]} />
          {fit === "contain" && <div className="field--full"><ColorField label={tr ? "Boşluk rengi" : "Margin colour"} value={bg} onChange={setBg} /></div>}
          {ctx.previewUrl && ctx.dims && (() => {
            const d = dimsFor(ctx.dims.w, ctx.dims.h);
            const need = { w: mmToPx(d.w, dpi), h: mmToPx(d.h, dpi) };
            const low = fit === "cover" ? ctx.dims.w < need.w * 0.75 && ctx.dims.h < need.h * 0.75 : Math.min(ctx.dims.w / need.w, ctx.dims.h / need.h) < 0.75;
            return (
              <div className="field field--full">
                <span>{tr ? "Önizleme" : "Preview"} — {d.w / 10} × {d.h / 10} cm</span>
                <LiveCanvas url={ctx.previewUrl} maxSide={520} draw={(c, _w, _h, img) => {
                  const k = 520 / Math.max(d.w, d.h);
                  c.canvas.width = Math.round(d.w * k); c.canvas.height = Math.round(d.h * k);
                  c.fillStyle = bg; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
                  drawFit(c, img, img.naturalWidth, img.naturalHeight, 0, 0, c.canvas.width, c.canvas.height, fit);
                }} />
                {low && <Warn>{tr ? `Bu fotoğraf (${ctx.dims.w}×${ctx.dims.h} px) bu boyutta ${dpi} DPI için küçük; baskı hafif bulanık çıkabilir.` : `This photo (${ctx.dims.w}×${ctx.dims.h} px) is small for ${dpi} DPI at this size; the print may look soft.`}</Warn>}
              </div>
            );
          })()}
        </>
      )}
    </PhotoToolShell>
  );
}
