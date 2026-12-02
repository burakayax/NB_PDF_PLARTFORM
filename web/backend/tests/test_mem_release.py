import asyncio

from app.core.mem_release import idle_release_loop, release_memory


def test_release_memory_hata_vermez():
    assert release_memory() in (True, False)  # Windows'ta False, Linux'ta True/False


def test_bosta_dongusu_iptal_edilebilir():
    async def run():
        t = asyncio.create_task(idle_release_loop(0.01))
        await asyncio.sleep(0.05)
        t.cancel()
        try:
            await t
        except asyncio.CancelledError:
            return True
    assert asyncio.run(run())
