"""Office → PDF aynı sunucuda: bellek payı dosyanın açık yazı büyüklüğünden hesaplanır."""

import zipfile

import pytest

from app.core import mem_gate


def _paket(path, *, yazi_mb: float, gorsel_mb: float = 0.0):
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("xl/worksheets/sheet1.xml", b"a" * int(yazi_mb * 1024 * 1024))
        if gorsel_mb:
            z.writestr("word/media/image1.jpg", b"b" * int(gorsel_mb * 1024 * 1024))
    return str(path)


@pytest.fixture
def buyuk_sunucu():
    mem_gate.reset_gate(1440)
    yield
    mem_gate.reset_gate(None)


def test_kucuk_dosya_bile_program_tabani_kadar_yer_ayirir(tmp_path):
    cost = mem_gate.estimate_cost_mb([_paket(tmp_path / "a.docx", yazi_mb=0.5)], page_heavy=False)
    assert cost == mem_gate.OFFICE_BASE_MB


def test_excel_agirligi_dosya_boyutuyla_degil_satir_yazisiyla_artar(tmp_path):
    # 70 bin satırlık dosya (açık yazı ~23,5 MB, diskte birkaç MB) ölçümde 1364 MB kullandı.
    path = _paket(tmp_path / "a.xlsx", yazi_mb=23.5)
    assert 1364 <= mem_gate.office_cost_mb(path) <= 1500


def test_gorselli_belge_az_artar(tmp_path):
    cost = mem_gate.office_cost_mb(_paket(tmp_path / "a.docx", yazi_mb=1, gorsel_mb=26))
    assert 650 <= cost <= 700


def test_coklu_office_dosyasi_toplanmaz_en_agiri_sayilir(tmp_path):
    files = [_paket(tmp_path / f"{i}.docx", yazi_mb=0.5) for i in range(5)]
    assert mem_gate.estimate_cost_mb(files, page_heavy=False) == mem_gate.OFFICE_BASE_MB


def test_buyuk_sunucuda_agir_office_isleri_tek_tek_calisir(buyuk_sunucu, tmp_path):
    gate = mem_gate.get_gate()
    cost = gate.clamp(mem_gate.office_cost_mb(_paket(tmp_path / "a.docx", yazi_mb=0.5)))
    first, second = gate.new_ticket(cost), gate.new_ticket(cost)
    assert gate.try_admit(first, cost)
    assert not gate.try_admit(second, cost)
    gate.release(cost)
    assert gate.try_admit(second, cost)


def test_sigmayacak_excel_reddedilir_sigan_kabul_edilir(buyuk_sunucu, tmp_path):
    assert not mem_gate.office_too_big(_paket(tmp_path / "orta.xlsx", yazi_mb=23.5))
    assert mem_gate.office_too_big(_paket(tmp_path / "dev.xlsx", yazi_mb=51))
    assert not mem_gate.office_too_big(str(tmp_path / "belge.pdf"))


def test_kucuk_sunucuda_ret_uygulanmaz(tmp_path):
    mem_gate.reset_gate(64)
    try:
        assert not mem_gate.office_too_big(_paket(tmp_path / "dev.xlsx", yazi_mb=51))
    finally:
        mem_gate.reset_gate(None)
