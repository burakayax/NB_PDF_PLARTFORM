"""Hassas Veri Gizle: komşu satır korunur, taranmış belge reddedilir, yarım sonuç verilmez."""
from __future__ import annotations

import asyncio
import hashlib
import io
import json

import httpx
import pikepdf
import pypdfium2 as pdfium
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from PIL import Image
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

from app.api import tool_routes_extra
from app.core import redact_hidden, saas_gate
from app.main import app

TC = "10000000146"
CALLS: list[tuple[str, str]] = []


@pytest.fixture(autouse=True)
def _no_rate_limit(monkeypatch):
    monkeypatch.setattr(tool_routes_extra.limiter, "enabled", False)


@pytest.fixture(autouse=True)
def _member(monkeypatch):
    """Bu dosyadaki silme testleri izinli üye gibi çalışır; kapı ayrıca sınanır."""

    async def allow(token: str, doc_sha256: str) -> None:
        assert token == "uye" and len(doc_sha256) == 64
        CALLS.append(("izin", doc_sha256))

    async def consume(token: str, doc_sha256: str) -> None:
        CALLS.append(("harca", doc_sha256))

    CALLS.clear()
    monkeypatch.setattr(saas_gate, "require_redact_access", allow)
    monkeypatch.setattr(saas_gate, "consume_redact_access", consume)


def _pdf(draw) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=(595, 842))
    draw(c)
    c.save()
    return buf.getvalue()


def _post(data: bytes, terms: list[str], token: str | None = "uye"):
    return TestClient(app).post(
        "/api/redact-pdf",
        headers={"Authorization": f"Bearer {token}"} if token else {},
        files={"file": ("a.pdf", data, "application/pdf")},
        data={"terms": json.dumps(terms)},
    )


def _text(data: bytes) -> str:
    doc = pdfium.PdfDocument(data)
    try:
        return "".join("".join(doc[i].get_textpage().get_text_range().split()) for i in range(len(doc)))
    finally:
        doc.close()


@pytest.mark.parametrize("font", ["Helvetica", "Times-Roman"])
@pytest.mark.parametrize("spacing", [1.5, 1.15, 1.0, 0.95, 0.9, 0.85, 0.8])
def test_only_selected_value_is_removed(font, spacing):
    def draw(c):
        c.setFont(font, 11)
        c.drawString(72, 700 + 11 * spacing, "Tarih: 01.01.2020 yukaridaki satir")
        c.drawString(72, 700, f"TC No: {TC} ayni satir 05.06.2021")
        c.drawString(72, 700 - 11 * spacing, "Tarih: 12.03.2024 alttaki satir")

    res = _post(_pdf(draw), [TC])
    assert res.status_code == 200, res.text
    out = _text(res.content)
    assert TC not in out
    for kept in ("Tarih:01.01.2020yukaridakisatir", "05.06.2021", "Tarih:12.03.2024alttakisatir", "TCNo:"):
        assert kept in out


def _image_page(c):
    c.drawImage(ImageReader(Image.new("RGB", (600, 850), "white")), 0, 0, 595, 842)


def test_scanned_pdf_is_rejected_with_reason():
    res = _post(_pdf(_image_page), [TC])
    assert res.status_code == 422
    assert "taranmış" in res.json()["detail"]


def test_one_scanned_page_rejects_whole_document():
    def draw(c):
        c.drawString(72, 700, f"TC No: {TC} bu sayfada yazi secilebilir durumda")
        c.showPage()
        _image_page(c)

    res = _post(_pdf(draw), [TC])
    assert res.status_code == 422
    assert "2. sayfası" in res.json()["detail"]


def test_text_page_with_small_logo_is_accepted():
    def draw(c):
        c.drawString(72, 700, f"TC No: {TC}")
        c.drawImage(ImageReader(Image.new("RGB", (80, 40), "red")), 40, 780, 80, 40)

    assert _post(_pdf(draw), [TC]).status_code == 200


def test_nothing_found_is_not_reported_as_success():
    res = _post(_pdf(lambda c: c.drawString(72, 700, "Bu belgede aranan bilgi yer almiyor.")), [TC])
    assert res.status_code == 422
    assert TC in res.json()["detail"]


def test_one_missing_value_means_no_file_at_all():
    data = _pdf(lambda c: c.drawString(72, 700, f"TC No: {TC} kayit bilgisi bu satirda"))
    res = _post(data, [TC, "Olmayan Mahalle 12"])
    assert res.status_code == 422
    assert res.headers["content-type"].startswith("application/json")
    detail = res.json()["detail"]
    assert "«Olmayan Mahalle 12»" in detail and f"«{TC}»" not in detail
    assert "hiçbir dosya oluşturmadık" in detail


def test_value_split_over_two_lines_or_spaced_differently_is_removed():
    def draw(c):
        c.drawString(72, 700, "Adres: Cumhuriyet Mahallesi Lale")
        c.drawString(72, 684, "Sokak No 5 Trabzon")
        c.drawString(72, 640, "Yetkili: Ayse    Yilmaz imza atti")

    res = _post(_pdf(draw), ["Cumhuriyet Mahallesi Lale Sokak No 5", "Ayse Yilmaz"])
    assert res.status_code == 200, res.text
    out = _text(res.content)
    for gone in ("Cumhuriyet", "Mahallesi", "Sokak", "Ayse", "Yilmaz"):
        assert gone not in out
    for kept in ("Adres:", "Trabzon", "Yetkili:", "imzaatti"):
        assert kept in out


def test_value_found_exactly_on_one_page_is_also_removed_where_split():
    def draw(c):
        c.drawString(72, 700, "Birinci sayfa: Ayse Yilmaz tarafindan duzenlendi")
        c.showPage()
        c.drawString(72, 700, "Ikinci sayfa sonunda yazan isim: Ayse")
        c.drawString(72, 684, "Yilmaz tarafindan onaylandi")

    res = _post(_pdf(draw), ["Ayse Yilmaz"])
    assert res.status_code == 200, res.text
    assert "Ayse" not in _text(res.content) and "Yilmaz" not in _text(res.content)


def test_guest_gets_no_output():
    res = _post(_pdf(lambda c: c.drawString(72, 700, f"TC No: {TC}")), [TC], token=None)
    assert res.status_code == 401


def test_member_without_right_gets_no_output(monkeypatch):
    async def deny(token: str, doc_sha256: str) -> None:
        raise HTTPException(status_code=403, detail="hak yok")

    monkeypatch.setattr(saas_gate, "require_redact_access", deny)
    res = _post(_pdf(lambda c: c.drawString(72, 700, f"TC No: {TC}")), [TC])
    assert res.status_code == 403
    assert res.headers["content-type"].startswith("application/json")


@pytest.mark.parametrize("status,expected", [(200, None), (401, 401), (403, 403), (404, 503), (500, 503)])
def test_gate_stays_closed_unless_node_approves(monkeypatch, status, expected):
    real_client = httpx.AsyncClient
    transport = httpx.MockTransport(lambda request: httpx.Response(status, json={"message": "x"}))
    monkeypatch.undo()
    monkeypatch.setattr(saas_gate.httpx, "AsyncClient", lambda **kw: real_client(transport=transport))
    if expected is None:
        asyncio.run(saas_gate.require_redact_access("t", "a" * 64))
        asyncio.run(saas_gate.consume_redact_access("t", "a" * 64))
        return
    for call in (saas_gate.require_redact_access, saas_gate.consume_redact_access):
        with pytest.raises(HTTPException) as err:
            asyncio.run(call("t", "a" * 64))
        assert err.value.status_code == expected


def test_included_redaction_is_spent_only_when_a_file_is_delivered():
    data = _pdf(lambda c: c.drawString(72, 700, f"TC No: {TC} kayit bilgisi bu satirda"))
    sha = hashlib.sha256(data).hexdigest()
    assert _post(data, [TC, "Olmayan Mahalle 12"]).status_code == 422
    assert CALLS == [("izin", sha)]
    CALLS.clear()
    assert _post(data, [TC]).status_code == 200
    assert CALLS == [("izin", sha), ("harca", sha)]


def test_no_file_when_consume_is_refused(monkeypatch):
    async def refuse(token: str, doc_sha256: str) -> None:
        raise HTTPException(status_code=403, detail="hak yok")

    monkeypatch.setattr(saas_gate, "consume_redact_access", refuse)
    res = _post(_pdf(lambda c: c.drawString(72, 700, f"TC No: {TC} kayit bilgisi bu satirda")), [TC])
    assert res.status_code == 403
    assert res.headers["content-type"].startswith("application/json")


# ── Sayfa yazısı dışındaki yerler ────────────────────────────────────────────

_BASE_LINE = "Bu belge deneme amaciyla hazirlanmistir ve sayfada yeterince metin vardir."


def _body(extra=None, pages: int = 1) -> bytes:
    def draw(c):
        for _ in range(pages):
            c.setFont("Helvetica", 12)
            c.drawString(72, 750, f"TC Kimlik No: {TC}")
            c.drawString(72, 700, _BASE_LINE)
            if extra:
                extra(c)
            c.showPage()

    return _pdf(draw)


def _edit(data: bytes, fn) -> bytes:
    with pikepdf.open(io.BytesIO(data)) as pdf:
        fn(pdf)
        out = io.BytesIO()
        pdf.save(out)
        return out.getvalue()


def _traces(data: bytes) -> list[str]:
    """Dosyanın içinde (açılmış akışlar, metin değerleri, ekler) numaradan kalan izler."""
    needles = [TC.encode(), TC.encode("utf-16-be"), TC.encode().hex().encode(), TC.encode().hex().upper().encode()]
    found: list[str] = []
    with pikepdf.open(io.BytesIO(data)) as pdf:
        def walk(o, depth=0):
            if depth > 8:
                return
            if isinstance(o, pikepdf.String):
                if TC in str(o):
                    found.append("metin")
                return
            if isinstance(o, pikepdf.Stream):
                try:
                    raw = o.read_bytes()
                except Exception:
                    raw = o.read_raw_bytes()
                if any(n in raw for n in needles):
                    found.append(f"akis {o.get('/Subtype', o.get('/Type', ''))}")
            if isinstance(o, (pikepdf.Stream, pikepdf.Dictionary)):
                values = [o[k] for k in list(o.keys())]
            elif isinstance(o, pikepdf.Array):
                values = list(o)
            else:
                return
            for v in values:
                if not getattr(v, "is_indirect", False):
                    walk(v, depth + 1)

        for obj in pdf.objects:
            walk(obj)
        walk(pdf.trailer)
    return found


def _add_annot(pdf, annot):
    page = pdf.pages[0]
    if "/Annots" not in page.obj:
        page.obj.Annots = pikepdf.Array()
    page.obj.Annots.append(pdf.make_indirect(annot))


def _note(pdf):
    _add_annot(pdf, pikepdf.Dictionary(Type=pikepdf.Name.Annot, Subtype=pikepdf.Name.Text,
                                       Rect=[400, 700, 420, 720], Contents=pikepdf.String(f"Not: TC {TC}")))


def _link(url):
    def add(pdf):
        _add_annot(pdf, pikepdf.Dictionary(Type=pikepdf.Name.Annot, Subtype=pikepdf.Name.Link, Rect=[72, 600, 300, 620],
                                           A=pikepdf.Dictionary(S=pikepdf.Name.URI, URI=pikepdf.String(url))))
    return add


def _info(pdf):
    pdf.docinfo["/Title"] = f"Basvuru {TC}"
    pdf.docinfo["/Subject"] = "100 000 001 46"


def _xmp(pdf):
    with pdf.open_metadata(set_pikepdf_as_editor=False, update_docinfo=False) as m:
        m["dc:title"] = f"Basvuru {TC}"


def _outline(pdf):
    with pdf.open_outline() as o:
        o.root.append(pikepdf.OutlineItem(f"Kisi {TC}", 0))


def _attachment(pdf):
    pdf.attachments["kisi.txt"] = f"TC {TC}".encode()


def _field(c):
    c.acroForm.textfield(name="tc", value=TC, x=72, y=520, width=200, height=20)
    c.acroForm.textfield(name="sehir", value="Trabzon", x=72, y=480, width=200, height=20)


HIDDEN = {
    "form": lambda: _body(_field),
    "not": lambda: _edit(_body(), _note),
    "baglanti": lambda: _edit(_body(), _link(f"https://ornek.test/k?tc={TC}")),
    "ozellik": lambda: _edit(_body(), _info),
    "xmp": lambda: _edit(_body(), _xmp),
    "yer-imi": lambda: _edit(_body(), _outline),
    "ek-dosya": lambda: _edit(_body(), _attachment),
}


@pytest.mark.parametrize("place", sorted(HIDDEN))
def test_value_is_removed_from_hidden_places(place):
    data = HIDDEN[place]()
    assert _traces(data)
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []
    assert "yeterincemetin" in _text(r.content)
    with pikepdf.open(io.BytesIO(r.content)) as pdf:
        assert len(pdf.attachments) == 0
        assert "100 000 001 46" not in str(pdf.docinfo.get("/Subject", ""))


def test_other_form_values_stay_visible():
    r = _post(HIDDEN["form"](), [TC])
    assert r.status_code == 200, r.text
    assert "Trabzon" in _text(r.content)


def test_value_that_is_only_in_a_form_field_is_found_and_removed():
    def draw(c):
        c.setFont("Helvetica", 12)
        c.drawString(72, 700, _BASE_LINE)
        _field(c)

    r = _post(_pdf(draw), [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []
    assert "Trabzon" in _text(r.content)


def test_unrelated_link_stays_and_attachment_is_dropped():
    data = _edit(_edit(_body(), _link("https://ornek.test/yardim")), _attachment)
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    with pikepdf.open(io.BytesIO(r.content)) as pdf:
        uris = [str(a.A.URI) for a in pdf.pages[0].obj.get("/Annots", [])]
        assert uris == ["https://ornek.test/yardim"]
        assert len(pdf.attachments) == 0


def test_text_inside_reused_block_leaves_no_old_copy_in_the_file():
    """Silinen yazı iç içe bir blokta ise eski (silinmemiş) blok dosyada kalmamalı."""
    def draw(c):
        c.beginForm("blok")
        c.setFont("Helvetica", 12)
        c.drawString(72, 750, f"TC Kimlik No: {TC}")
        c.drawString(72, 700, _BASE_LINE)
        c.endForm()
        for _ in range(3):
            c.doForm("blok")
            c.showPage()

    data = _pdf(draw)
    assert _traces(data)
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []
    assert _text(r.content).count("yeterincemetin") == 3


def test_tagged_text_property_is_masked():
    def tag(pdf):
        page = pdf.pages[0]
        contents = page.obj.Contents
        parts = [contents] if isinstance(contents, pikepdf.Stream) else list(contents)
        body = b"\n".join(s.read_bytes() for s in parts)
        page.obj.Contents = pdf.make_stream(b"/Span <</ActualText (" + TC.encode() + b")>> BDC\n" + body + b"\nEMC\n")

    data = _edit(_body(), tag)
    assert _traces(data)
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []


def test_page_thumbnail_is_removed():
    def thumb(pdf):
        t = pdf.make_stream(b"\x00" * 100, Width=10, Height=10, ColorSpace=pikepdf.Name.DeviceGray, BitsPerComponent=8)
        pdf.pages[0].obj.Thumb = t

    r = _post(_edit(_body(), thumb), [TC])
    assert r.status_code == 200, r.text
    with pikepdf.open(io.BytesIO(r.content)) as pdf:
        assert "/Thumb" not in pdf.pages[0].obj


def test_rotated_page_with_form_field():
    data = _edit(_body(_field), lambda pdf: pdf.pages[0].rotate(90, relative=True))
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []
    assert "Trabzon" in _text(r.content)


def test_multi_page_with_shared_image_and_fonts_stays_intact():
    logo = Image.new("RGB", (40, 40), (200, 30, 30))
    data = _body(lambda c: c.drawImage(ImageReader(logo), 500, 780, 40, 40), pages=3)
    r = _post(data, [TC])
    assert r.status_code == 200, r.text
    assert _traces(r.content) == []
    doc = pdfium.PdfDocument(r.content)
    try:
        for i in range(3):
            assert "yeterincemetin" in "".join(doc[i].get_textpage().get_text_range().split())
            px = doc[i].render(scale=1).to_pil().convert("RGB").getpixel((520, 842 - 800))
            assert px[0] > 150 and px[1] < 90
    finally:
        doc.close()


def test_short_term_does_not_damage_technical_records():
    pdf = pikepdf.new()
    pdf.add_blank_page()
    info = pikepdf.Dictionary(Registry=pikepdf.String("Adobe"), Ordering=pikepdf.String("Identity"), Supplement=0)
    font = pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name.Font, CIDSystemInfo=info))
    pdf.Root.Deneme = pikepdf.Array([font])
    redact_hidden.scrub(pdf, ["den"])
    assert str(pdf.Root.Deneme[0].CIDSystemInfo.Ordering) == "Identity"
