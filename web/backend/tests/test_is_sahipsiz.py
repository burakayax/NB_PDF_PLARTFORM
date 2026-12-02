from app.core import jobs


def _job(status="running", seen_ago=0.0):
    return {"status": status, "cancelled": False, "last_seen": jobs._now() - seen_ago, "started_at": jobs._now()}


def test_durum_sorgusu_kesilen_is_iptal_olur():
    j = _job(seen_ago=jobs._orphan_seconds() + 5)
    jobs._mark_orphan(j)
    assert j["cancelled"] is True


def test_yakin_zamanda_sorulan_is_surer():
    j = _job(seen_ago=5)
    jobs._mark_orphan(j)
    assert j["cancelled"] is False


def test_biten_ise_dokunulmaz():
    j = _job(status="completed", seen_ago=9999)
    jobs._mark_orphan(j)
    assert j["cancelled"] is False
