import { useEffect, useState } from "react";
import { MapPin, ShieldCheck } from "lucide-react";
import type { Language } from "../../../i18n/landing";
import { needsReencode, readExif, stripJpeg, stripPng, type ExifInfo } from "../../../lib/exif";
import { baseName, convertImage, normalizeInput } from "../../../lib/imageEdit";
import { Warn } from "./fields";
import { PhotoToolShell } from "./PhotoToolShell";

async function bytesOf(f: File): Promise<Uint8Array> {
  return new Uint8Array(await f.arrayBuffer());
}

function isJpeg(f: File) {
  return f.type === "image/jpeg" || f.type === "image/jpg" || /\.jpe?g$/i.test(f.name);
}
function isPng(f: File) {
  return f.type === "image/png" || /\.png$/i.test(f.name);
}

/**
 * KONUM VE ÇEKİM BİLGİSİNİ SİL — JPEG ve PNG'de piksel verisine dokunmadan
 * (kalite kaybı olmadan) metadata atılır. Diğer türler (WebP, HEIC…) yeniden
 * kodlanır; yeniden kodlama metadata'yı zaten taşımaz.
 */
export function ExifCleanTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const [info, setInfo] = useState<ExifInfo | null>(null);
  const [firstFile, setFirstFile] = useState<File | null>(null);

  useEffect(() => {
    let alive = true;
    setInfo(null);
    if (firstFile && isJpeg(firstFile)) {
      void bytesOf(firstFile).then((b) => { if (alive) setInfo(readExif(b)); });
    }
    return () => { alive = false; };
  }, [firstFile]);

  const row = (k: string, v?: string | number) =>
    v ? (
      <div className="flex justify-between gap-4 border-b border-white/[0.06] py-1.5 text-[13px]">
        <span className="text-slate-400">{k}</span>
        <span className="text-right font-medium text-slate-100">{v}</span>
      </div>
    ) : null;

  return (
    <PhotoToolShell
      toolId="exif-temizle"
      language={language}
      multiple
      onFileChange={(f) => setFirstFile(f)}
      note={{ tr: "JPG, PNG, WebP, HEIC · birden çok dosya olur", en: "JPG, PNG, WebP, HEIC · multiple files allowed" }}
      runLabel={{ tr: "Bilgileri sil", en: "Remove the data" }}
      busyLabel={{ tr: "Siliniyor…", en: "Removing…" }}
      run={async (file) => {
        const f = file!;
        const src = await normalizeInput(f);
        if (isJpeg(src)) {
          const b = await bytesOf(src);
          if (!needsReencode(readExif(b))) {
            return { blob: new Blob([stripJpeg(b) as BlobPart], { type: "image/jpeg" }), filename: `${baseName(f.name)}-temiz.jpg`, note: tr ? "Kalite kaybı yok" : "No quality loss" };
          }
          const r = await convertImage(src, { format: "image/jpeg", quality: 0.95, background: "#ffffff" });
          return { blob: r.blob, filename: `${baseName(f.name)}-temiz.jpg`, note: tr ? "Yön düzeltildi, yeniden kaydedildi" : "Orientation fixed, re-saved" };
        }
        if (isPng(src)) {
          const b = await bytesOf(src);
          return { blob: new Blob([stripPng(b) as BlobPart], { type: "image/png" }), filename: `${baseName(f.name)}-temiz.png`, note: tr ? "Kalite kaybı yok" : "No quality loss" };
        }
        const r = await convertImage(src, { format: src.type === "image/webp" ? "image/webp" : "image/png", quality: 0.95, background: "#ffffff" });
        return { blob: r.blob, filename: `${baseName(f.name)}-temiz.${r.ext}`, note: tr ? "Yeniden kaydedildi" : "Re-saved" };
      }}
    >
      {() => (
        <div className="field field--full">
          <span>{tr ? "Bu fotoğrafın içinde neler var?" : "What is inside this photo?"}</span>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
            {info === null ? (
              <p className="text-[13px] text-slate-400">
                {firstFile && !isJpeg(firstFile)
                  ? tr ? "Bu dosya türünde içerik önizlemesi yok; yine de bilgiler silinir." : "No preview for this file type; the data is still removed."
                  : tr ? "Okunuyor…" : "Reading…"}
              </p>
            ) : !info.hasExif ? (
              <p className="inline-flex items-center gap-2 text-[13px] text-emerald-200">
                <ShieldCheck className="h-4 w-4" /> {tr ? "Bu fotoğrafta çekim bilgisi bulunmadı." : "No shooting data was found in this photo."}
              </p>
            ) : (
              <>
                {info.hasGps && (
                  <Warn className="mb-2"><MapPin className="mr-1 inline h-4 w-4" />{tr ? "Fotoğraf çekildiği yerin konumunu taşıyor." : "This photo carries the location where it was taken."}</Warn>
                )}
                {row(tr ? "Cihaz" : "Device", [info.make, info.model].filter(Boolean).join(" "))}
                {row(tr ? "Çekim zamanı" : "Taken", info.dateTime)}
                {row(tr ? "Konum" : "Location", info.gps ? `${info.gps.lat.toFixed(5)}, ${info.gps.lon.toFixed(5)}` : undefined)}
                {row(tr ? "Yazılım" : "Software", info.software)}
                {row(tr ? "Objektif" : "Lens", info.lens)}
              </>
            )}
          </div>
          <span className="field-hint">
            {tr
              ? "Silinen bilgiler: konum, cihaz adı, çekim zamanı ve diğer gömülü notlar. Görüntünün kendisi değişmez."
              : "Removed: location, device name, time taken and other embedded notes. The picture itself is unchanged."}
          </span>
        </div>
      )}
    </PhotoToolShell>
  );
}
