import { useEffect, useRef, useState } from "react";
import type { Language } from "../../../i18n/landing";
import { Collapsible } from "../../common/Collapsible";
import {
  aspectValue,
  baseName,
  clampRect,
  cropImage,
  fitAspectRect,
  resolveOutFormat,
  type AspectId,
  type Rect,
} from "../../../lib/imageEdit";
import { PhotoToolShell } from "./PhotoToolShell";
import { Chips } from "./fields";
import { FormatFields, type FormatChoice } from "./fields";

const ASPECTS: { id: AspectId; tr: string; en: string }[] = [
  { id: "free", tr: "Serbest", en: "Free" },
  { id: "orig", tr: "Orijinal oran", en: "Original" },
  { id: "1:1", tr: "Kare 1:1", en: "Square 1:1" },
  { id: "4:5", tr: "Instagram 4:5", en: "Instagram 4:5" },
  { id: "9:16", tr: "Hikâye 9:16", en: "Story 9:16" },
  { id: "16:9", tr: "Geniş 16:9", en: "Wide 16:9" },
  { id: "3:2", tr: "Fotoğraf 3:2", en: "Photo 3:2" },
  { id: "2:3", tr: "Dikey 2:3", en: "Portrait 2:3" },
  { id: "4:3", tr: "4:3", en: "4:3" },
  { id: "3:4", tr: "3:4", en: "3:4" },
  { id: "5:7", tr: "Vesikalık 5:7", en: "Passport 5:7" },
];

type Drag = { mode: "move" | "nw" | "ne" | "sw" | "se"; startX: number; startY: number; orig: Rect };

/**
 * GÖRSEL KIRP — çerçeveyi sürükleyip köşelerinden büyütün; hazır oranlar.
 * Çerçeve kaynak piksel koordinatındadır; ekranda ölçeklenerek gösterilir.
 */
export function ImageCropTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [aspectId, setAspectId] = useState<AspectId>("free");
  const [cRw, setCRw] = useState("15");
  const [cRh, setCRh] = useState("21");
  const [rect, setRect] = useState<Rect | null>(null);
  const [src, setSrc] = useState<{ w: number; h: number } | null>(null);
  const [format, setFormat] = useState<FormatChoice>("auto");
  const quality = 100; // kullanıcıya sorulmaz: her zaman en iyi kalite
  const [background, setBackground] = useState("#ffffff");
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<Drag | null>(null);

  const num = (t: string) => { const n = Number(t.replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : null; };
  const customAspect = num(cRw) && num(cRh) ? num(cRw)! / num(cRh)! : null;
  const aspect = src ? (aspectId === "custom" ? customAspect : aspectValue(aspectId, src.w, src.h)) : null;

  // Oran değişince çerçeveyi o orana oturt.
  useEffect(() => {
    if (!src) return;
    setRect(fitAspectRect(aspect, src.w, src.h));
  }, [aspectId, src]); // eslint-disable-line react-hooks/exhaustive-deps

  const scale = () => (imgRef.current && src ? imgRef.current.clientWidth / src.w : 1);

  const onDown = (mode: Drag["mode"]) => (e: React.PointerEvent) => {
    if (!rect) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { mode, startX: e.clientX, startY: e.clientY, orig: rect };
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !src) return;
    const k = scale();
    const dx = (e.clientX - d.startX) / k;
    const dy = (e.clientY - d.startY) / k;
    const o = d.orig;
    if (d.mode === "move") {
      setRect(clampRect({ ...o, x: o.x + dx, y: o.y + dy }, src.w, src.h));
      return;
    }
    // Köşe: karşı köşe sabit kalır.
    const fixedX = d.mode === "nw" || d.mode === "sw" ? o.x + o.w : o.x;
    const fixedY = d.mode === "nw" || d.mode === "ne" ? o.y + o.h : o.y;
    const movX = Math.min(src.w, Math.max(0, (d.mode === "nw" || d.mode === "sw" ? o.x : o.x + o.w) + dx));
    const movY = Math.min(src.h, Math.max(0, (d.mode === "nw" || d.mode === "ne" ? o.y : o.y + o.h) + dy));
    let w = Math.max(8, Math.abs(movX - fixedX));
    let h = Math.max(8, Math.abs(movY - fixedY));
    if (aspect) {
      // Oran kilitli: geniş kenara göre yüksekliği hesapla; görsele sığmıyorsa küçült.
      h = w / aspect;
      const maxW = d.mode === "nw" || d.mode === "sw" ? fixedX : src.w - fixedX;
      const maxH = d.mode === "nw" || d.mode === "ne" ? fixedY : src.h - fixedY;
      if (w > maxW) { w = maxW; h = w / aspect; }
      if (h > maxH) { h = maxH; w = h * aspect; }
    }
    const x = d.mode === "nw" || d.mode === "sw" ? fixedX - w : fixedX;
    const y = d.mode === "nw" || d.mode === "ne" ? fixedY - h : fixedY;
    setRect(clampRect({ x, y, w, h }, src.w, src.h));
  };

  const onUp = () => { drag.current = null; };

  const handle = "absolute h-4 w-4 rounded-full border-2 border-white bg-cyan-500 shadow touch-none";

  return (
    <PhotoToolShell
      toolId="fotograf-kirpma"
      language={language}
      hidePreview
      onFileChange={(_f, d) => { setSrc(d); if (!d) setRect(null); }}
      runLabel={{ tr: "Kırp", en: "Crop" }}
      busyLabel={{ tr: "Kırpılıyor…", en: "Cropping…" }}
      run={async (file) => {
        if (!rect) throw new Error(tr ? "user:Kırpılacak alan seçilmedi." : "user:No crop area selected.");
        const out = resolveOutFormat(format, file!);
        const r = await cropImage(file!, rect, { format: out, quality: quality / 100, background });
        return { blob: r.blob, filename: `${baseName(file!.name)}-kirpilmis.${r.ext}`, note: `${r.width} × ${r.height} px` };
      }}
    >
      {(ctx) => (
        <>
          <Chips
            label={tr ? "Hangi oranda kırpalım?" : "Which proportion?"}
            value={aspectId}
            onChange={setAspectId}
            options={[...ASPECTS.map((a) => ({ id: a.id, text: tr ? a.tr : a.en })), { id: "custom" as AspectId, text: tr ? "Kendi oranım" : "My own ratio" }]}
          />
          {aspectId === "custom" && (
            <div className="field field--full">
              <span>{tr ? "Kendi oranınız (genişlik : yükseklik)" : "Your own ratio (width : height)"}</span>
              <div className="flex items-center gap-3">
                <input className="max-w-[120px]" inputMode="decimal" value={cRw} onChange={(e) => setCRw(e.target.value)} />
                <span className="text-slate-400" aria-hidden>:</span>
                <input className="max-w-[120px]" inputMode="decimal" value={cRh} onChange={(e) => setCRh(e.target.value)} />
              </div>
              <span className="field-hint">{customAspect ? (tr ? "Ölçü de yazabilirsiniz: 15 : 21, 10 : 15 gibi (cm ya da mm fark etmez, yalnız oran önemlidir)." : "You can enter sizes too: 15 : 21, 10 : 15 (units do not matter, only the ratio).") : tr ? "Geçerli iki sayı yazın." : "Enter two valid numbers."}</span>
            </div>
          )}

          <div className="field field--full">
            <span>{tr ? "Çerçeveyi sürükleyin, köşelerinden büyütün" : "Drag the frame, resize from the corners"}</span>
            <div className="flex justify-center rounded-xl border border-white/[0.08] bg-[#0b0f1a] p-3">
              {ctx.previewUrl && (
                <div className="relative inline-block max-w-full select-none" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
                  <img ref={imgRef} src={ctx.previewUrl} alt="" draggable={false} className="block max-h-[420px] max-w-full" onLoad={() => setRect((r) => r)} />
                  {rect && src && (
                    <>
                      {/* Çerçevenin dışını karart: dev gölgeli kutu */}
                      <div
                        onPointerDown={onDown("move")}
                        className="absolute cursor-move touch-none border-2 border-cyan-400"
                        style={{
                          left: `${(rect.x / src.w) * 100}%`,
                          top: `${(rect.y / src.h) * 100}%`,
                          width: `${(rect.w / src.w) * 100}%`,
                          height: `${(rect.h / src.h) * 100}%`,
                          boxShadow: "0 0 0 9999px rgba(2,6,23,0.62)",
                        }}
                      >
                        <span className={`${handle} -left-2 -top-2 cursor-nwse-resize`} onPointerDown={onDown("nw")} />
                        <span className={`${handle} -right-2 -top-2 cursor-nesw-resize`} onPointerDown={onDown("ne")} />
                        <span className={`${handle} -bottom-2 -left-2 cursor-nesw-resize`} onPointerDown={onDown("sw")} />
                        <span className={`${handle} -bottom-2 -right-2 cursor-nwse-resize`} onPointerDown={onDown("se")} />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            {rect && (
              <span className="field-hint">
                {tr ? "Çıkacak ölçü" : "Output size"}:{" "}
                <span className="font-semibold text-nb-accent">{Math.round(rect.w)} × {Math.round(rect.h)} px</span>
              </span>
            )}
          </div>

          <div className="field--full">
            <Collapsible title={tr ? "Dosya türü (çoğu kişi dokunmaz)" : "File type (most people skip this)"} summary={format === "auto" ? (tr ? "aynı tür" : "same type") : format.replace("image/", "").toUpperCase()}>
              <FormatFields tr={tr} format={format} setFormat={setFormat} background={background} setBackground={setBackground} />
            </Collapsible>
          </div>
        </>
      )}
    </PhotoToolShell>
  );
}
