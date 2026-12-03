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


def test_flip_bakes_field_values_into_page(tmp_path):
    f = _form(tmp_path / "f.pdf")
    out = str(tmp_path / "o.pdf")
    ptx.flip_pdf(f, out)
    with PdfiumReader(out) as r:
        assert "Ayse Yilmaz" in r.text(0)


def test_resize_keeps_form_links_and_bookmarks(tmp_path):
    src = str(tmp_path / "s.pdf")
    c = canvas.Canvas(src, pagesize=(600, 800))
    c.bookmarkPage("bir")
    c.addOutlineEntry("Bolum", "bir")
    c.drawString(60, 740, "web baglantisi")
    c.linkURL("https://example.com", (60, 736, 200, 752))
    c.acroForm.textfield(name="ad", x=140, y=600, width=200, height=20, value="Ayse Yilmaz")
    c.showPage()
    c.drawString(60, 740, "ikinci")
    c.save()
    with pikepdf.open(src, allow_overwriting_input=True) as pdf:
        with pdf.open_outline() as outline:
            outline.root[0].destination = pikepdf.Array([pdf.pages[0].obj, pikepdf.Name.XYZ, 60, 740, 0])
        pdf.save(src)

    out = str(tmp_path / "o.pdf")
    ptx.resize_pdf_pages(src, out, size="custom", custom_w_mm=105.8333, custom_h_mm=141.1111)  # 300×400 pt

    assert _fields(out) == [("ad", "Ayse Yilmaz")]
    with pikepdf.open(out) as pdf:
        annots = {str(a["/Subtype"]): [round(float(v)) for v in a["/Rect"]] for a in pdf.pages[0].obj["/Annots"]}
        assert annots == {"/Link": [30, 368, 100, 376], "/Widget": [70, 300, 170, 310]}
        assert [round(float(v)) for v in pdf.pages[0].obj["/MediaBox"]] == [0, 0, 300, 400]
        with pdf.open_outline() as outline:
            hedef = outline.root[0].destination
        assert [round(float(v)) for v in list(hedef)[2:4]] == [30, 370]
    with PdfiumReader(out) as r:
        assert "web baglantisi" in r.text(0)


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
