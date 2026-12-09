import {
  Aperture, CircleUser, Combine, ScanText, Coffee, Crop, EyeOff, FileScan, Film, Frame, Grid3x3, IdCard, Image as ImageIcon, Info, Layers,
  LayoutGrid, PanelsLeftRight, Palette, PenLine, Printer, QrCode, Repeat, RotateCw, Ruler, ScanSearch, Scissors,
  ShieldOff, ShoppingBag, SlidersHorizontal, Stamp, TextCursorInput, Type, ZoomIn, type LucideIcon,
} from "lucide-react";

/** `seo/photoTools.mjs` içindeki ikon adı → lucide bileşeni. */
export const PHOTO_ICONS: Record<string, LucideIcon> = {
  Aperture, CircleUser, Combine, ScanText, Coffee, Crop, EyeOff, FileScan, Film, Frame, Grid3x3, IdCard, Image: ImageIcon, Info, Layers,
  LayoutGrid, PanelsLeftRight, Palette, PenLine, Printer, QrCode, Repeat, RotateCw, Ruler, ScanSearch, Scissors,
  ShieldOff, ShoppingBag, SlidersHorizontal, Stamp, TextCursorInput, Type, ZoomIn,
};
