import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { Language } from "../../i18n/landing";
import { Collapsible } from "../common/Collapsible";
import { WorkspaceUploadField } from "../common/WorkspaceUploadField";
import { useToolPageContext } from "../common/toolPageContext";
import { ToolResultPanel } from "../common/ToolResultPanel";
import { ValueMomentNudge } from "./ValueMomentNudge";
import { zipStore } from "../../lib/zipStore";
import {
  compressImage,
  extForFormat,
  type CompressOutcome,
  type OutputFormat,
} from "../../lib/imageCompress";

/**
 * GÖRSEL SIKIŞTIR — Görsel→PDF (GuestToolCore) ile AYNI akış/kabuk:
 * ToolUploadPanel (ortak yükleme ekranı) + dosya listesi + işle + sonuç ekranı
 * (Tekrar indir / Paylaş / Yeni işlem). Tamamen CİHAZDA (canvas), dosya yüklenmez.
 * Tek görsel → sıkıştırılmış görsel; çok görsel → tek ZIP.
 */

/** "auto" = her görsel için en küçük sonucu veren biçimi kendisi seçer. */
type Format = OutputFormat | "auto";
type Picked = { id: string; file: File; previewUrl: string };
type Result = {
  blob: Blob;
  filename: string;
  count: number;
  /** Girdi ve çıktı toplam boyutları — kazancı göstermek için. */
  inBytes: number;
  outBytes: number;
  /** Sıkıştırma kazanç sağlamadığı için orijinali korunan görsel sayısı. */
  keptCount: number;
  /** Hedef boyut modunda istenen sınır (bayt); kalite modunda undefined. */
  targetBytes?: number;
  /** Hedefin altına inebilen görsel sayısı. */
  metCount?: number;
  /** Hedefe inebilmek için ölçüsü küçültülen görsel sayısı. */
  downscaledCount?: number;
  /** Kullanılan en düşük kalite — kullanıcıya dürüst geri bildirim için. */
  minQuality: number | null;
};

/** Sıkıştırma modu: kaliteyi kullanıcı seçer ya da hedef boyut belirler. */
type Mode = "quality" | "target";

/**
 * Hazır hedef boyutlar (KB). Kurumların istediği ve insanların aradığı
 * rakamlar bunlar — kullanıcı hesap yapmak zorunda kalmasın.
 */
const TARGET_PRESETS_KB = [20, 50, 100, 200, 500, 1024];

/**
 * Kullanılan kaliteyi düz Türkçeye çevirir.
 *
 * Yüzde tek başına hiçbir şey anlatmaz; kullanıcı "%42" görünce bunun fotoğrafına
 * ne yaptığını bilemez. Beklentiyi indirmeden ÖNCE doğru kurmak, indirdikten sonra
 * hayal kırıklığı yaşamasından iyidir.
 */
function kaliteYorumu(q: number, tr: boolean): string {
  if (q >= 0.8) {
    return tr
      ? "kayıp gözle fark edilmez."
      : "the loss is not visible to the eye.";
  }
  if (q >= 0.6) {
    return tr
      ? "ekranda fark edilmez; büyük baskıda hafif yumuşama görülebilir."
      : "invisible on screen; slight softening may show in large prints.";
  }
  if (q >= 0.45) {
    return tr
      ? "yakından bakınca yumuşama ve hafif lekelenme görülür. Vesikalık ve belge için genelde yeterli, baskı için değil."
      : "softening and slight blotching are visible up close. Usually fine for ID photos and documents, not for print.";
  }
  return tr
    ? "gözle görülür kalite kaybı var: ince ayrıntılar ve yazılar bozulmuş olabilir. Sonucu indirmeden önce büyütüp kontrol edin."
    : "there is visible quality loss: fine detail and text may be degraded. Zoom in and check before you rely on it.";
}

const MAX_FILES = 30;
const MAX_BYTES = 80 * 1024 * 1024;

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
function humanSize(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}
/**
 * Varsayılan ("auto") biçim = YÜKLENENLE AYNI. JPG yükleyen JPG, PNG yükleyen PNG alır:
 * resmi başvuru siteleri ve eski programlar WebP kabul etmez, kullanıcı beklemediği biçimle
 * karşılaşmamalı. Dosya seçme penceresi işlemden ÖNCE açıldığı için uzantı baştan bilinir.
 * WebP isteyen biçim listesinden kendisi seçer (en küçük sonuç oradadır).
 */
function resolveFormat(chosen: Format, file: File): OutputFormat {
  if (chosen !== "auto") return chosen;
  const t = (file.type || "").toLowerCase();
  if (t === "image/jpeg" || t === "image/jpg") return "image/jpeg";
  if (t === "image/webp") return "image/webp";
  if (t === "image/png" || t === "image/gif") return "image/png";
  return "image/jpeg";
}

export function ImageCompressTool({ language }: { language: Language }) {
  const tr = language === "tr";
  // Araç zaten anlatılmış bir sayfanın (GuestSeoToolPage) ya da Hero'nun kendi
  // tanıtım şeridinin İÇİNDEYSE, yükleme panelinin kendi başlığı tekrar etmesin.
  const { describesTool } = useToolPageContext();
  const [files, setFiles] = useState<Picked[]>([]);
  const [quality, setQuality] = useState(70);
  const [mode, setMode] = useState<Mode>("quality");
  /** Hedef boyut, KB cinsinden (kullanıcı bu birimle düşünür). */
  const [targetKb, setTargetKb] = useState(100);
  const [format, setFormat] = useState<Format>("auto");
  /** 0 = orijinal ölçü. Uzun kenar sınırı — en büyük kazancı bu sağlar. */
  const [maxDim, setMaxDim] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (files.length > 0) listRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [files.length]);


  const addFiles = useCallback((incoming: FileList | File[]) => {
    setError(null);
    const imgs = Array.from(incoming).filter((f) => f.type.startsWith("image/"));
    if (imgs.length === 0) {
      setError(tr ? "Lütfen görsel (JPG/PNG/WebP) ekleyin." : "Please add image files (JPG/PNG/WebP).");
      return;
    }
    setFiles((prev) => {
      const next = [...prev];
      for (const f of imgs) {
        if (next.length >= MAX_FILES) break;
        next.push({ id: uid(), file: f, previewUrl: URL.createObjectURL(f) });
      }
      return next;
    });
  }, [tr]);

  const remove = (id: string) =>
    setFiles((prev) => {
      const it = prev.find((p) => p.id === id);
      if (it) URL.revokeObjectURL(it.previewUrl);
      return prev.filter((p) => p.id !== id);
    });

  const reset = () => {
    files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
    setResult(null);
    setError(null);
  };

  const totalIn = files.reduce((s, f) => s + f.file.size, 0);

  const run = async () => {
    setError(null);
    if (files.length === 0) {
      setError(tr ? "En az 1 görsel ekleyin." : "Add at least 1 image.");
      return;
    }
    if (totalIn > MAX_BYTES) {
      setError(tr ? "Toplam boyut 80 MB'ı aşıyor." : "Total exceeds 80 MB.");
      return;
    }
    const q = Math.min(0.95, Math.max(0.2, quality / 100));
    const targetBytes = mode === "target" ? Math.max(1, Math.round(targetKb * 1024)) : undefined;
    const multi = files.length > 1;
    const first = files[0]!.file;
    const firstFormat = resolveFormat(format, first);
    const outName = multi
      ? "sikistirilmis-gorseller.zip"
      : `${(first.name || "gorsel").replace(/\.[^.]+$/, "")}-sikistirilmis.${extForFormat(firstFormat)}`;

    try {
      setBusy(true);
      // Sıralı işle: aynı anda 30 büyük görseli çözmek belleği şişirir.
      const outcomes: CompressOutcome[] = [];
      for (const p of files) {
        outcomes.push(
          await compressImage(p.file, {
            quality: q,
            maxDim,
            format: resolveFormat(format, p.file),
            targetBytes,
          }),
        );
      }
      const keptCount = outcomes.filter((o) => o.kept).length;
      const outSum = outcomes.reduce((n, o) => n + o.blob.size, 0);

      let outBlob: Blob;
      let filename: string;
      if (multi) {
        const entries = await Promise.all(
          outcomes.map(async (o, i) => {
            const base = (files[i]!.file.name || `gorsel-${i + 1}`).replace(/\.[^.]+$/, "");
            return { name: `${base}.${o.ext}`, data: new Uint8Array(await o.blob.arrayBuffer()) };
          }),
        );
        outBlob = new Blob([zipStore(entries) as BlobPart], { type: "application/zip" });
        filename = outName;
      } else {
        const single = outcomes[0]!;
        outBlob = single.blob;
        // Orijinali korunduysa dosya kendi uzantısıyla inmeli.
        filename = single.kept
          ? first.name
          : `${(first.name || "gorsel").replace(/\.[^.]+$/, "")}-sikistirilmis.${single.ext}`;
      }

      // Kalite bilgisi dürüstlük için taşınır: kullanıcı hedefi tutturmak uğruna
      // ne kadar kaliteden vazgeçtiğini görmeden indirmemeli.
      const kaliteler = outcomes.map((o) => o.usedQuality).filter((x): x is number => x != null);
      setResult({
        blob: outBlob,
        filename,
        count: files.length,
        inBytes: totalIn,
        outBytes: multi ? outBlob.size : outSum,
        keptCount,
        minQuality: kaliteler.length > 0 ? Math.min(...kaliteler) : null,
        ...(targetBytes
          ? {
              targetBytes,
              metCount: outcomes.filter((o) => o.targetMet).length,
              downscaledCount: outcomes.filter((o) => o.downscaledForTarget).length,
            }
          : {}),
      });
    } catch {
      setError(tr ? "İşlem sırasında bir hata oluştu." : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  // ── Sonuç — TÜM araçlarla ortak panel ─────────────────────────────────────
  if (result) {
    const saved = result.inBytes - result.outBytes;
    const pct = result.inBytes > 0 ? Math.round((saved / result.inBytes) * 100) : 0;
    return (
      <ToolResultPanel
        ratingToolSlug="gorsel-sikistir"
        blob={result.blob}
        filename={result.filename}
        language={language}
        processedOnDevice
        onClose={() => setResult(null)}
      >
        {saved > 0 ? (
          <p className="mt-5 text-[13px] font-semibold text-emerald-200">
            {humanSize(result.inBytes)} → {humanSize(result.outBytes)}{" "}
            <span className="text-emerald-300">({tr ? `%${pct} küçüldü` : `${pct}% smaller`})</span>
          </p>
        ) : saved < 0 ? (
          <p className="mt-5 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2 text-left text-[13px] font-semibold text-amber-200">
            {tr
              ? `Dosya küçülmedi, büyüdü: ${humanSize(result.inBytes)} → ${humanSize(result.outBytes)}. Seçtiğiniz biçim bu görsel için daha büyük dosya üretiyor. Daha küçük sonuç için biçimi «Yüklenenle aynı biçim» seçip tekrar deneyin.`
              : `The file did not shrink, it grew: ${humanSize(result.inBytes)} → ${humanSize(result.outBytes)}. The chosen format makes a larger file for this image. For a smaller result, choose “Same format as uploaded” and try again.`}
          </p>
        ) : (
          <p className="mt-5 text-[13px] font-semibold text-slate-300">
            {tr
              ? `Görselleriniz zaten optimize — ${humanSize(result.inBytes)} olarak korundu.`
              : `Your images were already optimized — kept at ${humanSize(result.inBytes)}.`}
          </p>
        )}
        {result.keptCount > 0 && saved > 0 ? (
          <p className="mt-1 text-[12px] text-slate-400">
            {tr
              ? `${result.keptCount} görsel zaten optimizeydi; orijinali korundu.`
              : `${result.keptCount} image(s) were already optimized; the original was kept.`}
          </p>
        ) : null}

        {/* HEDEF BOYUT — sonucu olduğu gibi söyle. Hedefe inilememişse bunu
            saklamak, kullanıcıyı başvuru ekranında hataya sokar. */}
        {result.targetBytes != null && result.metCount != null ? (
          result.metCount === result.count ? (
            <p className="mt-2 text-[12px] font-semibold text-emerald-300">
              {tr
                ? `Hedef tutturuldu: ${result.count > 1 ? "tüm görseller" : "görsel"} ${humanSize(result.targetBytes)} sınırının altında.`
                : `Target met: ${result.count > 1 ? "all images are" : "the image is"} under ${humanSize(result.targetBytes)}.`}
            </p>
          ) : (
            <p className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2 text-left text-[12px] text-amber-200">
              {tr
                ? `${result.count - result.metCount} görsel ${humanSize(result.targetBytes)} sınırının altına indirilemedi. En küçük hâli verildi — daha da küçültmek görseli okunamaz hâle getirirdi. Ölçüyü elle düşürmeyi ya da hedefi biraz yükseltmeyi deneyin.`
                : `${result.count - result.metCount} image(s) could not be brought under ${humanSize(result.targetBytes)}. You have the smallest version — going further would make the image unusable. Try lowering the dimensions or raising the target slightly.`}
            </p>
          )
        ) : null}

        {result.downscaledCount ? (
          <p className="mt-1 text-[12px] text-amber-300/90">
            {tr
              ? `${result.downscaledCount} görselin piksel ölçüsü küçültüldü — hedefe yalnızca kaliteyle inilemedi.`
              : `${result.downscaledCount} image(s) were reduced in dimensions — quality alone could not reach the target.`}
          </p>
        ) : null}

        {/* Ne kadar kaliteden vazgeçildiği — tahmin değil, gerçekten kullanılan değer. */}
        {result.minQuality != null ? (
          <p className="mt-1 text-[12px] text-slate-400">
            {tr
              ? `Kullanılan kalite: %${Math.round(result.minQuality * 100)} — ${kaliteYorumu(result.minQuality, true)}`
              : `Quality used: ${Math.round(result.minQuality * 100)}% — ${kaliteYorumu(result.minQuality, false)}`}
          </p>
        ) : null}
        <ValueMomentNudge language={language} source="image_compress_success" />
      </ToolResultPanel>
    );
  }

  return (
    <div className="photo-skin">
      <div className="tool-form">
        <WorkspaceUploadField
            toolId="gorsel-sikistir"
          language={language}
          accept="image/png,image/jpeg,image/jpg,image/webp"
          multiple
          disabled={busy}
          appendMode={files.length > 0}
          label={tr ? "Görselleri buraya sürükle" : "Drag your images here"}
          note={tr ? "JPG, PNG, WebP · 80 MB'a kadar" : "JPG, PNG, WebP · up to 80 MB"}
          hideHeader={describesTool}
          onFiles={(fl) => addFiles(fl)}
        />

        {files.length > 0 && (
          <>
            {/* Seçilen görseller */}
            <div className="field field--full">
              <span>
                {tr ? "Seçilen görseller" : "Selected images"} — {files.length} {tr ? "görsel" : "images"} · {humanSize(totalIn)}
              </span>
              <ul ref={listRef} className="space-y-2">
                {files.map((f) => (
                  <li key={f.id} className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                    <img src={f.previewUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-slate-100">{f.file.name}</p>
                      <p className="text-[12px] text-slate-400">{humanSize(f.file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(f.id)}
                      aria-label={tr ? "Kaldır" : "Remove"}
                      className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={reset}
                className="mt-1 inline-flex w-fit items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-semibold text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {tr ? "Tümünü sil" : "Clear all"}
              </button>
            </div>

            {/* MOD SEÇİMİ — kullanıcı ya kaliteyi ya da sonucun boyutunu belirler.
                Kurumlar şartı boyut olarak yazdığı için ikinci yol çoğu zaman
                aranan şeydir; ama varsayılanı değiştirmiyoruz. */}
            <div className="field field--full">
              <span>{tr ? "Nasıl küçültelim?" : "How should we shrink it?"}</span>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: "quality" as Mode, tr: "Ben ayarlayayım", en: "I'll adjust it" },
                  { id: "target" as Mode, tr: "Şu boyutun altına insin", en: "Keep it under a size" },
                ]).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    aria-pressed={mode === m.id}
                    className={`rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition ${
                      mode === m.id
                        ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-200"
                        : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20"
                    }`}
                  >
                    {tr ? m.tr : m.en}
                  </button>
                ))}
              </div>
              <span className="field-hint">
                {mode === "target"
                  ? tr
                    ? "Dosyanın en fazla kaç KB olacağını seçin. Fotoğrafı o boyutun altına indiririz, görüntüyü mümkün olduğunca net tutarız."
                    : "Give a size; we keep quality at the highest value that stays under it."
                  : tr
                    ? "Kaliteyi siz seçersiniz, dosya boyutu ona göre çıkar. Emin değilseniz olduğu gibi bırakın, hazır ayar iyi sonuç verir."
                    : "You set the quality; the size follows from it."}
              </span>
            </div>

            {mode === "target" && (
              <div className="field field--full">
                <span>{tr ? "Dosya en fazla kaç KB olsun?" : "How many KB at most?"}</span>
                <div className="flex flex-wrap gap-2">
                  {TARGET_PRESETS_KB.map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => setTargetKb(kb)}
                      aria-pressed={targetKb === kb}
                      className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition ${
                        targetKb === kb
                          ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-200"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20"
                      }`}
                    >
                      {kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={5}
                  max={20480}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(5, Number(e.target.value) || 5))}
                  className="mt-2"
                  aria-label={tr ? "Hedef boyut (KB)" : "Target size (KB)"}
                />
                <span className="field-hint">
                  {tr
                    ? "KB cinsinden. Hedef çok düşükse önce kalite düşer, yetmezse görselin piksel ölçüsü küçültülür — ikisini de sonuç ekranında açıkça yazarız. Görseli kırpmanıza gerek yok; kırpmak boyutu düşürmenin yanlış yoludur, görüntünün bir kısmını kaybedersiniz."
                    : "In KB. If the target is very low we first reduce quality, then the pixel dimensions — and we state both plainly on the result screen. You do not need to crop: cropping is the wrong way to shrink a file, it throws away part of the picture."}
                </span>
              </div>
            )}

            <div className="field--full">
              <Collapsible title={tr ? "Daha fazla seçenek (isteğe bağlı)" : "More options (optional)"} summary={`${format === "auto" ? (tr ? "Aynı tür" : "Same format") : format.replace("image/", "").toUpperCase()} · ${maxDim ? tr ? "küçültülür" : "shrunk" : tr ? "küçültme yok" : "no shrinking"}${mode === "quality" && format !== "image/png" ? " · %" + quality : ""}`}>
                <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>{tr ? "Dosya türü" : "File type"}</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="auto">{tr ? "Yüklediğinizle aynı (önerilen)" : "Same as uploaded (recommended)"}</option>
                <option value="image/webp">{tr ? "WebP — en küçük dosya (.webp)" : "WebP — smallest file (.webp)"}</option>
                <option value="image/jpeg">{tr ? "JPEG — her yerde açılır (.jpg)" : "JPEG — opens everywhere (.jpg)"}</option>
                <option value="image/png">{tr ? "PNG — kayıpsız, dosya büyük olur (.png)" : "PNG — lossless, larger file (.png)"}</option>
              </select>
              <span className="field-hint">
                {tr
                  ? "Emin değilseniz «Yüklediğinizle aynı» bırakın. Sonuç orijinalden büyük çıkarsa dosyanız olduğu gibi korunur."
                  : "If the result would be larger than the original, your file is kept as-is — nothing ever grows."}
              </span>
            </label>

            <label className="field">
              <span>{tr ? "Fotoğraf ne kadar küçülsün?" : "How much should the photo shrink?"}</span>
              <select value={maxDim} onChange={(e) => setMaxDim(Number(e.target.value))}>
                <option value={0}>{tr ? "Hiç küçültme (olduğu gibi kalsın)" : "Don't shrink (keep as is)"}</option>
                <option value={2560}>{tr ? "Az küçült — çok net kalır" : "Shrink a little — stays very sharp"}</option>
                <option value={1920}>{tr ? "Orta — ekranda ve e-postada rahat" : "Medium — fine on screen and email"}</option>
                <option value={1280}>{tr ? "Çok küçült — hızlı gönderim" : "Shrink a lot — quick to send"}</option>
                <option value={800}>{tr ? "En küçük — küçük önizleme için" : "Smallest — for small previews"}</option>
              </select>
              <span className="field-hint">
                {tr
                  ? "Fotoğrafı küçültmek dosya boyutunu en çok azaltan ayardır. Başvuru için net kalması gerekiyorsa «Hiç küçültme» deyin."
                  : "Reducing the dimensions is what shrinks the file size the most."}
              </span>
            </label>

            <label className="field field--full">
              <span>
                {tr ? "Görüntü kalitesi" : "Picture quality"}: <span className="text-nb-accent">%{quality}</span>
              </span>
              <input
                type="range"
                min={20}
                max={95}
                step={5}
                value={quality}
                disabled={format === "image/png" || mode === "target"}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="accent-cyan-500 disabled:opacity-40"
                style={{ padding: 0, border: 0, background: "transparent" }}
              />
              <span className="field-hint">
                {mode === "target"
                  ? tr
                    ? "Hedef boyut modunda kaliteyi biz seçiyoruz — hedefin altında kalan en yüksek değeri buluruz ve kaç çıktığını sonuç ekranında yazarız."
                    : "In target-size mode we choose the quality — the highest value that stays under your target — and tell you what it turned out to be."
                  : format === "image/png"
                    ? tr
                      ? "PNG kayıpsızdır — kalite ayarı işlemez. En çok kazanç için biçim olarak WebP veya JPEG seçin."
                      : "PNG is lossless — the quality slider has no effect. Pick WebP or JPEG as the format for the biggest savings."
                    : tr
                      ? "Yüksek kalite = daha net ama büyük dosya. Çoğu fotoğrafta %70 civarı gözle fark edilmez, dosyayı ciddi küçültür. Çok düşürürseniz yazılar bozulur."
                      : "Around 70% gives a big size reduction with loss that's usually invisible for photos. Below that, text and fine detail degrade first."}
              </span>
            </label>
                </div>
              </Collapsible>
            </div>
          </>
        )}

        {error && (
          <p className="field--full rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-2.5 text-[13px] text-red-300">
            {error}
          </p>
        )}

        <button type="button" className="primary-action" onClick={() => void run()} disabled={busy || files.length === 0}>
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {tr ? "İşleniyor…" : "Processing…"}
            </span>
          ) : (
            tr ? "Sıkıştır" : "Compress"
          )}
        </button>
      </div>
    </div>
  );
}
