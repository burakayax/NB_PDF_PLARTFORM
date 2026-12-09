import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Language } from "../../../i18n/landing";
import { baseName } from "../../../lib/imageEdit";
import { customPaper, readPrintInfo, PAPERS, PRODUCTS, type PrintInfo } from "../../../lib/printMeta";
import { SizeInput, Warn } from "./fields";
import { PhotoToolShell } from "./PhotoToolShell";

const verdict = (effDpi: number) => (effDpi >= 300 ? "good" : effDpi >= 200 ? "ok" : effDpi >= 150 ? "low" : "bad");

/** BASKI KONTROLÜ — fotoğraf hangi boyutta net basılır? Renk kipi (RGB/CMYK), DPI ve profil kontrolü. */
export function PrintCheckTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<PrintInfo | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let alive = true;
    setInfo(null);
    if (file) void file.arrayBuffer().then((b) => { if (alive) setInfo(readPrintInfo(new Uint8Array(b))); });
    return () => { alive = false; };
  }, [file]);

  const d = dims ?? (info?.width && info?.height ? { w: info.width, h: info.height } : null);
  const [cw, setCw] = useState(150);
  const [chh, setChh] = useState(210);
  const sizes = [
    ...PAPERS.filter((p) => ["10x15", "13x18", "20x30", "a4", "a3", "30x40"].includes(p.id)),
    ...PRODUCTS.filter((p) => ["mug", "magnet-6x9", "badge-58", "pillow-40"].includes(p.id)),
    customPaper(cw, chh),
  ];
  const label = { good: tr ? "Çok net" : "Sharp", ok: tr ? "İyi" : "Good", low: tr ? "Orta (uzaktan bakılırsa uygun)" : "Fair (OK from a distance)", bad: tr ? "Bulanık çıkar" : "Will look soft" };
  const tone = { good: "text-emerald-300", ok: "text-emerald-200", low: "text-amber-300", bad: "text-red-300" };
  const rows = () => (d ? sizes.map((p) => {
    const eff = Math.min(d.w / (Math.min(p.w, p.h) / 25.4), d.h / (Math.max(p.w, p.h) / 25.4));
    const eff2 = Math.min(d.h / (Math.min(p.w, p.h) / 25.4), d.w / (Math.max(p.w, p.h) / 25.4));
    const e = Math.max(eff, eff2);
    return { p, dpi: Math.round(e), v: verdict(e) as keyof typeof label };
  }) : []);

  return (
    <PhotoToolShell
      toolId="resim-baski-kalitesi-kontrol"
      language={language}
      onFileChange={(f, dm) => { setFile(f); setDims(dm); }}
      runLabel={{ tr: "Raporu indir (.txt)", en: "Download report (.txt)" }}
      busyLabel={{ tr: "Hazırlanıyor…", en: "Preparing…" }}
      run={async (f) => ({
        blob: new Blob([[`${f!.name}`, d ? `${d.w} x ${d.h} px` : "", info?.dpiX ? `DPI: ${info.dpiX}` : "DPI: -", `Renk: ${info?.colorMode ?? "-"}`, ...rows().map((r) => `${r.p.tr.replace(/ \(.*\)$/, "")}: ${r.dpi} DPI (${label[r.v]})`)].join("\n")], { type: "text/plain" }),
        filename: `${baseName(f!.name)}-baski-raporu.txt`, note: tr ? "Rapor hazır" : "Report ready",
      })}
    >
      {() => (
        <>
        <SizeInput tr={tr} wMm={cw} hMm={chh} onChange={(w, h) => { setCw(w); setChh(h); }} label={tr ? "Basmak istediğiniz başka bir ölçü varsa yazın (listenin en altında görünür)" : "Another size you want to print? (shown at the bottom)"} />
        <div className="field field--full">
          <span>{tr ? "Hangi boyutta net basılır?" : "Which print sizes look sharp?"}</span>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[13px]">
            {!info || !d ? <p className="text-slate-400">{tr ? "Okunuyor…" : "Reading…"}</p> : (
              <>
                <div className="mb-2 text-slate-300">{d.w} × {d.h} px {info.dpiX ? `· ${info.dpiX} DPI` : ""} · {info.colorMode === "cmyk" ? "CMYK" : info.colorMode === "gray" ? (tr ? "Gri" : "Gray") : "RGB"}{info.iccName ? ` · ${info.iccName}` : ""}</div>
                {info.colorMode === "cmyk" && <Warn className="mb-2">{tr ? "Bu dosya matbaa renkleriyle (CMYK) kaydedilmiş. Ekranda renkler farklı görünebilir; basmadan önce matbaanıza sorun." : "This file is CMYK. Colours may look different on screen and in many apps; ask your printer."}</Warn>}
                {info.kind === "jpeg" && !info.hasIcc && <p className="mb-2 text-[12px] text-slate-400">{tr ? "Dosyada renk ayarı bilgisi yok; çoğu baskıcı standart renkle basar, sorun olmaz." : "No colour profile; most print labs use the standard one."}</p>}
                {rows().map((r) => (
                  <div key={r.p.id} className="flex items-center justify-between gap-3 border-b border-white/[0.06] py-1.5">
                    <span className="text-slate-300">{(tr ? r.p.tr : r.p.en).replace(/ \(.*\)$/, "")}</span>
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${tone[r.v]}`}>{r.v === "good" || r.v === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}{label[r.v]} · {r.dpi} DPI</span>
                  </div>
                ))}
              </>
            )}
          </div>
          <span className="field-hint">{tr ? "Yanındaki DPI sayısı ne kadar yüksekse baskı o kadar net olur (300 ve üstü çok iyidir)." : "The higher the DPI, the sharper the print (300+ is very good)."}</span>
        </div>
        </>
      )}
    </PhotoToolShell>
  );
}
