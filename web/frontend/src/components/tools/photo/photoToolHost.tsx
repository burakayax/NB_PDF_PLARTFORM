import { Suspense, type ComponentType } from "react";
import type { Language } from "../../../i18n/landing";
import { lazyWithRetry } from "../../../lib/lazyWithRetry";
import { ToolPageContext } from "../../common/toolPageContext";

/**
 * FOTOĞRAF ARAÇLARI — slug → bileşen. Her araç kendi parçasında (lazy) yüklenir; yalnız açılınca iner.
 * Yeni araç: `seo/photoTools.mjs` kaydına ekle + buraya bileşeni bağla.
 */
type Comp = ComponentType<{ language: Language }>;
const L = (f: () => Promise<{ default: Comp }>) => lazyWithRetry(f);

const COMPONENTS: Record<string, ReturnType<typeof L>> = {
  "gorsel-cevir": L(() => import("./ImageConvertTool").then((m) => ({ default: m.ImageConvertTool }))),
  "gorsel-buyut": L(() => import("./ImageUpscaleTool").then((m) => ({ default: m.ImageUpscaleTool }))),
  "toplu-gorsel": L(() => import("./BatchImageTool").then((m) => ({ default: m.BatchImageTool }))),
  "gorsel-kirp": L(() => import("./ImageCropTool").then((m) => ({ default: m.ImageCropTool }))),
  "gorsel-dondur": L(() => import("./ImageRotateTool").then((m) => ({ default: m.ImageRotateTool }))),
  "foto-duzenle": L(() => import("./ImageAdjustTool").then((m) => ({ default: m.ImageAdjustTool }))),
  "gorsel-yazi-ekle": L(() => import("./ImageTextTool").then((m) => ({ default: m.ImageTextTool }))),
  "gorsel-cerceve": L(() => import("./ImageFrameTool").then((m) => ({ default: m.ImageFrameTool }))),
  "gorsel-filigran": L(() => import("./ImageWatermarkTool").then((m) => ({ default: m.ImageWatermarkTool }))),
  "exif-temizle": L(() => import("./ExifCleanTool").then((m) => ({ default: m.ExifCleanTool }))),
  "gorsel-bulaniklastir": L(() => import("./ImageBlurTool").then((m) => ({ default: m.ImageBlurTool }))),
  "exif-telif-yaz": L(() => import("./CopyrightTool").then((m) => ({ default: m.CopyrightTool }))),
  "exif-goruntule": L(() => import("./ExifViewTool").then((m) => ({ default: m.ExifViewTool }))),
  "kapak-hazirla": L(() => import("./CoverMakerTool").then((m) => ({ default: m.CoverMakerTool }))),
  "kolaj-yap": L(() => import("./ImageCollageTool").then((m) => ({ default: m.ImageCollageTool }))),
  "panorama-bol": L(() => import("./PanoramaSplitTool").then((m) => ({ default: m.PanoramaSplitTool }))),
  "profil-yuvarlak": L(() => import("./ProfileCircleTool").then((m) => ({ default: m.ProfileCircleTool }))),
  "gif-olustur": L(() => import("./GifMakerTool").then((m) => ({ default: m.GifMakerTool }))),
  "qr-olustur": L(() => import("./QrMakerTool").then((m) => ({ default: m.QrMakerTool }))),
  "toplu-yeniden-adlandir": L(() => import("./BatchRenameTool").then((m) => ({ default: m.BatchRenameTool }))),
  "raw-cevir": L(() => import("./RawPreviewTool").then((m) => ({ default: m.RawPreviewTool }))),
  "renk-paleti": L(() => import("./PaletteTool").then((m) => ({ default: m.PaletteTool }))),
  "kontak-sayfasi": L(() => import("./ContactSheetTool").then((m) => ({ default: m.ContactSheetTool }))),
  "baski-boyutu": L(() => import("./PrintSizeTool").then((m) => ({ default: m.PrintSizeTool }))),
  "dpi-degistir": L(() => import("./DpiTool").then((m) => ({ default: m.DpiTool }))),
  "vesikalik-sayfasi": L(() => import("./IdPhotoSheetTool").then((m) => ({ default: m.IdPhotoSheetTool }))),
  "tasma-payi": L(() => import("./BleedTool").then((m) => ({ default: m.BleedTool }))),
  "urun-baski-hazirla": L(() => import("./ProductPrintTool").then((m) => ({ default: m.ProductPrintTool }))),
  "baski-sayfasi-diz": L(() => import("./PrintSheetTool").then((m) => ({ default: m.PrintSheetTool }))),
  "baski-kontrol": L(() => import("./PrintCheckTool").then((m) => ({ default: m.PrintCheckTool }))),
  "urun-fotografi": L(() => import("./ProductPhotoTool").then((m) => ({ default: m.ProductPhotoTool }))),
  "imza-seffaf": L(() => import("./SignatureTool").then((m) => ({ default: m.SignatureTool }))),
  "belge-duzelt": L(() => import("./DocumentFixTool").then((m) => ({ default: m.DocumentFixTool }))),
  "gorsel-birlestir": L(() => import("./ImageMergeTool").then((m) => ({ default: m.ImageMergeTool }))),
  "resimden-yaziya": L(() => import("./ImageTextExtractTool").then((m) => ({ default: m.ImageTextExtractTool }))),
};

export function isPhotoHostSlug(slug: string): boolean {
  return slug in COMPONENTS;
}

export function PhotoToolHost({ slug, language, fallback }: { slug: string; language: Language; fallback?: React.ReactNode }) {
  const C = COMPONENTS[slug];
  if (!C) return null;
  return (
    <ToolPageContext.Provider value={{ describesTool: true, showBenefitsAnyway: true }}>
      <Suspense fallback={fallback ?? <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />}>
        <C language={language} />
      </Suspense>
    </ToolPageContext.Provider>
  );
}
