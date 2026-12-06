"""PDF → sunum: taranmış sayfa küçük biçimde saklanır; yazı katmanı parçalı okunurken kaybolmaz."""

import io
import re
import zipfile

import numpy as np
import pikepdf
from PIL import Image
from reportlab.pdfgen import canvas

import app.core.operations  # noqa: F401 — paylaşılan src/ yolu

from src import pdf_toolkit_extra as ptx


def test_yazi_katmani_parca_sinirlarinda_da_her_sayfada(tmp_path):
    yol = tmp_path / "yazili.pdf"
    c = canvas.Canvas(str(yol), pagesize=(300, 200))
    sayfa = ptx._YAZI_PARCA_SAYFA * 2 + 3
    for i in range(sayfa):
        c.drawString(40, 100, f"sayfakodu{i + 1:03d}")
        c.showPage()
    c.save()
    cikti = tmp_path / "s.pptx"
    ptx.pdf_to_pptx(str(yol), str(cikti), dpi=72)
    with zipfile.ZipFile(cikti) as z:
        for i in range(sayfa):
            xml = z.read(f"ppt/slides/slide{i + 1}.xml").decode()
            assert re.findall(r"sayfakodu\d{3}", xml) == [f"sayfakodu{i + 1:03d}"]


def test_taranmis_sayfa_jpg_duz_sayfa_png(tmp_path):
    rng = np.random.default_rng(3)
    gurultu = Image.fromarray(rng.integers(90, 200, (1100, 850), dtype=np.uint8), "L")
    tampon = io.BytesIO()
    gurultu.save(tampon, "JPEG", quality=90)
    pdf = pikepdf.new()
    gorsel = pikepdf.Stream(pdf, tampon.getvalue())
    gorsel.stream_dict = pikepdf.Dictionary(
        Type=pikepdf.Name.XObject, Subtype=pikepdf.Name.Image, Width=850, Height=1100,
        ColorSpace=pikepdf.Name.DeviceGray, BitsPerComponent=8, Filter=pikepdf.Name.DCTDecode,
    )
    taranmis = pdf.add_blank_page(page_size=(612, 792))
    taranmis.obj.Resources = pikepdf.Dictionary(XObject=pikepdf.Dictionary(Im0=gorsel))
    taranmis.obj.Contents = pikepdf.Stream(pdf, b"q 612 0 0 792 0 0 cm /Im0 Do Q")
    pdf.add_blank_page(page_size=(612, 792))
    yol = tmp_path / "karisik.pdf"
    pdf.save(yol)
    cikti = tmp_path / "s.pptx"
    ptx.pdf_to_pptx(str(yol), str(cikti), dpi=150)
    with zipfile.ZipFile(cikti) as z:
        uzantilar = sorted(n.rsplit(".", 1)[1] for n in z.namelist() if n.startswith("ppt/media/"))
    assert uzantilar == ["jpg", "png"]
