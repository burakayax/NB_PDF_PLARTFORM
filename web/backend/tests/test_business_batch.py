"""Business denetimi (2026-12-01): toplu işlem sayımı, toplam boyut ve rapor bilgileri."""

from __future__ import annotations

import asyncio
import io

import pytest
from fastapi import HTTPException
from pypdf import PdfWriter

from app.core import result_store, saas_gate
from app.core.operations import add_to_upload_total


def _pdf(pages: int) -> bytes:
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=200, height=200)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_result_meta_has_page_count(tmp_path, monkeypatch):
    monkeypatch.setenv("NB_RESULT_STORE_DIR", str(tmp_path / "store"))
    monkeypatch.setattr(result_store, "_get_s3", lambda: None)
    src = tmp_path / "a.pdf"
    src.write_bytes(_pdf(3))
    handle = result_store.save_result_from_file(src, "a.pdf", "application/pdf", user_id="u1")
    assert result_store.read_meta_only(handle.result_id)["page_count"] == 3


def test_s3_upload_streams_the_file(tmp_path, monkeypatch):
    """Büyük sonuç belleğe bütün okunmadan yüklenmeli."""
    calls: dict[str, object] = {}

    class FakeS3:
        def upload_file(self, path, bucket, key, ExtraArgs=None):
            calls["upload"] = (path, key)

    monkeypatch.setattr(result_store, "_get_s3", lambda: FakeS3())
    monkeypatch.setattr(result_store, "_s3_put", lambda *a, **k: None)
    monkeypatch.setattr(result_store, "_s3_presign", lambda key: "https://example.test/x")
    src = tmp_path / "a.zip"
    src.write_bytes(b"x" * 1024)

    def _no_read(self):
        raise AssertionError("dosyanın tamamı belleğe okunmamalı")

    monkeypatch.setattr(type(src), "read_bytes", _no_read)
    handle = result_store.save_result_from_file(src, "a.zip", "application/zip", user_id="u1")
    assert handle.size_bytes == 1024
    assert calls["upload"][0] == str(src)


def test_batch_total_size_is_limited(tmp_path):
    f = tmp_path / "a.bin"
    f.write_bytes(b"x" * 600)
    total = add_to_upload_total(0, f, 1000)
    with pytest.raises(HTTPException) as err:
        add_to_upload_total(total, f, 1000)
    assert err.value.status_code == 413


def test_batch_extra_charge_sends_file_count(monkeypatch):
    sent: list[dict] = []

    class Ok:
        status_code = 200
        text = ""

    async def fake_post(url, *, headers, json_body, **kwargs):
        sent.append({"url": url, "body": json_body})
        return Ok()

    monkeypatch.setattr(saas_gate, "_httpx_post_json_with_retry", fake_post)
    asyncio.run(saas_gate.charge_batch_extra("t", "compress", 50))
    asyncio.run(saas_gate.charge_batch_extra("t", "compress", 1))
    assert [s["body"] for s in sent] == [{"toolId": "compress", "files": 50}]
    assert sent[0]["url"].endswith("/api/entitlement/charge-extra")
