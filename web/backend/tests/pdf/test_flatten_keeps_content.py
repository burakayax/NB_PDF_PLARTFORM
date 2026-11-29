"""PDF Düzleştir: doldurulan form yazıları ve işaretler çıktıda KALMALIDIR.

Eski sürüm form alanlarını sayfaya işlemeden siliyordu; kullanıcının yazdıkları kayboluyordu.
Denetimler açıklama katmanı KAPALI yapılır: yalnız sayfaya gerçekten işlenmiş olan sayılır.
"""
from __future__ import annotations

from pathlib import Path

import pikepdf
import pypdfium2 as pdfium
import pytest
from reportlab.pdfgen import canvas

from src import pdf_toolkit_extra as ptx

TURKCE = "Şükrü Çağlayan İğdır ışık"


def _form(yol: Path, donus: int = 0) -> None:
    c = canvas.Canvas(str(yol), pagesize=(400, 400))
    c.drawString(40, 370, "Ornek form")
    f = c.acroForm
    f.textfield(name="ad", x=40, y=320, width=250, height=22, value="Deniz Ornek")
    f.textfield(name="tr", x=40, y=285, width=250, height=22, value="")
    f.checkbox(name="onay", x=40, y=250, size=18, checked=True, buttonStyle="check")
    f.checkbox(name="bos", x=80, y=250, size=18, checked=False, buttonStyle="check")
    f.textfield(name="uzun", x=40, y=150, width=200, height=60, value="", fieldFlags="multiline")
    f.textfield(name="gizli", x=40, y=100, width=200, height=22, value="")
    c.linkURL("https://example.com", (40, 30, 200, 50))
    c.showPage()
    c.save()
    if donus:
        with pikepdf.open(yol, allow_overwriting_input=True) as p:
            p.pages[0].Rotate = donus
            p.save(yol)


def _baska_programla_doldur(yol: Path, degerler: dict[str, str], gizli: str | None = None) -> None:
    """Değeri yazıp görünümü güncellemeyen bir program gibi: /AP yok, NeedAppearances açık."""
    with pikepdf.open(yol, allow_overwriting_input=True) as p:
        for a in p.pages[0].Annots:
            ad = str(a.get("/T", ""))
            if ad in degerler:
                a.V = pikepdf.String(degerler[ad])
                if "/AP" in a:
                    del a["/AP"]
            if ad == gizli:
                a.F = 2  # Hidden
        p.Root.AcroForm.NeedAppearances = True
        p.save(yol)


def _sayfa_metni(yol: Path) -> str:
    belge = pdfium.PdfDocument(str(yol))
    try:
        return belge[0].get_textpage().get_text_bounded()
    finally:
        belge.close()


def _koyu_piksel(yol: Path, kutu: tuple[int, int, int, int]) -> int:
    """Açıklamalar kapalı çizimde kutunun içindeki koyu piksel sayısı (PDF koordinatı)."""
    belge = pdfium.PdfDocument(str(yol))
    try:
        resim = belge[0].render(scale=2, draw_annots=False).to_pil().convert("L")
    finally:
        belge.close()
    x0, y0, x1, y1 = kutu
    parca = resim.crop((x0 * 2, (400 - y1) * 2, x1 * 2, (400 - y0) * 2))
    return sum(1 for v in parca.getdata() if v < 100)


def _duzlestir(src: Path, tmp_path: Path, **kw) -> Path:
    out = tmp_path / "duz.pdf"
    assert ptx.flatten_pdf(str(src), str(out), **kw) is True
    return out


def test_yazilan_deger_ve_isaret_sayfada_kalir(tmp_path: Path):
    src = tmp_path / "form.pdf"
    _form(src)
    out = _duzlestir(src, tmp_path)
    assert "Deniz Ornek" in _sayfa_metni(out)
    # İşaretli kutuda işaret var; boş kutunun içi boş (kenarlar hariç).
    assert _koyu_piksel(out, (43, 253, 55, 265)) > _koyu_piksel(out, (83, 253, 95, 265))


def test_form_artik_duzenlenemez_ve_baglanti_korunur(tmp_path: Path):
    src = tmp_path / "form.pdf"
    _form(src)
    out = _duzlestir(src, tmp_path)
    with pikepdf.open(out) as p:
        assert "/AcroForm" not in p.Root
        turler = [str(a.Subtype) for a in p.pages[0].obj.get("/Annots", [])]
    assert turler == ["/Link"]


def test_gorunumu_olmayan_alanda_turkce_harfler_bozulmaz(tmp_path: Path):
    src = tmp_path / "form.pdf"
    _form(src)
    uzun = "Birinci satır\nİkinci satır çok uzun bir açıklama içeriyor ve kutuya sığması gerekiyor ŞİMDİ"
    _baska_programla_doldur(src, {"tr": TURKCE, "uzun": uzun})
    metin = " ".join(_sayfa_metni(_duzlestir(src, tmp_path)).split())
    assert TURKCE in metin
    for kelime in uzun.split():
        assert kelime in metin, kelime
    assert "Deniz Ornek" in metin


def test_gizli_alan_sayfaya_islenmez(tmp_path: Path):
    src = tmp_path / "form.pdf"
    _form(src)
    _baska_programla_doldur(src, {"gizli": "GORUNMEMELI"}, gizli="gizli")
    assert "GORUNMEMELI" not in _sayfa_metni(_duzlestir(src, tmp_path))


@pytest.mark.parametrize("donus", [90, 180, 270])
def test_dondurulmus_sayfada_icerik_ayni_yerde_kalir(tmp_path: Path, donus: int):
    src = tmp_path / "form.pdf"
    _form(src, donus)

    def ciz(yol: Path, aciklamalar: bool):
        belge = pdfium.PdfDocument(str(yol))
        try:
            if aciklamalar:
                belge.init_forms()
            return belge[0].render(scale=1).to_pil().convert("L").point(lambda v: 255 if v > 100 else 0)
        finally:
            belge.close()

    once = ciz(src, True)
    sonra = ciz(_duzlestir(src, tmp_path), False)
    farkli = sum(1 for a, b in zip(once.getdata(), sonra.getdata()) if a != b)
    assert farkli / (once.width * once.height) < 0.01


def test_fosforlu_isaret_sayfaya_islenir(tmp_path: Path):
    src = tmp_path / "isaret.pdf"
    c = canvas.Canvas(str(src), pagesize=(400, 400))
    c.drawString(40, 370, "Ornek")
    c.save()
    with pikepdf.open(src, allow_overwriting_input=True) as p:
        akim = pikepdf.Stream(p, b"0 0 0 rg 0 0 100 20 re f")
        akim.Type, akim.Subtype, akim.BBox = pikepdf.Name.XObject, pikepdf.Name.Form, [0, 0, 100, 20]
        isaret = pikepdf.Dictionary(
            Type=pikepdf.Name.Annot, Subtype=pikepdf.Name.Highlight, Rect=[100, 100, 200, 120],
            AP=pikepdf.Dictionary(N=p.make_indirect(akim)),
        )
        p.pages[0].obj["/Annots"] = pikepdf.Array([p.make_indirect(isaret)])
        p.save(src)
    out = _duzlestir(src, tmp_path)
    assert _koyu_piksel(out, (105, 105, 195, 115)) > 1000


def test_parolali_form(tmp_path: Path):
    src = tmp_path / "form.pdf"
    _form(src)
    with pikepdf.open(src, allow_overwriting_input=True) as p:
        p.save(src, encryption=pikepdf.Encryption(owner="sahip", user="1234"))
    assert "Deniz Ornek" in _sayfa_metni(_duzlestir(src, tmp_path, password="1234"))
    with pytest.raises(Exception, match="parola"):
        ptx.flatten_pdf(str(src), str(tmp_path / "x.pdf"), password="yanlis")
