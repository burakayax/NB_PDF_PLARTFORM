import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Ruler, Trash2 } from "lucide-react";
import type { Language } from "../../i18n/landing";
import { Collapsible } from "../common/Collapsible";
import { WorkspaceUploadField } from "../common/WorkspaceUploadField";
import { PickerButton, PickerDialog, type PickerGroup, type PickerItem } from "../common/PickerDialog";
import { useToolPageContext } from "../common/toolPageContext";
import { ToolResultPanel } from "../common/ToolResultPanel";
import { ValueMomentNudge } from "./ValueMomentNudge";
import { extForFormat, type OutputFormat } from "../../lib/imageCompress";
import { resizeImage, SIZE_PRESETS, type FitMode, type SizePreset } from "../../lib/imageResize";
import { localizedPath } from "../../seo/enSlugs.mjs";

const PRESET_GROUPS: { id: SizePreset["group"] | "custom"; tr: string; en: string }[] = [
  { id: "custom", tr: "Kendi ölçüm", en: "My own size" },
  { id: "belge", tr: "Başvuru belgeleri", en: "Application documents" },
  { id: "instagram", tr: "Instagram", en: "Instagram" },
  { id: "facebook", tr: "Facebook", en: "Facebook" },
  { id: "x", tr: "X (Twitter)", en: "X (Twitter)" },
  { id: "linkedin", tr: "LinkedIn", en: "LinkedIn" },
  { id: "youtube", tr: "YouTube", en: "YouTube" },
  { id: "web", tr: "Web", en: "Web" },
];

/**
 * GÖRSEL BOYUTLANDIR — çalışma alanındaki diğer araçlarla AYNI kabuk:
 * standart yükleme alanı (WorkspaceUploadField) + `.tool-form` ayar alanları +
 * `.primary-action` düğmesi + ortak sonuç ekranı (ToolResultPanel).
 * Ölçekleme pica (Lanczos/mks2013) ile tamamen CİHAZDA yapılır.
 */

type Format = OutputFormat | "auto";
type Result = {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  inBytes: number;
  outBytes: number;
  upscaled: boolean;
};

const MAX_BYTES = 80 * 1024 * 1024;

function humanSize(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

/** Varsayılan ("auto") biçim = yüklenenle aynı (JPG→JPG, PNG→PNG); WebP yalnız kullanıcı seçerse. */
function resolveFormat(chosen: Format, file: File): OutputFormat {
  if (chosen !== "auto") return chosen;
  const t = (file.type || "").toLowerCase();
  if (t === "image/jpeg" || t === "image/jpg") return "image/jpeg";
  if (t === "image/webp") return "image/webp";
  if (t === "image/png" || t === "image/gif") return "image/png";
  return "image/jpeg";
}

export function ImageResizeTool({ language }: { language: Language }) {
  const tr = language === "tr";
  // Araç zaten anlatılmış bir sayfanın (GuestSeoToolPage) ya da Hero'nun kendi
  // tanıtım şeridinin İÇİNDEYSE, yükleme panelinin kendi başlığı tekrar etmesin.
  const { describesTool } = useToolPageContext();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [srcDims, setSrcDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [lockRatio, setLockRatio] = useState(true);
  const [preset, setPreset] = useState("custom");
  const [presetOpen, setPresetOpen] = useState(false);
  const [fit, setFit] = useState<FitMode>("cover");
  const [background, setBackground] = useState("#ffffff");
  const [format, setFormat] = useState<Format>("auto");
  const [quality, setQuality] = useState(85);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);


  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const addFiles = useCallback((incoming: File[]) => {
    setError(null);
    const img = incoming.find((f) => f.type.startsWith("image/"));
    if (!img) {
      setError(tr ? "Lütfen görsel (JPG/PNG/WebP) ekleyin." : "Please add an image (JPG/PNG/WebP).");
      return;
    }
    if (img.size > MAX_BYTES) {
      setError(tr ? "Görsel 80 MB'ı aşıyor." : "The image exceeds 80 MB.");
      return;
    }
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(img);
    });
    setFile(img);
    setResult(null);
    // Kaynak ölçüsünü oku → varsayılan hedef olarak kendi ölçüsünü öner.
    const probe = new Image();
    const probeUrl = URL.createObjectURL(img);
    probe.onload = () => {
      setSrcDims({ w: probe.naturalWidth, h: probe.naturalHeight });
      setWidth(probe.naturalWidth);
      setHeight(probe.naturalHeight);
      setPreset("custom");
      URL.revokeObjectURL(probeUrl);
    };
    probe.src = probeUrl;
  }, [tr]);

  useEffect(() => {
    if (file) settingsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [file]);

  const reset = () => {
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setFile(null);
    setSrcDims(null);
    setResult(null);
    setError(null);
  };

  const presetGroups: PickerGroup[] = useMemo(
    () => PRESET_GROUPS.map((g) => ({ id: g.id, label: tr ? g.tr : g.en })),
    [tr],
  );
  const presetItems: PickerItem[] = useMemo(
    () => [
      { id: "custom", groupId: "custom", name: tr ? "Özel ölçü" : "Custom size", desc: tr ? "Genişlik ve yüksekliği kendiniz yazarsınız." : "You type the width and height yourself." },
      ...SIZE_PRESETS.map((p) => ({
        id: p.id,
        groupId: p.group,
        name: tr ? p.tr : p.en,
        desc: `${p.w} × ${p.h} ${tr ? "piksel" : "px"}`,
      })),
    ],
    [tr],
  );
  const applyPreset = (id: string) => {
    setPreset(id);
    const p = SIZE_PRESETS.find((x) => x.id === id);
    if (p) {
      setWidth(p.w);
      setHeight(p.h);
      setLockRatio(false);
    }
  };

  const onWidth = (v: number) => {
    setPreset("custom");
    setWidth(v);
    if (lockRatio && srcDims && v > 0) setHeight(Math.max(1, Math.round((v * srcDims.h) / srcDims.w)));
  };
  const onHeight = (v: number) => {
    setPreset("custom");
    setHeight(v);
    if (lockRatio && srcDims && v > 0) setWidth(Math.max(1, Math.round((v * srcDims.w) / srcDims.h)));
  };

  const run = async () => {
    setError(null);
    if (!file) {
      setError(tr ? "Önce bir görsel ekleyin." : "Add an image first.");
      return;
    }
    if (width < 1 || height < 1 || width > 12000 || height > 12000) {
      setError(tr ? "Genişlik ve yükseklik 1–12000 piksel arasında olmalı." : "Width and height must be between 1 and 12000 pixels.");
      return;
    }
    const outFormat = resolveFormat(format, file);
    try {
      setBusy(true);
      const out = await resizeImage(file, {
        width,
        height,
        fit,
        format: outFormat,
        quality: Math.min(0.95, Math.max(0.2, quality / 100)),
        background: fit === "contain" ? background : "transparent",
      });
      setResult({
        blob: out.blob,
        filename: `${(file.name || "gorsel").replace(/\.[^.]+$/, "")}-${out.width}x${out.height}.${extForFormat(outFormat)}`,
        width: out.width,
        height: out.height,
        inBytes: file.size,
        outBytes: out.blob.size,
        upscaled: out.upscaled,
      });
    } catch {
      setError(tr ? "İşlem sırasında bir hata oluştu." : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  // ── Sonuç — TÜM araçlarla ortak panel ─────────────────────────────────────
  if (result) {
    return (
      <ToolResultPanel
        ratingToolSlug="gorsel-boyutlandir"
        blob={result.blob}
        filename={result.filename}
        language={language}
        processedOnDevice
        onClose={() => setResult(null)}
      >
        <p className="mt-5 text-[13px] font-semibold text-emerald-200">
          {result.width} × {result.height} px · {humanSize(result.outBytes)}
          {result.outBytes < result.inBytes ? (
            <span className="text-emerald-300">
              {" "}({tr ? "önce" : "was"} {humanSize(result.inBytes)})
            </span>
          ) : null}
        </p>
        {result.upscaled && (
          <p className="mt-1 text-[12px] text-amber-300/90">
            {tr
              ? "Görsel kaynağından büyütüldü — kayıp detay geri getirilemez, en iyi netlik için işlendi."
              : "The image was enlarged beyond its source — lost detail cannot be recreated; it was sharpened for the best result."}
          </p>
        )}
        <ValueMomentNudge language={language} source="resize_success" />
      </ToolResultPanel>
    );
  }

  const fitHint: Record<FitMode, { tr: string; en: string }> = {
    cover: { tr: "Ölçüyü tam doldurur; sığmayan kenarlar kesilir. Çoğu zaman en iyi seçim.", en: "Fills the size exactly; overflowing edges are cropped from the centre." },
    contain: { tr: "Fotoğrafın tamamı görünür; boş kalan yerler seçtiğiniz renkle dolar.", en: "The whole image fits; the gaps are filled with your chosen colour." },
    stretch: { tr: "Fotoğrafı ölçüye zorla uydurur; yüz ve nesneler yamuk görünebilir.", en: "Stretches to the exact size, ignoring the aspect ratio." },
  };

  return (
    <div className="photo-skin">
      <div className="tool-form">
        <WorkspaceUploadField
            toolId="gorsel-boyutlandir"
          language={language}
          accept="image/png,image/jpeg,image/jpg,image/webp"
          disabled={busy}
          appendMode={!!file}
          label={tr ? "Görseli buraya sürükle" : "Drag your image here"}
          note={tr ? "JPG, PNG, WebP · 80 MB'a kadar" : "JPG, PNG, WebP · up to 80 MB"}
          hideHeader={describesTool}
          onFiles={addFiles}
        />

        {file && (
          <>
            {/* Seçilen görsel */}
            <div className="field field--full" ref={settingsRef}>
              <span>{tr ? "Seçilen görsel" : "Selected image"}</span>
              {/* BÜYÜK ÖNİZLEME. Tırnak büyüklüğünde bir kare, vesikalık hazırlayan
                  kullanıcıya hiçbir şey söylemiyordu: yüzün ortada olup olmadığı,
                  fotoğrafın doğru fotoğraf olup olmadığı görülemiyordu. Önizleme
                  seçilen hedef ORANINDA gösterilir; kullanıcı daha düğmeye basmadan
                  çıktının biçimini görür. */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                <div className="flex items-start gap-3">
                  {previewUrl && (
                    <div
                      className="shrink-0 overflow-hidden rounded-lg bg-[#0b0f1a] ring-1 ring-white/10"
                      style={{
                        width: 112,
                        height: Math.round((112 * Math.max(1, height)) / Math.max(1, width)),
                        maxHeight: 190,
                      }}
                    >
                      <img
                        src={previewUrl}
                        alt={tr ? "Seçilen görselin önizlemesi" : "Preview of the selected image"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-100">{file.name}</p>
                    <p className="mt-0.5 text-[12px] text-slate-400">
                      {srcDims ? `${srcDims.w} × ${srcDims.h} px · ` : ""}
                      {humanSize(file.size)}
                    </p>
                    <p className="mt-2 text-[12px] text-slate-400">
                      {tr ? "Çıkacak ölçü" : "Output size"}:{" "}
                      <span className="font-semibold text-nb-accent">
                        {width} × {height} px
                      </span>
                    </p>
                    <p className="mt-1 text-[12px] text-slate-500">
                      {tr
                        ? "Önizleme seçtiğiniz oranda gösterilir."
                        : "The preview is shown at the ratio you selected."}
                    </p>
                    <button
                      type="button"
                      onClick={reset}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-semibold text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {tr ? "Kaldır" : "Remove"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="field--full space-y-2">
              <PickerButton
                label={tr ? "Hazır ölçüler" : "Ready-made sizes"}
                value={presetItems.find((it) => it.id === preset)?.name ?? ""}
                placeholder={tr ? "Ne için kullanacaksınız? Seçin…" : "What is it for? Choose…"}
                Icon={Ruler}
                hint={
                  tr
                    ? "Örneğin Instagram, vize fotoğrafı ya da web sitesi. İstemezseniz aşağıya kendi ölçünüzü yazın."
                    : "For example Instagram, a visa photo or a website. Or type your own size below."
                }
                onOpen={() => setPresetOpen(true)}
              />
              <PickerDialog
                open={presetOpen}
                onClose={() => setPresetOpen(false)}
                groups={presetGroups}
                items={presetItems}
                value={preset}
                onPick={applyPreset}
                locale={tr ? "tr-TR" : "en-US"}
                labels={{
                  title: tr ? "Ne için kullanacaksınız?" : "What is it for?",
                  subtitle: tr ? "Ölçü kendiliğinden yazılır; sonradan değiştirebilirsiniz." : "The size is filled in for you; you can change it afterwards.",
                  searchPlaceholder: tr ? "Ara: Instagram, vize, YouTube…" : "Search: Instagram, visa, YouTube…",
                  all: tr ? "Tümü" : "All",
                  empty: tr ? "Eşleşen ölçü yok. Kendi ölçünüzü aşağıya yazabilirsiniz." : "No match. You can type your own size below.",
                  close: tr ? "Kapat" : "Close",
                }}
              />
              {["instagram", "facebook", "x", "linkedin", "youtube", "web"].includes(SIZE_PRESETS.find((p) => p.id === preset)?.group ?? "") && (
                <span className="field-hint block text-amber-200/90">
                  {tr
                    ? "Bu ölçüler yaygın kullanılan değerlerdir; platformlar ölçüyü zaman zaman değiştirir ve biz güncel sayfalarını tek tek okumadık. Yüklemeden önce platformun yardım sayfasından kontrol edin."
                    : "These are commonly used sizes; platforms change them from time to time and we have not checked each platform's current page. Check the platform's help page before uploading."}
                </span>
              )}
              <span className="field-hint">
                {tr
                  ? "Resmî başvuruda kurumun güncel şartı esastır; bu araç yalnızca ölçüyü ayarlar, arka planı değiştirmez."
                  : "For official applications the institution's current requirement governs; this tool only sets the size, it does not change the background."}{" "}
                <a href={localizedPath("/tools/basvuru-fotografi", tr ? "tr" : "en")} className="font-semibold text-teal-300 hover:underline">
                  {tr ? "Sınav, vize ve iş başvurusu için Başvuru Fotoğrafı aracını deneyin →" : "For exams, visas and job applications, try the Application Photo Maker →"}
                </a>
              </span>
            </div>

            <label className="field">
              <span>{tr ? "Genişlik (piksel — ekrandaki nokta sayısı)" : "Width (pixels)"}</span>
              <input type="number" min={1} max={12000} value={width} onChange={(e) => onWidth(Number(e.target.value))} />
            </label>

            <label className="field">
              <span>{tr ? "Yükseklik (piksel)" : "Height (pixels)"}</span>
              <input type="number" min={1} max={12000} value={height} onChange={(e) => onHeight(Number(e.target.value))} />
            </label>

            <div className="field field--full">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={lockRatio}
                  onChange={(e) => setLockRatio(e.target.checked)}
                  className="h-4 w-4 accent-cyan-500"
                  style={{ width: "1rem" }}
                />
                <span className="text-[13px] font-medium text-nb-muted">
                  {tr ? "Fotoğraf yamulmasın — birini yazınca diğeri kendiliğinden hesaplansın" : "Keep aspect ratio — typing one side computes the other"}
                </span>
              </label>
            </div>

            <div className="field--full">
              <Collapsible title={tr ? "Fotoğrafın oturuşu, dosya türü, kalite (çoğu kişi dokunmaz)" : "Fit, file type, quality (most people skip this)"} summary={`${tr ? { cover: "Fazlası kırpılır", contain: "Boşluk eklenir", stretch: "Esnetilir" }[fit] : { cover: "Excess cropped", contain: "Padding added", stretch: "Stretched" }[fit]} · ${format === "auto" ? (tr ? "aynı tür" : "same format") : format.replace("image/", "").toUpperCase()}${format !== "image/png" ? " · %" + quality : ""}`}>
                <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>{tr ? "Fotoğraf bu ölçüye nasıl otursun?" : "How should the photo fit this size?"}</span>
              <select value={fit} onChange={(e) => setFit(e.target.value as FitMode)}>
                <option value="cover">{tr ? "Tam doldursun, taşan kenarlar kesilsin (önerilen)" : "Fill fully, trim the overflow (recommended)"}</option>
                <option value="contain">{tr ? "Fotoğrafın tamamı görünsün, kenarlara boşluk eklensin" : "Show the whole photo, add empty bands"}</option>
                <option value="stretch">{tr ? "Esnet (görüntü bozulabilir)" : "Stretch (may distort)"}</option>
              </select>
              <span className="field-hint">{tr ? fitHint[fit].tr : fitHint[fit].en}</span>
            </label>

            {fit === "contain" ? (
              <label className="field">
                <span>{tr ? "Boşluk rengi" : "Padding colour"}</span>
                <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-[46px] cursor-pointer p-1" />
              </label>
            ) : null}

            <label className="field">
              <span>{tr ? "Dosya türü" : "File type"}</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="auto">{tr ? "Yüklediğinizle aynı (önerilen)" : "Same as uploaded (recommended)"}</option>
                <option value="image/webp">{tr ? "WebP — küçük dosya (.webp)" : "WebP — small file (.webp)"}</option>
                <option value="image/jpeg">{tr ? "JPEG — her yerde açılır (.jpg)" : "JPEG — opens everywhere (.jpg)"}</option>
                <option value="image/png">{tr ? "PNG — kayıpsız, dosya büyük (.png)" : "PNG — lossless, larger file (.png)"}</option>
              </select>
            </label>

            <label className="field">
              <span>
                {tr ? "Görüntü kalitesi" : "Picture quality"}: <span className="text-nb-accent">%{quality}</span>
              </span>
              <input
                type="range"
                min={40}
                max={95}
                step={5}
                value={quality}
                disabled={format === "image/png"}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="accent-cyan-500 disabled:opacity-40"
                style={{ padding: 0, border: 0, background: "transparent" }}
              />
              <span className="field-hint">
                {format === "image/png"
                  ? tr ? "PNG her zaman en yüksek kalitededir; bu ayar çalışmaz." : "PNG is lossless — the quality slider has no effect."
                  : tr ? "Yüksek kalite daha net ama daha büyük dosya demektir. Emin değilseniz olduğu gibi bırakın." : "Scaling uses a Lanczos filter — sharper than the browser's built-in scaling."}
              </span>
            </label>

                </div>
              </Collapsible>
            </div>

            {srcDims && (width > srcDims.w || height > srcDims.h) ? (
              <p className="field--full text-[12px] font-medium text-amber-300/90">
                {tr
                  ? `Kaynak ${srcDims.w} × ${srcDims.h} piksel — istediğiniz ölçü daha büyük. Büyütme yeni detay yaratmaz.`
                  : `Source is ${srcDims.w} × ${srcDims.h} px — your target is larger. Enlarging cannot create new detail.`}
              </p>
            ) : null}
          </>
        )}

        {error && (
          <p className="field--full rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-2.5 text-[13px] text-red-300">
            {error}
          </p>
        )}

        <button type="button" className="primary-action" onClick={() => void run()} disabled={busy || !file}>
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {tr ? "Boyutlandırılıyor…" : "Resizing…"}
            </span>
          ) : (
            tr ? "Boyutlandır" : "Resize"
          )}
        </button>
      </div>
    </div>
  );
}
