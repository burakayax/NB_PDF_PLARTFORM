"""Bellek ağırlıklı iş kapısı: küçük işler beklemez, ağır işler sığdığı kadar, sıra plana göre."""

from __future__ import annotations

import asyncio
import threading
import time

import pytest

from app.core import mem_gate
from app.core.mem_gate import PLAN_RANKS, _Gate


@pytest.fixture(autouse=True)
def _fresh_gate():
    yield
    mem_gate.reset_gate()


def _admit(gate: _Gate, cost: int, rank: int = 1) -> tuple[bool, int, int]:
    cost = gate.clamp(cost)
    ticket = gate.new_ticket(cost, rank)
    return gate.try_admit(ticket, cost), ticket, cost


def test_butce_sunucu_bellegine_gore_buyur():
    kucuk = mem_gate.compute_budget_mb(512, 300)
    buyuk = mem_gate.compute_budget_mb(2048, 450)
    daha_buyuk = mem_gate.compute_budget_mb(4096, 450)
    assert kucuk == 64
    assert 1300 < buyuk < 1500
    assert daha_buyuk > buyuk + 1500


def test_on_kucuk_is_ayni_anda_calisir():
    gate = _Gate(1450)
    assert all(_admit(gate, 45)[0] for _ in range(10))


def test_agir_isler_sigdigi_kadar_ayni_anda():
    gate = _Gate(1450)
    # 100 MB'lık iki sunum dönüşümü birlikte sığar, üçüncüsü bekler.
    assert _admit(gate, 387)[0]
    assert _admit(gate, 387)[0]
    ok, ticket, cost = _admit(gate, 387)
    assert not ok
    gate.release(387)
    assert gate.try_admit(ticket, cost)


def test_agir_is_beklerken_kucukler_gecer():
    gate = _Gate(1450)
    assert _admit(gate, 5000)[0]  # dev iş: bütçeden büyük, yine de (tek başına) çalışır
    assert not _admit(gate, 700)[0]
    assert _admit(gate, 45)[0]
    assert _admit(gate, 90)[0]


def test_dev_is_baska_agir_is_bitmeden_girmez():
    gate = _Gate(1450)
    assert _admit(gate, 400)[0]
    ok, ticket, cost = _admit(gate, 5000)
    assert not ok
    gate.release(400)
    assert gate.try_admit(ticket, cost)


def test_kucuk_sunucuda_agir_isler_tek_tek():
    gate = _Gate(64)
    assert _admit(gate, 45)[0]
    assert not _admit(gate, 45)[0]


def test_oncelik_sirasi_business_pro_plus_starter_ucretsiz_misafir():
    gate = _Gate(1450)
    assert _admit(gate, 5000)[0]
    sira = ["MISAFIR", "FREE", "STARTER", "PLUS", "PRO", "BUSINESS"]  # en kötü geliş sırası
    bekleyen = {ad: _admit(gate, 5000, PLAN_RANKS.get(ad, mem_gate.GUEST_RANK))[1:] for ad in sira}
    gate.release(gate.clamp(5000))
    girenler = []
    while bekleyen:
        for ad, (ticket, cost) in list(bekleyen.items()):
            if gate.try_admit(ticket, cost):
                girenler.append(ad)
                del bekleyen[ad]
                gate.release(cost)
                break
        else:
            pytest.fail("sıradaki iş içeri alınmadı")
    assert girenler == ["BUSINESS", "PRO", "PLUS", "STARTER", "FREE", "MISAFIR"]


def test_ayni_planda_once_gelen_once_girer():
    gate = _Gate(1450)
    assert _admit(gate, 5000)[0]
    ilk = _admit(gate, 5000, 4)[1:]
    ikinci = _admit(gate, 5000, 4)[1:]
    gate.release(gate.clamp(5000))
    assert not gate.try_admit(*ikinci)
    assert gate.try_admit(*ilk)


def test_uzun_bekleyen_alt_plan_sonsuza_kadar_geride_kalmaz(monkeypatch):
    gate = _Gate(1450)
    saat = [1000.0]
    monkeypatch.setattr(mem_gate.time, "monotonic", lambda: saat[0])
    assert _admit(gate, 5000)[0]
    misafir = _admit(gate, 5000, mem_gate.GUEST_RANK)[1:]
    saat[0] += 6 * mem_gate.AGING_STEP_SEC  # altı basamak yükseldi
    business = _admit(gate, 5000, PLAN_RANKS["BUSINESS"])[1:]
    gate.release(gate.clamp(5000))
    assert not gate.try_admit(*business)
    assert gate.try_admit(*misafir)


def test_uzun_bekleyen_agir_is_kucuk_is_akininda_sirasini_alir(monkeypatch):
    gate = _Gate(1450)
    saat = [1000.0]
    monkeypatch.setattr(mem_gate.time, "monotonic", lambda: saat[0])
    assert all(_admit(gate, 140)[0] for _ in range(5))  # 700 MB küçük iş
    ok, ticket, cost = _admit(gate, 900)
    assert not ok
    saat[0] += mem_gate.STARVE_AFTER_SEC + 1
    assert not _admit(gate, 140)[0]  # yeni küçükler artık yalnız kendi paylarını kullanır
    for _ in range(3):
        gate.release(140)
    assert gate.try_admit(ticket, cost)


def test_agirlik_boyut_ve_sayfayla_buyur(tmp_path):
    kucuk = tmp_path / "a.bin"
    kucuk.write_bytes(b"x" * 1024 * 1024)
    buyuk = tmp_path / "b.bin"
    buyuk.write_bytes(b"x" * 100 * 1024 * 1024)
    assert mem_gate.estimate_cost_mb([str(kucuk)], page_heavy=True) < mem_gate.SMALL_LIMIT_MB
    assert 350 < mem_gate.estimate_cost_mb([str(buyuk)], page_heavy=False) < 400


def test_cok_sayfali_belge_yalniz_sayfa_isleyen_aracta_agir(tmp_path):
    import pikepdf

    import app.core.operations  # noqa: F401 — sunucudaki gibi paylaşılan src/ yolu eklensin

    yol = tmp_path / "uzun.pdf"
    pdf = pikepdf.new()
    for _ in range(1500):
        pdf.add_blank_page(page_size=(200, 200))
    pdf.save(yol)
    assert mem_gate.estimate_cost_mb([str(yol)], page_heavy=True) > 700
    assert mem_gate.estimate_cost_mb([str(yol)], page_heavy=False) <= mem_gate.SMALL_LIMIT_MB


def test_beklerken_iptal_edilen_is_siradan_cikar():
    mem_gate.reset_gate(1450)
    tutulan = mem_gate.acquire_blocking(5000, timeout=1)
    assert mem_gate.acquire_blocking(5000, timeout=5, cancelled=lambda: True) is None
    assert mem_gate.get_gate().snapshot()["heavy_waiting"] == 0
    mem_gate.release(tutulan)


def test_zaman_asimi_sirada_iz_birakmaz():
    mem_gate.reset_gate(1450)
    tutulan = mem_gate.acquire_blocking(5000, timeout=1)
    with pytest.raises(mem_gate.GateTimeout):
        mem_gate.acquire_blocking(5000, timeout=0.3)
    assert mem_gate.get_gate().snapshot()["heavy_waiting"] == 0
    mem_gate.release(tutulan)
    assert mem_gate.get_gate().snapshot()["heavy_used_mb"] == 0


def test_istek_isleri_bellege_gore_siralanir_ve_yer_geri_verilir(tmp_path, monkeypatch):
    """run_sandboxed uçtan uca: iki ağır iş üst üste binmez, küçük olan onları beklemez."""
    from app.core.pdf_sandbox import run_sandboxed

    monkeypatch.setenv("PDF_SANDBOX_ENABLED", "false")
    mem_gate.reset_gate(1450)
    buyuk = tmp_path / "b.bin"
    buyuk.write_bytes(b"x" * 300 * 1024 * 1024)
    kucuk = tmp_path / "k.bin"
    kucuk.write_bytes(b"x" * 1024)
    kayit: list[str] = []
    kilit = threading.Lock()

    def is_yap(ad: str, sure: float):
        def _run():
            with kilit:
                kayit.append(f"+{ad}")
            time.sleep(sure)
            with kilit:
                kayit.append(f"-{ad}")
            return ad

        return _run

    async def istek(ad, dosya, sure, gecikme):
        await asyncio.sleep(gecikme)
        mem_gate.note_upload(dosya)
        return await run_sandboxed(is_yap(ad, sure))

    async def hepsi():
        return await asyncio.gather(
            istek("agir1", buyuk, 0.8, 0.0), istek("agir2", buyuk, 0.1, 0.2), istek("kucuk", kucuk, 0.05, 0.4)
        )

    assert asyncio.run(hepsi()) == ["agir1", "agir2", "kucuk"]
    assert kayit.index("-kucuk") < kayit.index("-agir1")  # küçük iş ağırları beklemedi
    assert kayit.index("-agir1") < kayit.index("+agir2")  # ağırlar sırayla
    assert mem_gate.get_gate().snapshot()["heavy_used_mb"] == 0


def test_arka_plan_isi_beklerken_calisiyor_gorunur(tmp_path):
    """Kullanıcıya "sırada" yazısı çıkmaz: bekleyen iş normal çalışma mesajını gösterir."""
    from app.core.jobs import create_conversion_job, get_job_status
    from app.core.result_store import save_result_from_file

    mem_gate.reset_gate(1450)
    tutulan = mem_gate.acquire_blocking(5000, timeout=1)
    workdir = tmp_path / "is"
    workdir.mkdir()
    dosya = workdir / "b.bin"
    dosya.write_bytes(b"x" * 200 * 1024 * 1024)
    calisti = threading.Event()

    def run(_progress):
        calisti.set()
        cikti = workdir / "cikti.txt"
        cikti.write_text("tamam")
        return cikti

    mem_gate.note_upload(dosya)
    job_id = create_conversion_job(
        run=run,
        store_result=lambda p: save_result_from_file(p, p.name, "text/plain", user_id="u", thumbnail_png=None, tool="x"),
        workdir=workdir,
        owner_id="u",
        running_message="Dönüştürülüyor...",
    )
    assert not calisti.wait(0.6)
    durum = get_job_status(job_id, "u")
    assert durum["status"] == "running"
    assert durum["message"] == "Dönüştürülüyor..."
    mem_gate.release(tutulan)
    assert calisti.wait(5)
    for _ in range(50):
        if get_job_status(job_id, "u")["status"] == "completed":
            break
        time.sleep(0.1)
    assert get_job_status(job_id, "u")["status"] == "completed"
    assert mem_gate.get_gate().snapshot()["heavy_used_mb"] == 0
    mem_gate._uploads.set(())


def test_gercek_uygulamada_istek_agirligi_ve_plani_kapiya_ulasir(monkeypatch):
    """Uçtan uca: asıl uygulama (ara katmanlarıyla) → yükleme → hak denetimi → bellek kapısı."""
    import io

    from fastapi.testclient import TestClient

    import app.core.saas_gate as saas
    from app.main import app

    class _Yanit:
        status_code = 200

        def json(self):
            return {"allowed": True, "reason": "ok", "plan": "PRO", "fileSizeLimitMB": 500}

    async def _post(*_a, **_k):
        return _Yanit()

    async def _kullanici(_token):
        return "u1"

    monkeypatch.setattr(saas, "_httpx_post_json_with_retry", _post)
    import app.api.tool_routes_extra as tre

    monkeypatch.setattr(tre, "saas_current_user_id", _kullanici)

    gorulen: list[tuple[int, int]] = []
    asil = mem_gate.acquire_async

    async def _izle(cost, *, timeout):
        gorulen.append((cost, mem_gate.current_rank()))
        return await asil(cost, timeout=timeout)

    monkeypatch.setattr(mem_gate, "acquire_async", _izle)
    mem_gate.reset_gate(1450)

    from reportlab.pdfgen import canvas

    govde = io.BytesIO()
    c = canvas.Canvas(govde, pagesize=(200, 200))
    for i in range(40):
        c.drawString(20, 100, f"sayfa {i + 1}")
        c.showPage()
    c.save()

    yanit = TestClient(app).post(
        "/api/repair-pdf", headers={"Authorization": "Bearer t"},
        files={"file": ("a.pdf", govde.getvalue(), "application/pdf")},
    )
    assert yanit.status_code == 200, yanit.text
    assert gorulen, "iş kapıdan geçmedi"
    agirlik, sira = gorulen[-1]
    assert agirlik >= mem_gate.BASE_MB + 1  # 40 sayfalık dosya hesaba katıldı (dosyasız olsa 0 olurdu)
    assert sira == PLAN_RANKS["PRO"]
    assert mem_gate.get_gate().snapshot()["small_used_mb"] == 0
