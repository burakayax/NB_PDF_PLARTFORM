"""Hassas Veri Gizle'nin güvenlik kuralları.

* Taranmış (yalnız görüntü) sayfada silinecek metin yoktur → belge reddedilir.
* Silinirken yalnız ORTASI seçilen bilginin kutusunda kalan harf silinir. Eskiden satır
  yüksekliğindeki harf kutusu silme kutusuna ucundan değince komşu satır da siliniyordu.
"""
from __future__ import annotations

from typing import Any, Callable, Sequence

# Ön yüzdeki karşılığı: web/frontend/src/lib/scannedPdf.ts (aynı eşikler).
MIN_PAGE_TEXT_CHARS = 30
MIN_IMAGE_SHARE = 0.5

Rect = tuple[float, float, float, float]

SCANNED_MESSAGE = (
    "Bu PDF'in {pages}. sayfası taranmış (sayfanın fotoğrafı). Fotoğraftaki yazıları güvenli biçimde "
    "silemiyoruz; bilgileriniz gizlenmeden kalabilirdi. Bu yüzden taranmış belgeleri kabul etmiyoruz. "
    "Yazıları fareyle seçilebilen bir PDF yükleyin."
)
MISSING_MESSAGE = (
    "Seçtiğiniz şu bilgileri belgede bulamadık: {items}. Yarım gizlenmiş bir dosya vermemek için hiçbir "
    "dosya oluşturmadık. Bu işaretleri kaldırıp tekrar deneyebilirsiniz; o zaman bu bilgiler gizlenmez."
)
# Boşluksuz hali bundan kısa terimlerde gevşek arama yapılmaz (alakasız yerler silinmesin).
MIN_LOOSE_CHARS = 6


def missing_message(missing: Sequence[str]) -> str:
    shown = [f"«{' '.join(t.split())[:60]}»" for t in missing[:5]]
    if len(missing) > 5:
        shown.append(f"ve {len(missing) - 5} bilgi daha")
    return MISSING_MESSAGE.format(items=", ".join(shown))


def find_rects(reader: Any, page_index: int, term: str) -> list[Rect]:
    """Birebir eşleşmeler + (yeterince uzun terimde) satır/boşluk farkıyla yazılmış eşleşmeler."""
    rects = list(reader.search_rects(page_index, term))
    if len("".join(term.split())) >= MIN_LOOSE_CHARS:
        for r in reader.search_rects_loose(page_index, term):
            if r not in rects:
                rects.append(r)
    return rects
LEFTOVER_MESSAGE = (
    "Seçtiğiniz bilgilerin tamamını belgeden kaldıramadık. Yarım gizlenmiş bir dosya vermemek için "
    "işlemi durdurduk."
)


def scanned_pages(reader: Any) -> list[int]:
    """Taranmış sayfaların numaraları (1'den başlar): neredeyse metinsiz VE büyük kısmı görüntü."""
    out: list[int] = []
    for i in range(len(reader)):
        if len("".join(reader.text(i).split())) >= MIN_PAGE_TEXT_CHARS:
            continue
        if reader.image_share(i) >= MIN_IMAGE_SHARE:
            out.append(i + 1)
    return out


def glyph_center_inside(rects: Sequence[Rect]) -> Callable[[Any], bool]:
    def keep(g: Any) -> bool:
        cx, cy = (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2
        return any(r[0] <= cx <= r[2] and r[1] <= cy <= r[3] for r in rects)

    return keep


def has_leftover(reader: Any, terms: Sequence[str]) -> bool:
    """Üretilen belgede seçilen bilgilerden biri hâlâ okunabiliyor mu?"""
    return any(find_rects(reader, i, t) for i in range(len(reader)) for t in terms)
