"""PDF Düzenle — demo hesabında paketi değil demo ayarı belirler; ret misafir hakkına düşmez."""

import asyncio
import io

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from reportlab.pdfgen import canvas

from app.api import tool_routes_extra as tr
from app.core import saas_gate
from app.main import app

client = TestClient(app)
AUTH = {"Authorization": "Bearer x"}


def _pdf() -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf)
    c.drawString(72, 720, "Merhaba")
    c.save()
    return buf.getvalue()


def _analyze():
    return client.post("/api/pdf-analyze", files={"file": ("a.pdf", _pdf(), "application/pdf")}, headers=AUTH)


def _setup(monkeypatch, *, editor: dict, decision: dict | None = None, plan: str = "PRO"):
    """Kimlik ve hak sorgusunu taklit eder; paket sayacına dokunulup dokunulmadığını kaydeder."""
    seen: dict[str, list] = {"checks": [], "daily": []}

    async def identity(token):
        return {"role": "USER", "plan": plan, "user_id": "demo-1", "demo_editor": editor}

    async def check(token, tool_id, **_kw):
        seen["checks"].append(tool_id)
        return decision or {"allowed": True}

    async def daily(key, *, peek=False, plan=None):
        seen["daily"].append(key)
        return {"allowed": True, "used": 0, "limit": 5, "resetAt": None}

    monkeypatch.setattr(tr, "saas_user_identity", identity)
    monkeypatch.setattr(tr, "entitlement_check", check)
    monkeypatch.setattr(tr, "consume_editor_download", daily)
    return seen


def test_open_demo_editor_works_without_plan_counter(monkeypatch):
    seen = _setup(monkeypatch, editor={"allowed": True, "translateAllowed": False, "message": None}, plan="FREE")
    r = _analyze()
    assert r.status_code == 200, r.text
    assert seen["checks"] == ["pdf-duzenle"]
    assert not seen["daily"]


def test_closed_demo_editor_is_refused_even_on_paid_plan(monkeypatch):
    seen = _setup(monkeypatch, editor={"allowed": False, "translateAllowed": False, "message": "Bu araç demo hesabınızda kapalı."})
    r = _analyze()
    assert r.status_code == 403, r.text
    assert "demo hesabınızda kapalı" in r.text
    assert not seen["daily"]  # misafir ya da paket hakkına düşmedi
    assert client.get("/api/edit-text/quota", headers=AUTH).status_code == 403


def test_exhausted_demo_rights_are_refused_with_node_message(monkeypatch):
    _setup(
        monkeypatch,
        editor={"allowed": True, "translateAllowed": False, "message": None},
        decision={"allowed": False, "reason": "demo_total_limit", "message": "Demo işlem hakkınız bitti."},
    )
    r = _analyze()
    assert r.status_code == 403, r.text
    assert "Demo işlem hakkınız bitti" in r.text


def test_entitlement_check_forwards_demo_message(monkeypatch):
    """Diğer bütün araç uçlarının geçtiği ortak kapı da demo açıklamasını aynen iletir."""

    class Reply:
        status_code = 200

        def json(self):
            return {"allowed": False, "reason": "demo_tool_closed", "message": "Bu araç demo hesabınızda kapalı."}

    async def post(url, **_kw):
        return Reply()

    monkeypatch.setattr(saas_gate, "_httpx_post_json_with_retry", post)
    monkeypatch.setattr(saas_gate, "_validate_decision", lambda data: data)
    monkeypatch.setattr(saas_gate, "saas_api_base", lambda: "http://node.invalid")
    with pytest.raises(HTTPException) as error:
        asyncio.run(saas_gate.entitlement_check("x", "split"))
    assert error.value.status_code == 403
    assert error.value.detail == "Bu araç demo hesabınızda kapalı."
    # İndirme/önizleme uçları kararı kendileri işler.
    decision = asyncio.run(saas_gate.entitlement_check("x", "split", reject_plan_locked=False))
    assert decision["allowed"] is False


def test_locked_tool_uses_demo_explanation_when_node_sends_one():
    demo = saas_gate.PlanLockedError("compress", {"message": "Bu araç demo hesabınızda kapalı."})
    assert saas_gate.plan_locked_payload(demo)["detail"] == "Bu araç demo hesabınızda kapalı."
    normal = saas_gate.PlanLockedError("compress", {})
    assert "planınızı yükseltin" in saas_gate.plan_locked_payload(normal)["detail"]
