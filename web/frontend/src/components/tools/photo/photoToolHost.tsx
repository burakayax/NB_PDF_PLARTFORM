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
  "resim-donusturucu": L(() => import("./ImageConvertTool").then((m) => ({ default: m.ImageConvertTool }))),
  "resim-buyutme": L(() => import("./ImageUpscaleTool").then((m) => ({ default: m.ImageUpscaleTool }))),
  "toplu-resim-boyutlandirma": L(() => import("./BatchImageTool").then((m) => ({ default: m.BatchImageTool }))),
  "fotograf-kirpma": L(() => import("./ImageCropTool").then((m) => ({ default: m.ImageCropTool }))),
  "fotograf-dondurme": L(() => import("./ImageRotateTool").then((m) => ({ default: m.ImageRotateTool }))),
  "online-fotograf-duzenleme": L(() => import("./ImageAdjustTool").then((m) => ({ default: m.ImageAdjustTool }))),
  "resme-yazi-ekleme": L(() => import("./ImageTextTool").then((m) => ({ default: m.ImageTextTool }))),
  "resme-cerceve-ekleme": L(() => import("./ImageFrameTool").then((m) => ({ default: m.ImageFrameTool }))),
  "resme-filigran-ekleme": L(() => import("./ImageWatermarkTool").then((m) => ({ default: m.ImageWatermarkTool }))),
  "exif-silme": L(() => import("./ExifCleanTool").then((m) => ({ default: m.ExifCleanTool }))),
  "fotograf-bulaniklastirma": L(() => import("./ImageBlurTool").then((m) => ({ default: m.ImageBlurTool }))),
  "fotografa-telif-hakki-ekleme": L(() => import("./CopyrightTool").then((m) => ({ default: m.CopyrightTool }))),
  "exif-goruntuleyici": L(() => import("./ExifViewTool").then((m) => ({ default: m.ExifViewTool }))),
  "youtube-kucuk-resim-yapma": L(() => import("./CoverMakerTool").then((m) => ({ default: m.CoverMakerTool }))),
  "fotograf-kolaji-yapma": L(() => import("./ImageCollageTool").then((m) => ({ default: m.ImageCollageTool }))),
  "instagram-fotograf-bolme": L(() => import("./PanoramaSplitTool").then((m) => ({ default: m.PanoramaSplitTool }))),
  "fotografi-yuvarlak-yapma": L(() => import("./ProfileCircleTool").then((m) => ({ default: m.ProfileCircleTool }))),
  "fotograftan-gif-yapma": L(() => import("./GifMakerTool").then((m) => ({ default: m.GifMakerTool }))),
  "qr-kod-olusturma": L(() => import("./QrMakerTool").then((m) => ({ default: m.QrMakerTool }))),
  "toplu-dosya-adi-degistirme": L(() => import("./BatchRenameTool").then((m) => ({ default: m.BatchRenameTool }))),
  "raw-jpg-cevirme": L(() => import("./RawPreviewTool").then((m) => ({ default: m.RawPreviewTool }))),
  "resimden-renk-bulma": L(() => import("./PaletteTool").then((m) => ({ default: m.PaletteTool }))),
  "kontak-sayfasi": L(() => import("./ContactSheetTool").then((m) => ({ default: m.ContactSheetTool }))),
  "fotograf-baski-boyutu": L(() => import("./PrintSizeTool").then((m) => ({ default: m.PrintSizeTool }))),
  "resim-dpi-degistirme": L(() => import("./DpiTool").then((m) => ({ default: m.DpiTool }))),
  "vesikalik-fotograf-baski-sayfasi": L(() => import("./IdPhotoSheetTool").then((m) => ({ default: m.IdPhotoSheetTool }))),
  "tasma-payi-verme": L(() => import("./BleedTool").then((m) => ({ default: m.BleedTool }))),
  "kupa-baski-hazirlama": L(() => import("./ProductPrintTool").then((m) => ({ default: m.ProductPrintTool }))),
  "magnet-baski-sayfasi": L(() => import("./PrintSheetTool").then((m) => ({ default: m.PrintSheetTool }))),
  "resim-baski-kalitesi-kontrol": L(() => import("./PrintCheckTool").then((m) => ({ default: m.PrintCheckTool }))),
  "urun-fotografi-hazirlama": L(() => import("./ProductPhotoTool").then((m) => ({ default: m.ProductPhotoTool }))),
  "seffaf-imza-yapma": L(() => import("./SignatureTool").then((m) => ({ default: m.SignatureTool }))),
  "belge-fotografi-duzeltme": L(() => import("./DocumentFixTool").then((m) => ({ default: m.DocumentFixTool }))),
  "fotograflari-birlestirme": L(() => import("./ImageMergeTool").then((m) => ({ default: m.ImageMergeTool }))),
  "resimden-yaziya-cevir": L(() => import("./ImageTextExtractTool").then((m) => ({ default: m.ImageTextExtractTool }))),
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
