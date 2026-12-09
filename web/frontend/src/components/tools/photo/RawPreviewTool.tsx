import type { Language } from "../../../i18n/landing";
import { baseName } from "../../../lib/imageEdit";
import { extractLargestJpeg, RAW_EXT } from "../../../lib/rawPreview";
import { Warn } from "./fields";
import { PhotoToolShell } from "./PhotoToolShell";

/**
 * RAW → JPG — RAW dosyasının içine gömülü tam boy JPEG'i çıkarır (CR2, CR3, NEF, ARW, DNG, ORF, RW2, RAF…).
 * DÜRÜSTLÜK: RAW'ı "geliştirmez"; kameranın kendi ürettiği JPEG'i alır (pozlama/renk düzeltme imkânı yoktur).
 */
export function RawPreviewTool({ language }: { language: Language }) {
  const tr = language === "tr";
  return (
    <PhotoToolShell
      toolId="raw-jpg-cevirme"
      language={language}
      multiple
      skipProbe
      hidePreview
      filter={(f) => RAW_EXT.test(f.name)}
      accept=".cr2,.cr3,.crw,.nef,.nrw,.arw,.srf,.sr2,.dng,.orf,.rw2,.raf,.pef,.srw,.3fr,.erf,.mrw"
      note={{ tr: "CR2, CR3, NEF, ARW, DNG, ORF, RW2, RAF… · 80 MB'a kadar", en: "CR2, CR3, NEF, ARW, DNG, ORF, RW2, RAF… · up to 80 MB" }}
      runLabel={{ tr: "JPG'ye çevir", en: "Convert to JPG" }}
      busyLabel={{ tr: "Çıkarılıyor…", en: "Extracting…" }}
      run={async (file) => {
        const jpg = extractLargestJpeg(new Uint8Array(await file!.arrayBuffer()));
        if (!jpg) throw new Error(tr ? "user:Bu RAW dosyasında makinenin hazırladığı JPG resim yok, bu yüzden bu araçla çevrilemiyor. Dosyanız bozuk değil; bu araç yalnızca makinenin dosyaya koyduğu hazır JPG'yi çıkarabilir (eski makinelerin dosyalarında bu bulunmayabilir)." : "user:This RAW file has no ready-made JPG from the camera, so this tool cannot convert it. Your file is not damaged; the tool can only extract the JPG a camera embeds (older cameras often do not include one).");
        try { const bmp = await createImageBitmap(new Blob([jpg as BlobPart], { type: "image/jpeg" })); bmp.close(); }
        catch { throw new Error(tr ? "user:Gömülü önizleme açılamadı." : "user:The embedded preview could not be opened."); }
        return { blob: new Blob([jpg as BlobPart], { type: "image/jpeg" }), filename: `${baseName(file!.name)}.jpg` };
      }}
    >
      {() => (
        <Warn>{tr
            ? "Bu araç, fotoğraf makinenizin dosyanın içine koyduğu hazır JPG resmi çıkarır. Işık ve renk ayarı yapmaz; bunun için fotoğraf düzenleme programı gerekir."
            : "Note: This tool does not develop the RAW; it extracts the JPG your camera embedded. For exposure and colour edits you need software like Lightroom."}</Warn>
      )}
    </PhotoToolShell>
  );
}
