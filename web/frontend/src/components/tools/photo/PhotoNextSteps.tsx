import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { Language } from "../../../i18n/landing";
import { TOOLS } from "../../../lib/toolCatalog";
import { toolVisual } from "../../common/ToolUploadPanel";
import { normalizeInput } from "../../../lib/imageEdit";
import { nextToolsFor, OPEN_PHOTO_TOOL_EVENT, pickCarried, setPhotoHandoff } from "../../../lib/photoNext";

/** İş bitti ekranında "bu fotoğrafla sırada ne yapabilirsiniz" kartları. */
export function PhotoNextSteps({
  toolId, language, outputs = [], originals = [],
}: {
  toolId: string;
  language: Language;
  /** İşlemin ürettiği fotoğraf(lar). */
  outputs?: File[];
  /** Kullanıcının yüklediği fotoğraf(lar). */
  originals?: File[];
}) {
  const tr = language === "tr";
  const [busy, setBusy] = useState<string | null>(null);
  const { files, fromResult } = pickCarried(toolId, outputs, originals);
  const items = nextToolsFor(toolId, files).flatMap((slug) => {
    const tool = TOOLS.find((t) => t.id === slug);
    return tool ? [{ slug, copy: tr ? tool.tr : tool.en }] : [];
  });
  if (!items.length) return null;

  const many = files.length > 1;
  const heading = fromResult
    ? tr ? (many ? "Bu fotoğraflarla devam edin" : "Bu fotoğrafla devam edin") : many ? "Continue with these photos" : "Continue with this photo"
    : tr ? (many ? "Yüklediğiniz fotoğraflarla devam edin" : "Yüklediğiniz fotoğrafla devam edin") : many ? "Continue with your uploads" : "Continue with your photo";

  const go = async (slug: string) => {
    setBusy(slug);
    // iPhone HEIC gibi dosyalar her araçta açılsın diye gönderilmeden önce çevrilir.
    const ready = await Promise.all(files.map((f) => normalizeInput(f).catch(() => f)));
    setPhotoHandoff(slug, ready);
    window.dispatchEvent(new CustomEvent(OPEN_PHOTO_TOOL_EVENT, { detail: { slug, count: ready.length } }));
  };

  return (
    <div className="mt-7 border-t border-white/10 pt-5 text-left" data-testid="photo-next">
      <p className="text-center text-[15px] font-bold text-white">{heading}</p>
      <p className="mt-0.5 text-center text-[12.5px] text-slate-400">{tr ? "Yeniden yüklemeniz gerekmez." : "No need to upload again."}</p>
      <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
        {items.map(({ slug, copy }) => {
          const { Icon, tile, icon } = toolVisual(slug);
          return (
            <button
              key={slug}
              type="button"
              data-next={slug}
              disabled={busy !== null}
              onClick={() => void go(slug)}
              className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition hover:border-white/30 hover:bg-white/[0.07]"
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tile}`}>
                {busy === slug ? <Loader2 className={`h-[18px] w-[18px] animate-spin ${icon}`} aria-hidden /> : <Icon className={`h-[18px] w-[18px] ${icon}`} aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-bold text-white">{copy.name}</span>
                <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-slate-400">{copy.desc}</span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-200" aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}
