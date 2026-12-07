import { useState } from "react";
import type { Language } from "../../../i18n/landing";
import { writeJpegExifText } from "../../../lib/exif";
import { baseName, normalizeInput } from "../../../lib/imageEdit";
import { canvasToBlob, fileToCanvas } from "../../../lib/imageOps";
import { PhotoToolShell } from "./PhotoToolShell";
import { Warn } from "./fields";

const isJpeg = (f: File) => f.type === "image/jpeg" || f.type === "image/jpg" || /\.jpe?g$/i.test(f.name);

/** TELİF BİLGİSİ YAZ — fotoğrafın içine ad ve telif notu yazar (EXIF). JPG'de kalite kaybı olmaz. */
export function CopyrightTool({ language }: { language: Language }) {
  const tr = language === "tr";
  const year = new Date().getFullYear();
  const [artist, setArtist] = useState("");
  const [copyright, setCopyright] = useState("");
  const [description, setDescription] = useState("");

  return (
    <PhotoToolShell
      toolId="fotografa-telif-hakki-ekleme"
      language={language}
      multiple
      hidePreview
      note={{ tr: "JPG, PNG, WebP, HEIC · birden çok dosya olur", en: "JPG, PNG, WebP, HEIC · multiple files allowed" }}
      runLabel={{ tr: "Telif bilgisini yaz", en: "Write copyright" }}
      busyLabel={{ tr: "Yazılıyor…", en: "Writing…" }}
      run={async (file) => {
        if (!artist.trim() && !copyright.trim() && !description.trim()) throw new Error(tr ? "user:En az bir alanı doldurun (ad, telif notu ya da açıklama)." : "user:Fill in at least one field (name, copyright or description).");
        const src = await normalizeInput(file!);
        let bytes: Uint8Array;
        let jpegConverted = false;
        if (isJpeg(src)) bytes = new Uint8Array(await src.arrayBuffer());
        else {
          const c = await fileToCanvas(src);
          bytes = new Uint8Array(await (await canvasToBlob(c, "image/jpeg", 0.95)).arrayBuffer());
          jpegConverted = true;
        }
        const out = writeJpegExifText(bytes, { artist, copyright, description });
        return { blob: new Blob([out as BlobPart], { type: "image/jpeg" }), filename: `${baseName(file!.name)}-telifli.jpg`, note: jpegConverted ? (tr ? "JPG'ye çevrildi" : "converted to JPG") : undefined };
      }}
    >
      {() => (
        <>
          <label className="field"><span>{tr ? "Fotoğrafçı adı" : "Photographer name"}</span><input value={artist} maxLength={120} onChange={(e) => setArtist(e.target.value)} placeholder={tr ? "Ad Soyad" : "Full name"} /></label>
          <label className="field">
            <span>{tr ? "Hak sahipliği notu (telif)" : "Copyright notice"}</span>
            <input value={copyright} maxLength={200} onChange={(e) => setCopyright(e.target.value)} placeholder={`© ${year} ${artist || (tr ? "Ad Soyad" : "Your name")}. ${tr ? "Tüm hakları saklıdır." : "All rights reserved."}`} />
            <button type="button" onClick={() => setCopyright(`© ${year} ${artist || (tr ? "Ad Soyad" : "Your name")}. ${tr ? "Tüm hakları saklıdır." : "All rights reserved."}`)} className="ph-btn mt-1.5 self-start">
              {tr ? "Hazır metni doldur" : "Fill the suggested text"}
            </button>
          </label>
          <label className="field field--full"><span>{tr ? "Açıklama (isteğe bağlı)" : "Description (optional)"}</span><input value={description} maxLength={300} onChange={(e) => setDescription(e.target.value)} placeholder={tr ? "Örn. Ayşe & Ali düğünü, İstanbul" : "e.g. Wedding, Istanbul"} /></label>
          <Warn>{tr ? "Fotoğrafın içindeki eski cihaz ve konum bilgileri silinir, yerine sizin yazdıklarınız konur. Bu not fotoğrafın kime ait olduğunu gösterir; tek başına hukuki koruma sağlamaz ve silinebilir." : "Old camera and location data is removed; only what you write and the photo orientation stay. The note identifies the source but is not legal protection; anyone sharing the file can remove it."}</Warn>
        </>
      )}
    </PhotoToolShell>
  );
}
