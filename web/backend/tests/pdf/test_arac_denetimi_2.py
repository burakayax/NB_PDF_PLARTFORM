"""Araç denetimi 2 — PDF'ten Görselleri Çıkar ve PDF'ten PDF/A'ya.

Gerçek PDF'ler üretilir, çıktı AÇILIP ölçülür (piksel, saydamlık, belge künyesi, görsel eşitlik).
PDF/A kütüphanesi (pdftopdfa) kurulu değilse yalnız PDF/A testleri atlanır; CI'da kurulu olmalıdır.
"""
from __future__ import annotations

import io
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

import pytest

_ROOT = Path(__file__).resolve().parents[4]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

import pikepdf
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from src import pdf_toolkit_extra as ptx

try:
    import pdftopdfa  # noqa: F401

    PDFA_OK = True
except Exception:  # pragma: no cover
    PDFA_OK = False

needs_pdfa = pytest.mark.skipif(not PDFA_OK, reason="pdftopdfa kurulu değil (CI/üretim imajında olmalı)")


# ─── Üreticiler ───────────────────────────────────────────────────────────────
def _foto(w: int, h: int) -> Image.Image:
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        for x in range(w):
            px[x, y] = (x * 255 // w, y * 255 // h, (x + y) % 256)
    return im


def _pdf_gorselli(path: Path, sayfa: int = 3) -> Path:
    """Her sayfada AYNI JPEG + yarı saydam PNG logo + gri görsel bulunan PDF."""
    jpg = path.parent / "a.jpg"
    _foto(300, 200).save(jpg, quality=92)
    logo = Image.new("RGBA", (120, 120), (255, 0, 0, 128))
    logo_p = path.parent / "logo.png"
    logo.save(logo_p)
    gri = path.parent / "gri.png"
    Image.new("L", (100, 80), 90).save(gri)
    c = canvas.Canvas(str(path), pagesize=A4)
    for _ in range(sayfa):
        c.drawImage(str(jpg), 50, 500, 200, 130)
        c.drawImage(str(logo_p), 300, 500, 100, 100, mask="auto")
        c.drawImage(str(gri), 50, 300, 100, 80)
        c.showPage()
    c.save()
    return path


def _pdf_metinli(path: Path, sayfa: int = 2) -> Path:
    c = canvas.Canvas(str(path), pagesize=A4)
    for i in range(sayfa):
        c.setFont("Helvetica", 14)
        c.drawString(72, 760, f"Calisan ogrenci sayfa {i + 1}")
        c.showPage()
    c.save()
    return path


def _zip_gorselleri(zip_path: str) -> dict[str, Image.Image]:
    out = {}
    with zipfile.ZipFile(zip_path) as zf:
        for ad in zf.namelist():
            im = Image.open(io.BytesIO(zf.read(ad)))
            im.load()
            out[ad] = im
    return out


# ─── Görselleri Çıkar ─────────────────────────────────────────────────────────
class TestGorselleriCikar:
    def test_ayni_gorsel_bir_kez_cikar_ve_boyutlar_korunur(self, tmp_path):
        pdf = _pdf_gorselli(tmp_path / "g.pdf", sayfa=3)
        z = ptx.extract_images_zip(str(pdf), str(tmp_path))
        gorseller = _zip_gorselleri(z)
        # 3 sayfada aynı 3 görsel: tekilleştirilir
        assert len(gorseller) == 3
        boyutlar = sorted(im.size for im in gorseller.values())
        assert boyutlar == [(100, 80), (120, 120), (300, 200)]

    def test_jpeg_yeniden_kodlanmadan_ozgun_baytlarla_cikar(self, tmp_path):
        pdf = _pdf_gorselli(tmp_path / "g.pdf", sayfa=1)
        z = ptx.extract_images_zip(str(pdf), str(tmp_path))
        with zipfile.ZipFile(z) as zf:
            jpgler = [n for n in zf.namelist() if n.endswith(".jpg")]
            assert len(jpgler) == 1
            assert zf.read(jpgler[0]) == (tmp_path / "a.jpg").read_bytes()

    def test_saydam_logo_saydamligini_korur(self, tmp_path):
        """Yarı saydam PNG, siyah/renkli zeminli düz görsel olarak çıkmamalı (alfa korunur)."""
        pdf = _pdf_gorselli(tmp_path / "g.pdf", sayfa=1)
        z = ptx.extract_images_zip(str(pdf), str(tmp_path))
        logo = [im for im in _zip_gorselleri(z).values() if im.size == (120, 120)][0]
        assert logo.mode == "RGBA"
        alfa = logo.getchannel("A")
        assert alfa.getextrema() == (128, 128)
        assert logo.getpixel((5, 5))[:3] == (255, 0, 0)

    def test_dondurulmus_sayfada_da_calisir(self, tmp_path):
        pdf = _pdf_gorselli(tmp_path / "g.pdf", sayfa=2)
        with pikepdf.open(str(pdf)) as p:
            for sayfa in p.pages:
                sayfa.Rotate = 90
            p.save(str(tmp_path / "r.pdf"))
        z = ptx.extract_images_zip(str(tmp_path / "r.pdf"), str(tmp_path))
        assert len(_zip_gorselleri(z)) == 3

    def test_sifreli_pdf_parola_ister_yanlis_parola_hata_dogru_parola_calisir(self, tmp_path):
        pdf = _pdf_gorselli(tmp_path / "g.pdf", sayfa=1)
        with pikepdf.open(str(pdf)) as p:
            p.save(str(tmp_path / "s.pdf"), encryption=pikepdf.Encryption(user="abc123", owner="own"))
        with pytest.raises(Exception, match="parola"):
            ptx.extract_images_zip(str(tmp_path / "s.pdf"), str(tmp_path))
        with pytest.raises(Exception, match="hatal"):
            ptx.extract_images_zip(str(tmp_path / "s.pdf"), str(tmp_path), password="yanlis")
        z = ptx.extract_images_zip(str(tmp_path / "s.pdf"), str(tmp_path), password="abc123")
        assert len(_zip_gorselleri(z)) == 3

    def test_gorselsiz_pdf_bos_zip_degil_aciklayici_hata_verir(self, tmp_path):
        pdf = _pdf_metinli(tmp_path / "m.pdf")
        with pytest.raises(Exception, match="gömülü görsel"):
            ptx.extract_images_zip(str(pdf), str(tmp_path))
        assert not (tmp_path / "gorseller.zip").exists()

    def test_bozuk_ve_bos_dosya_hata_verir(self, tmp_path):
        (tmp_path / "bozuk.pdf").write_bytes(_pdf_gorselli(tmp_path / "g.pdf").read_bytes()[:700])
        (tmp_path / "bos.pdf").write_bytes(b"")
        for ad in ("bozuk.pdf", "bos.pdf"):
            with pytest.raises(Exception):
                ptx.extract_images_zip(str(tmp_path / ad), str(tmp_path))

    def test_buyuk_gorsel_olculerini_korur(self, tmp_path):
        buyuk = tmp_path / "buyuk.jpg"
        _foto(3000, 2000).save(buyuk, quality=90)
        c = canvas.Canvas(str(tmp_path / "b.pdf"), pagesize=A4)
        c.drawImage(str(buyuk), 20, 200, 550, 366)
        c.showPage()
        c.save()
        z = ptx.extract_images_zip(str(tmp_path / "b.pdf"), str(tmp_path))
        (im,) = _zip_gorselleri(z).values()
        assert im.size == (3000, 2000)


# ─── PDF/A ────────────────────────────────────────────────────────────────────
def _bilgi(path: str):
    with pikepdf.open(path) as p:
        meta = p.open_metadata()
        return {
            "sayfa": len(p.pages),
            "part": meta.get("pdfaid:part"),
            "conf": meta.get("pdfaid:conformance"),
            "cikti_niyeti": "/OutputIntents" in p.Root,
            "sifreli": p.is_encrypted,
        }


def _veraPDF_var() -> str | None:
    return shutil.which("verapdf")


@needs_pdfa
class TestPdfA:
    @pytest.mark.parametrize("surum,part", [("2b", "2"), ("3b", "3")])
    def test_belge_kunyesi_ve_cikti_niyeti(self, tmp_path, surum, part):
        src = _pdf_metinli(tmp_path / "m.pdf", sayfa=3)
        out = tmp_path / "o.pdf"
        r = ptx.pdf_to_pdfa(str(src), str(out), surum=surum)
        assert r["surum"] == surum
        b = _bilgi(str(out))
        assert b["part"] == part and b["conf"] == "B"
        assert b["cikti_niyeti"] and not b["sifreli"]
        assert b["sayfa"] == 3

    def test_gorunum_degismez_piksel_piksel(self, tmp_path):
        import pypdfium2 as pdfium
        from PIL import ImageChops

        src = _pdf_gorselli(tmp_path / "g.pdf", sayfa=2)
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(src), str(out), surum="2b")
        a, b = pdfium.PdfDocument(str(src)), pdfium.PdfDocument(str(out))
        assert len(a) == len(b)
        for i in range(len(a)):
            fark = ImageChops.difference(
                a[i].render(scale=1).to_pil().convert("RGB"), b[i].render(scale=1).to_pil().convert("RGB")
            )
            assert fark.getbbox() is None, f"sayfa {i + 1} görünümü değişti"

    def test_turkce_gomulu_yazi_tipi_metin_korunur(self, tmp_path):
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont

        font = Path(r"C:\Windows\Fonts\arial.ttf")
        if not font.exists():
            font = Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf")
        if not font.exists():
            pytest.skip("Unicode yazı tipi yok")
        pdfmetrics.registerFont(TTFont("Denetim", str(font)))
        c = canvas.Canvas(str(tmp_path / "t.pdf"), pagesize=A4)
        c.setFont("Denetim", 14)
        c.drawString(72, 760, "Çalışkan öğrenci ğüşiöç İĞÜŞÖÇ")
        c.save()
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(tmp_path / "t.pdf"), str(out), surum="2b")
        import pypdfium2 as pdfium

        metin = pdfium.PdfDocument(str(out))[0].get_textpage().get_text_range()
        assert "Çalışkan öğrenci ğüşiöç İĞÜŞÖÇ" in metin

    def test_dondurulmus_sayfa_korunur(self, tmp_path):
        src = _pdf_metinli(tmp_path / "m.pdf", sayfa=1)
        with pikepdf.open(str(src)) as p:
            p.pages[0].Rotate = 90
            p.save(str(tmp_path / "r.pdf"))
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(tmp_path / "r.pdf"), str(out))
        with pikepdf.open(str(out)) as p:
            assert int(p.pages[0].get("/Rotate", 0)) == 90

    def test_duzenleme_kisitli_belge_cevrilir(self, tmp_path):
        """Açılış parolası olmayan ama kopyalama/düzenleme kısıtlı belge (çok yaygın) çevrilebilmeli."""
        src = _pdf_metinli(tmp_path / "m.pdf")
        with pikepdf.open(str(src)) as p:
            p.save(
                str(tmp_path / "k.pdf"),
                encryption=pikepdf.Encryption(user="", owner="own", allow=pikepdf.Permissions(extract=False, modify_other=False)),
            )
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(tmp_path / "k.pdf"), str(out))
        assert not _bilgi(str(out))["sifreli"]

    def test_acilis_parolali_belge_dogrudan_cevrilmez(self, tmp_path):
        src = _pdf_metinli(tmp_path / "m.pdf")
        with pikepdf.open(str(src)) as p:
            p.save(str(tmp_path / "s.pdf"), encryption=pikepdf.Encryption(user="abc", owner="own"))
        with pytest.raises(Exception, match="PDF/A"):
            ptx.pdf_to_pdfa(str(tmp_path / "s.pdf"), str(tmp_path / "o.pdf"))

    def test_bos_ve_bozuk_girdi_ve_gecersiz_surum_hata_verir(self, tmp_path):
        (tmp_path / "bos.pdf").write_bytes(b"")
        (tmp_path / "x.pdf").write_bytes(b"merhaba dunya")
        for ad in ("bos.pdf", "x.pdf"):
            with pytest.raises(Exception, match="PDF/A"):
                ptx.pdf_to_pdfa(str(tmp_path / ad), str(tmp_path / "o.pdf"))
        with pytest.raises(Exception, match="Geçersiz"):
            ptx.pdf_to_pdfa(str(_pdf_metinli(tmp_path / "m.pdf")), str(tmp_path / "o.pdf"), surum="1b")

    def test_cok_sayfali_belge_sayfa_sayisini_korur(self, tmp_path):
        src = _pdf_metinli(tmp_path / "m.pdf", sayfa=60)
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(src), str(out))
        assert _bilgi(str(out))["sayfa"] == 60

    @pytest.mark.skipif(_veraPDF_var() is None, reason="veraPDF kurulu değil (isteğe bağlı sektör doğrulayıcısı)")
    @pytest.mark.parametrize("surum", ["2b", "3b"])
    def test_verapdf_dogrulamasindan_gecer(self, tmp_path, surum):
        src = _pdf_gorselli(tmp_path / "g.pdf", sayfa=2)
        out = tmp_path / "o.pdf"
        ptx.pdf_to_pdfa(str(src), str(out), surum=surum)
        r = subprocess.run([_veraPDF_var(), "-f", surum, "--format", "text", str(out)], capture_output=True, text=True)
        assert r.stdout.startswith("PASS"), r.stdout[:300]
