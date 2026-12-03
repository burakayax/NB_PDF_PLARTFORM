"""Araç denetimi düzeltmeleri: form değerleri korunur, yan/ters sayfa düz okunur, Excel'de kod ve binlik."""

from __future__ import annotations

import docx
import pikepdf
import pytest
from reportlab.pdfgen import canvas

from src import pdf_engine as engine
from src import pdf_toolkit_extra as ptx
from src.pdfcore import PdfiumReader


def _form(path):
    c = canvas.Canvas(str(path))
    c.drawString(60, 780, "Basvuru Formu")
    c.acroForm.textfield(name="ad", x=140, y=732, width=250, height=22, value="Ayse Yilmaz")
    c.save()
    return str(path)


def _fields(path):
    with pikepdf.open(path) as pdf:
        form = pdf.Root.get("/AcroForm")
        return [] if form is None else [(str(f["/T"]), str(f["/V"])) for f in form.Fields]


def test_merge_keeps_filled_fields_and_renames_duplicates(tmp_path):
    f = _form(tmp_path / "f.pdf")
    out = str(tmp_path / "o.pdf")
    engine.merge_pdfs([f, f], out)
    assert _fields(out) == [("ad", "Ayse Yilmaz"), ("ad_2", "Ayse Yilmaz")]


@pytest.mark.parametrize("islem", ["ayikla", "sirala", "serpistir"])
def test_page_operations_keep_filled_fields(tmp_path, islem):
    f = _form(tmp_path / "f.pdf")
    out = str(tmp_path / "o.pdf")
    if islem == "ayikla":
        engine.extract_pages(f, [1], out)
    elif islem == "sirala":
        ptx.organize_pdf(f, out, [1])
    else:
        ptx.alternate_mix_pdfs([f, f], out)
    assert _fields(out)[0] == ("ad", "Ayse Yilmaz")


@pytest.mark.parametrize("islem", ["boyutlandir", "cevir"])
def test_resize_and_flip_bake_field_values_into_page(tmp_path, islem):
    f = _form(tmp_path / "f.pdf")
    out = str(tmp_path / "o.pdf")
    if islem == "boyutlandir":
        ptx.resize_pdf_pages(f, out, size="a5")
    else:
        ptx.flip_pdf(f, out)
    with PdfiumReader(out) as r:
        assert "Ayse Yilmaz" in r.text(0)


def _lines(path, rotate):
    c = canvas.Canvas(str(path))
    for k in range(6):
        c.drawString(60, 780 - k * 20, f"{k + 1}. satir duz okunmali")
    c.save()
    with pikepdf.open(str(path), allow_overwriting_input=True) as pdf:
        pdf.pages[0].obj["/Rotate"] = rotate
        pdf.save(str(path))
    return str(path)


@pytest.mark.parametrize("rotate", [90, 180, 270])
def test_pdf_to_word_reads_sideways_pages_upright(tmp_path, rotate):
    src = _lines(tmp_path / "s.pdf", rotate)
    out = str(tmp_path / "o.docx")
    engine.pdf_to_word(src, out)
    metin = "\n".join(p.text for p in docx.Document(out).paragraphs)
    assert "satir duz okunmali" in metin


@pytest.mark.parametrize(
    "ham, beklenen",
    [
        ("00123", ("00123", False)),
        ("05321234567", ("05321234567", False)),
        ("1234567890123456", ("1234567890123456", False)),
        ("1.250", (1250, True)),
        ("1.250,50", (1250.5, True)),
        ("0,50", (0.5, True)),
        ("1,250.75", (1250.75, True)),
        ("12", (12, True)),
    ],
)
def test_excel_cell_value(ham, beklenen):
    assert engine._excel_hucre_degeri(ham) == beklenen


def test_pdf_to_excel_without_text_raises_clear_message(tmp_path):
    src = str(tmp_path / "bos.pdf")
    c = canvas.Canvas(src)
    c.rect(10, 10, 100, 100)
    c.save()
    with pytest.raises(Exception, match="okunacak metin yok"):
        engine.pdf_text_to_excel(src, str(tmp_path / "o.xlsx"), preserve_tables=True)
