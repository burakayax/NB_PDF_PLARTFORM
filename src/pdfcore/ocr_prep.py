"""Taranmış sayfayı OCR'dan önce okunur hale getirir: yön (90/180/270), gölge, eğrilik."""

from __future__ import annotations

import numpy as np
from PIL import Image, ImageChops, ImageFilter

_OSD_KENAR = 1600  # yön tespiti küçültülmüş görüntüde yapılır (hız)
_OSD_GUVEN = 1.0
_AZAMI_PIKSEL = 12_000_000  # daha büyük sayfada gölge düzeltme atlanır (bellek)


def _yonu_duzelt(gri: Image.Image) -> Image.Image:
    import pytesseract

    kucuk = gri
    if max(gri.size) > _OSD_KENAR:
        kucuk = gri.copy()
        kucuk.thumbnail((_OSD_KENAR, _OSD_KENAR))
    try:
        sonuc = pytesseract.image_to_osd(kucuk, config="--psm 0 -c min_characters_to_try=20",
                                         output_type=pytesseract.Output.DICT)
    except Exception:  # yazı çok azsa ya da osd verisi yoksa yön olduğu gibi kalır
        return gri
    aci = int(sonuc.get("rotate", 0)) % 360
    if aci and float(sonuc.get("orientation_conf", 0)) >= _OSD_GUVEN:
        return gri.rotate(-aci, expand=True, fillcolor=255)  # OSD saat yönünde açı verir
    return gri


def _golgeyi_duzelt(gri: Image.Image) -> Image.Image:
    """Eşit olmayan ışıkta (telefonla çekim) zemini tahmin edip böler; düz sayfaya dokunmaz."""
    if gri.width * gri.height > _AZAMI_PIKSEL:
        return gri
    kucuk = gri.resize((max(1, gri.width // 8), max(1, gri.height // 8)), Image.Resampling.BOX)
    zemin = kucuk.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(4))
    z = np.asarray(zemin)
    if float(np.percentile(z, 95)) - float(np.percentile(z, 5)) < 40:
        return gri
    buyuk = np.maximum(np.asarray(zemin.resize(gri.size, Image.Resampling.BILINEAR), dtype=np.float32), 1.0)
    duz = np.clip(np.asarray(gri, dtype=np.float32) * 255.0 / buyuk, 0, 255).astype(np.uint8)
    return Image.fromarray(duz)


def _egriligi_duzelt(gri: Image.Image) -> Image.Image:
    from src.pdf_toolkit_extra import _egrilik_acisi

    # Kenardaki siyah tarama şeritleri ölçümü bozmasın diye açı orta bölgeden ölçülür.
    w, h = gri.size
    orta = gri.crop((w // 20, h // 20, w - w // 20, h - h // 20))
    aci = _egrilik_acisi(np.asarray(orta))
    if 0.7 <= abs(aci) < 10.0:
        return gri.rotate(aci, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=255)
    return gri


def prepare_for_ocr(img: Image.Image) -> Image.Image:
    gri = img.convert("L")
    for adim in (_golgeyi_duzelt, _yonu_duzelt, _egriligi_duzelt):
        try:
            gri = adim(gri)
        except Exception:
            continue
    return gri
