"""Dönüşüm kalitesi — Word / Excel / PowerPoint / HTML → PDF ve PDF → görsel.

`test_tools_smoke.py` yalnızca "geçerli bir PDF çıktı mı" diye bakar. Burada çıktı AÇILIP içeriği doğrulanır:
Türkçe harfler, tablo hücreleri, sayfa/slayt sayısı, görsel ölçüleri. Harici program (LibreOffice, wkhtmltopdf)
yoksa ilgili test atlanır; CI'daki "Python Office Tests" işinde ikisi de kurulu olmalıdır.
"""
from __future__ import annotations

import io
import shutil
import sys
import zipfile
from pathlib import Path

import pytest

_ROOT = Path(__file__).resolve().parents[4]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

import pypdfium2 as pdfium
from PIL import Image

import src.pdf_engine as engine
from src import pdf_toolkit_extra as ptx


def _soffice_yolu() -> str | None:
    bulunan = shutil.which("soffice") or shutil.which("libreoffice")
    if bulunan:
        return bulunan
    for aday in (r"C:\Program Files\LibreOffice\program\soffice.exe",):
        if Path(aday).exists():
            return aday
    return None


needs_office = pytest.mark.skipif(
    shutil.which("soffice") is None and shutil.which("libreoffice") is None and _soffice_yolu() is None,
    reason="LibreOffice yok",
)
needs_wkhtml = pytest.mark.skipif(shutil.which("wkhtmltopdf") is None, reason="wkhtmltopdf yok (yedek motor Türkçe harfleri çizemez)")

TR = "Çalışkan öğrenci ğüşıöç ĞÜŞİÖÇ"


def _pdf_metni(yol: str) -> tuple[int, str]:
    d = pdfium.PdfDocument(yol)
    n = len(d)
    metin = " ".join(d[i].get_textpage().get_text_range() for i in range(n))
    d.close()
    return n, " ".join(metin.split())


@pytest.fixture(scope="module", autouse=True)
def _soffice_yolda():
    """LibreOffice PATH'te değilse (ör. Windows kurulumu) bu modül için PATH'e ekler."""
    yol = _soffice_yolu()
    if yol and shutil.which("soffice") is None and shutil.which("libreoffice") is None:
        import os

        os.environ["PATH"] = os.environ.get("PATH", "") + os.pathsep + str(Path(yol).parent)
    yield


@needs_office
def test_word_turkce_tablo_ve_sayfa_sonu_korunur(tmp_path):
    from docx import Document

    doc = Document()
    doc.add_heading("Hizmet Sözleşmesi", 0)
    doc.add_paragraph(f"{TR}. Tutar: 1.250,75 TL")
    t = doc.add_table(rows=2, cols=2)
    t.style = "Table Grid"
    t.cell(0, 0).text = "Kalem"
    t.cell(0, 1).text = "Tutar şğ"
    t.cell(1, 0).text = "Hizmet"
    t.cell(1, 1).text = "250,15"
    doc.add_page_break()
    doc.add_paragraph("İkinci sayfa metni")
    src = tmp_path / "belge.docx"
    doc.save(str(src))
    out = tmp_path / "belge_out.pdf"
    assert engine.word_to_pdf(str(src), str(out))
    n, metin = _pdf_metni(str(out))
    assert n == 2
    for parca in (TR, "1.250,75", "Tutar şğ", "250,15", "İkinci sayfa metni"):
        assert parca in metin, f"{parca!r} PDF'te yok"


@needs_office
def test_excel_turkce_ve_sayilar_korunur(tmp_path):
    from openpyxl import Workbook

    wb = Workbook()
    ws = wb.active
    ws.title = "Satışlar"
    ws.append(["Ürün", "Adet", "Tutar"])
    ws.append(["Çay şekeri", 3, 12.5])
    ws.append(["Süt ğ", 4, 100])
    ws.column_dimensions["A"].width = 24
    src = tmp_path / "tablo.xlsx"
    wb.save(str(src))
    out = tmp_path / "tablo_out.pdf"
    assert engine.excel_to_pdf(str(src), str(out))
    n, metin = _pdf_metni(str(out))
    assert n >= 1
    for parca in ("Ürün", "Çay şekeri", "Süt ğ", "100"):
        assert parca in metin, f"{parca!r} PDF'te yok"


@needs_office
def test_sunum_slayt_sayisi_ve_turkce_korunur(tmp_path):
    from pptx import Presentation

    prs = Presentation()
    for i in range(3):
        s = prs.slides.add_slide(prs.slide_layouts[1])
        s.shapes.title.text = f"Başlık {i + 1} ğüş"
        s.placeholders[1].text = f"Müşteri memnuniyeti {i + 1}"
    src = tmp_path / "sunum.pptx"
    prs.save(str(src))
    out = tmp_path / "sunum_out.pdf"
    assert ptx.pptx_to_pdf(str(src), str(out))
    n, metin = _pdf_metni(str(out))
    assert n == 3
    assert "Başlık 3 ğüş" in metin and "Müşteri memnuniyeti 2" in metin


@needs_wkhtml
def test_html_turkce_harfler_ve_tablo(tmp_path):
    html = (
        "<html><head><meta charset='utf-8'><style>td{border:1px solid #000}</style></head><body>"
        f"<h1>Fatura Özeti</h1><p>{TR} ₺</p>"
        "<table><tr><td>Hizmet</td><td>1.250,75 ₺</td></tr></table></body></html>"
    )
    out = tmp_path / "h.pdf"
    assert ptx.html_to_pdf_file(html, str(out))
    n, metin = _pdf_metni(str(out))
    assert n == 1
    for parca in ("Fatura Özeti", TR, "1.250,75 ₺"):
        assert parca in metin


def test_excel_yedek_motor_turkce_harfleri_kutu_cizmez(tmp_path):
    """LibreOffice/Excel yokken devreye giren yedek yol Türkçe harfleri (ş ğ ı İ) çizebilmeli."""
    from openpyxl import Workbook

    wb = Workbook()
    ws = wb.active
    ws.append(["Ürün", "Tarih"])
    ws.append(["şğüöç İĞ", __import__("datetime").date(2026, 1, 5)])
    src = tmp_path / "y.xlsx"
    wb.save(str(src))
    out = tmp_path / "y.pdf"
    engine._excel_to_pdf_reportlab(str(src), str(out))
    n, metin = _pdf_metni(str(out))
    assert "şğüöç İĞ" in metin
    assert "05.01.2026" in metin  # ham "2026-01-05 00:00:00" değil

    # Tabloyu çizen yazı tipi gömülü bir Unicode yazı tipi olmalı (yerleşik Helvetica Türkçe harfleri kutu çizer).
    import pikepdf

    with pikepdf.open(str(out)) as p:
        yazi_tipleri = {str(f.get("/BaseFont")) for pg in p.pages for f in (pg.Resources.get("/Font") or {}).values()}
    assert any("+" in ad and any(k in ad for k in ("Liberation", "DejaVu", "Arial")) for ad in yazi_tipleri), yazi_tipleri


def test_pdf_gorsele_300dpi_ve_dogru_olcu(tmp_path):
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    kaynak = tmp_path / "k.pdf"
    c = canvas.Canvas(str(kaynak), pagesize=A4)
    for i in range(3):
        c.drawString(72, 760, f"Sayfa {i + 1}")
        c.showPage()
    c.save()
    for bicim, uzanti in (("jpg", ".jpg"), ("png", ".png"), ("tiff", ".tiff")):
        z = ptx.pdf_to_images_zip(str(kaynak), str(tmp_path), image_format=bicim)
        with zipfile.ZipFile(z) as zf:
            adlar = sorted(zf.namelist())
            assert len(adlar) == 3 and all(a.endswith(uzanti) for a in adlar)
            im = Image.open(io.BytesIO(zf.read(adlar[0])))
            # A4 = 8,27 × 11,69 inç; 300 dpi → ~2480 × 3508
            assert abs(im.size[0] - 2480) <= 3 and abs(im.size[1] - 3508) <= 3
            assert round(im.info["dpi"][0]) == 300
        (tmp_path / "sayfalar.zip").unlink()
