import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import type { Language } from "../../../i18n/landing";
import { readExif, type ExifInfo } from "../../../lib/exif";
import { readPrintInfo, type PrintInfo } from "../../../lib/printMeta";
import { baseName, humanSize } from "../../../lib/imageEdit";
import { Warn } from "./fields";
import { PhotoToolShell } from "./PhotoToolShell";

/** EXIF GÖRÜNTÜLEYİCİ — fotoğrafın çekim bilgileri (cihaz, tarih, ayarlar, konum). Rapor .txt olarak indirilir. */
export function ExifViewTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<{ e: ExifInfo; p: PrintInfo } | null>(null);

  useEffect(() => {
    let alive = true;
    setInfo(null);
    if (file) void file.arrayBuffer().then((b) => { const u = new Uint8Array(b); if (alive) setInfo({ e: readExif(u), p: readPrintInfo(u) }); });
    return () => { alive = false; };
  }, [file]);

  const rows = (): [string, string][] => {
    if (!info || !file) return [];
    const { e, p } = info;
    // Telefon fotoğrafı yan kaydedilip "döndür" işaretiyle gelir: ekranda görünen ölçü yazılır
    const turned = (e.orientation ?? 1) >= 5;
    const w = turned ? p.height : p.width;
    const h = turned ? p.width : p.height;
    const r: [string, string | number | undefined][] = [
      [tr ? "Dosya" : "File", file.name],
      [tr ? "Boyut" : "Size", humanSize(file.size)],
      [tr ? "En × boy" : "Width × height", w && h ? `${w} × ${h} px` : undefined],
      [tr ? "Cihaz" : "Device", [e.make, e.model].filter(Boolean).join(" ")],
      [tr ? "Objektif" : "Lens", e.lens],
      [tr ? "Çekim zamanı" : "Taken", e.dateTime],
      [tr ? "Pozlama süresi" : "Exposure time", e.exposure],
      [tr ? "Diyafram (ışık açıklığı)" : "Aperture", e.fNumber],
      [tr ? "ISO (ışık hassasiyeti)" : "ISO (light sensitivity)", e.iso],
      [tr ? "Odak uzaklığı" : "Focal length", e.focalLength],
      [tr ? "Kullanılan program" : "Software", e.software],
      [tr ? "Çözünürlük" : "Resolution", p.dpiX ? `${p.dpiX} DPI` : undefined],
      [tr ? "Konum" : "Location", e.gps ? `${e.gps.lat.toFixed(6)}, ${e.gps.lon.toFixed(6)}` : undefined],
    ];
    return r.filter(([, v]) => v !== undefined && v !== "") .map(([k, v]) => [k, String(v)]);
  };

  return (
    <PhotoToolShell
      toolId="exif-goruntuleyici"
      language={language}
      onFileChange={(f) => setFile(f)}
      accept="image/jpeg,image/jpg,.jpg,.jpeg,image/png"
      note={{ tr: "Çekim bilgisi en çok JPG dosyalarında bulunur", en: "Shooting data is mostly found in JPG files" }}
      runLabel={{ tr: "Raporu indir (.txt)", en: "Download report (.txt)" }}
      busyLabel={{ tr: "Hazırlanıyor…", en: "Preparing…" }}
      run={async (f) => ({
        blob: new Blob([rows().map(([k, v]) => `${k}: ${v}`).join("\n")], { type: "text/plain" }),
        filename: `${baseName(f!.name)}-bilgi.txt`,
        note: tr ? "Rapor hazır" : "Report ready",
      })}
    >
      {() => (
        <div className="field field--full">
          <span>{tr ? "Fotoğrafın bilgileri" : "Photo details"}</span>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
            {!info ? (
              <p className="text-[13px] text-slate-400">{tr ? "Okunuyor…" : "Reading…"}</p>
            ) : (
              <>
                {info.e.hasGps && (
                  <Warn className="mb-2"><MapPin className="mr-1 inline h-4 w-4" />{tr ? "Bu fotoğraf çekildiği yerin konumunu taşıyor." : "This photo carries its shooting location."}</Warn>
                )}
                {rows().map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-white/[0.06] py-1.5 text-[13px]">
                    <span className="text-slate-400">{k}</span>
                    <span className="text-right font-medium text-slate-100">{v}</span>
                  </div>
                ))}
                {!info.e.hasExif && <p className="mt-2 text-[13px] text-slate-400">{tr ? "Bu dosyada gömülü çekim bilgisi yok (ör. ekran görüntüsü ya da bilgisi silinmiş)." : "No embedded shooting data (e.g. a screenshot or stripped file)."}</p>}
              </>
            )}
          </div>
        </div>
      )}
    </PhotoToolShell>
  );
}
