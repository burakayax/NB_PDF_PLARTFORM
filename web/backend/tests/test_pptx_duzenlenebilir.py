"""PDF→PPTX: yazı gerçek metin kutusu olmalı (düzenlenebilir), tablo hücreleri ayrı kutu."""
import io

from pptx import Presentation
from reportlab.pdfgen import canvas

from src.pdf_toolkit_extra import pdf_to_pptx


def _pdf(path):
    c = canvas.Canvas(str(path), pagesize=(595, 842))
    c.setFont("Helvetica", 12)
    c.drawString(60, 780, "Baslik satiri")
    c.setFont("Helvetica", 8)
    for i, (a, b) in enumerate((("103", "DN.04.001"), ("104", "DN.04.002"))):
        c.drawString(50, 700 - i * 20, a)
        c.drawString(120, 700 - i * 20, b)
    c.save()


def test_metin_kutusu_ve_hucre_ayrimi(tmp_path):
    src, out = tmp_path / "a.pdf", tmp_path / "a.pptx"
    _pdf(src)
    assert pdf_to_pptx(str(src), str(out))
    s = Presentation(str(out)).slides[0]
    texts = [x.text_frame.text for x in s.shapes if x.has_text_frame and x.text_frame.text.strip()]
    assert "Baslik satiri" in texts
    assert "DN.04.001" in texts and "103" in texts  # hücreler ayrı kutu
    assert any(x.shape_type == 13 for x in s.shapes)  # arka plan resmi
