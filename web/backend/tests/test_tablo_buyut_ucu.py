"""/api/pdf-tablo-buyut: seçenekler motora ulaşır, ücretli kapı dosyadan önce çalışır, hata anlaşılır."""
import pikepdf
import pytest
from fastapi import HTTPException

import app.api.tool_routes_extra as tre
from tests.pdf.test_tablo_buyut import _belge
from tests.test_rakip_farklari_uclar import _AUTH, _pdf_bayt, client, yakala  # noqa: F401


def _gonder(veri: bytes, **alanlar):
    return client.post("/api/pdf-tablo-buyut", headers=_AUTH,
                       files={"file": ("a.pdf", veri, "application/pdf")}, data=alanlar)


@pytest.fixture()
def tablo(tmp_path):
    _belge(tmp_path / "t.pdf", sayfa=2)
    return (tmp_path / "t.pdf").read_bytes()


def _boyut(yol):
    with pikepdf.open(yol) as p:
        return [float(v) for v in p.pages[0].mediabox][2:]


def test_varsayilan_dikey(yakala, tablo):
    r = _gonder(tablo)
    assert r.status_code == 200, r.text
    assert r.json()["filename"].endswith(".pdf")
    g, y = _boyut(yakala)
    assert g < y


def test_yatay_secenegi(yakala, tablo):
    r = _gonder(tablo, orientation="landscape", tighten="false", repeat_header="false")
    assert r.status_code == 200, r.text
    g, y = _boyut(yakala)
    assert g > y


def test_gecersiz_degerler_varsayilana_duser(yakala, tablo):
    r = _gonder(tablo, orientation="../../etc", tighten="<script>")
    assert r.status_code == 200, r.text
    g, y = _boyut(yakala)
    assert g < y


def test_tablosuz_dosyada_anlasilir_hata(yakala):
    r = _gonder(_pdf_bayt(1))
    assert 400 <= r.status_code < 500, r.text
    assert "tablo" in r.json()["detail"].lower()


def test_plan_disindaki_kullanici_islem_yaptiramaz(yakala, tablo, monkeypatch):
    async def _red(*_a, **_k):
        raise HTTPException(status_code=403, detail="Bu araç planınızda yok.")

    monkeypatch.setattr(tre, "entitlement_check", _red)
    r = _gonder(tablo)
    assert r.status_code == 403
    assert not yakala.exists()


def test_kimliksiz_istek_reddedilir(tablo):
    r = client.post("/api/pdf-tablo-buyut", files={"file": ("a.pdf", tablo, "application/pdf")})
    assert r.status_code in (401, 403)
