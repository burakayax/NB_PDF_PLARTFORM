"""Yan ya da baş aşağı görünen sayfaları metin yönüne göre düzeltir (dönüştürmeden önce).

PDF→Word / PDF→Excel sayfayı GÖRÜNDÜĞÜ yönde okur. Metin yan veya ters görünüyorsa çıktı harf
harf alt alta ya da tersten yazılmış olur. Burada her sayfanın baskın metin yönü ölçülür ve
/Rotate, metin düz okunacak şekilde ayarlanır. İçerik ve dosyanın aslı değişmez (kopya yazılır).
"""

from __future__ import annotations

import math
import os
from collections import Counter
from typing import Dict, Optional

import pypdfium2 as pdfium
import pypdfium2.raw as pdfium_c

from . import pages as _pc
from .pdfium_io import _LOCK

_ORNEK_HARF = 400  # sayfa başına bakılan en çok karakter
_AZ_HARF = 12  # bundan az harfli sayfada karar verilmez


def sideways_pages(path: str, password: Optional[str] = None) -> Dict[int, int]:
    """{sayfa dizini: metnin düz okunması için gereken /Rotate}; yalnız değişmesi gerekenler."""
    sonuc: Dict[int, int] = {}
    with _LOCK:
        doc = pdfium.PdfDocument(path, password=(password or None))
        try:
            for i in range(len(doc)):
                page = doc[i]
                textpage = page.get_textpage()
                try:
                    n = textpage.count_chars()
                    adim = max(1, n // _ORNEK_HARF)
                    yonler: Counter = Counter()
                    for k in range(0, n, adim):
                        kod = pdfium_c.FPDFText_GetUnicode(textpage.raw, k)
                        if kod <= 32:
                            continue
                        aci = pdfium_c.FPDFText_GetCharAngle(textpage.raw, k)  # saat yönünde, radyan
                        if aci < 0:
                            continue
                        derece = math.degrees(aci)
                        yakin = round(derece / 90.0) * 90
                        if abs(derece - yakin) <= 10:  # eğik filigran vb. oy kullanmaz
                            yonler[yakin % 360] += 1
                    toplam = sum(yonler.values())
                    if toplam < _AZ_HARF:
                        continue
                    yon, adet = yonler.most_common(1)[0]
                    if adet < toplam * 0.8:
                        continue
                    gereken = (360 - yon) % 360
                    if gereken != page.get_rotation() % 360:
                        sonuc[i] = gereken
                finally:
                    textpage.close()
                    page.close()
        finally:
            doc.close()
    return sonuc


def upright_copy(path: str, workdir: str, password: Optional[str] = None) -> str:
    """Düzeltme gereken sayfa varsa `workdir` içine düz kopya yazıp yolunu, yoksa `path`i döndürür.
    Kopya parolasızdır. Ölçülemezse sessizce özgün dosyayla devam edilir."""
    try:
        duzelt = sideways_pages(path, password)
        if not duzelt:
            return path
        hedef = os.path.join(workdir, "duz_yon.pdf")
        with _pc.open_pdf(path, password, suppress_warnings=True) as pdf:
            for i, aci in duzelt.items():
                pdf.pages[i].obj["/Rotate"] = aci
            pdf.save(hedef)
        return hedef
    except Exception:
        return path
