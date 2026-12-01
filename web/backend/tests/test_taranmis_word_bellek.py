"""Taranmış belgede aslına benzeyen Word, dosya küçük olsa da sayfa başına bellek ister."""

from app.core import mem_gate


def _hazirla(tmp_path, monkeypatch, *, pages: int, scanned: bool):
    path = tmp_path / "belge.pdf"
    path.write_bytes(b"%PDF" + b"0" * 1024)
    monkeypatch.setattr(mem_gate, "_page_count", lambda _p: pages)
    monkeypatch.setattr(mem_gate, "_is_scanned", lambda _p: scanned)
    return [str(path)]


def _maliyet(files, scan_look=True):
    return mem_gate.estimate_cost_mb(files, page_heavy=True, scan_look=scan_look)


def test_elli_sayfa_olculen_artisi_karsilar(tmp_path, monkeypatch):
    # Ölçüm: 50 sayfa, tepe 863 MB; boş sunucu ≈445 MB → artış ≈420 MB.
    assert 420 <= _maliyet(_hazirla(tmp_path, monkeypatch, pages=50, scanned=True)) <= 560


def test_sinir_ustu_metinli_ve_baska_arac_etkilenmez(tmp_path, monkeypatch):
    for pages, scanned, look in ((51, True, True), (50, False, True), (50, True, False)):
        files = _hazirla(tmp_path, monkeypatch, pages=pages, scanned=scanned)
        assert _maliyet(files, look) == _maliyet(files, False)
