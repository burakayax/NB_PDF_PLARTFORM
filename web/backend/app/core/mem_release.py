"""İş bitince boşalan belleği işletim sistemine geri verir (Linux/glibc).

Sorun: büyük bir PDF işinden sonra Python'un boşalttığı bellek glibc tarafından tutuluyor
(parçalanma + her iş parçacığının kendi bölgesi); süreç boşta olsa da RSS yüksek kalıyor, sonraki
iş için bellek payı küçülüyor. `malloc_trim(0)` bu boş sayfaları sisteme iade eder.
Linux dışında (Windows geliştirme) hiçbir şey yapmaz.
"""
from __future__ import annotations

import asyncio
import ctypes
import gc
import logging
import sys

logger = logging.getLogger(__name__)
_libc = None


def release_memory() -> bool:
    """Çöp toplar ve boş bellek sayfalarını sisteme verir. Hata yutulur; başarıyla trim edildiyse True."""
    global _libc
    try:
        gc.collect()
        if not sys.platform.startswith("linux"):
            return False
        if _libc is None:
            _libc = ctypes.CDLL("libc.so.6")
        return bool(_libc.malloc_trim(0))
    except Exception:  # pragma: no cover - platforma bağlı
        return False


async def idle_release_loop(interval_s: float = 60.0) -> None:
    """Her `interval_s` saniyede bir belleği geri verir (iş sonrası boşta kalan bellek için güvenlik ağı)."""
    while True:
        await asyncio.sleep(interval_s)
        await asyncio.to_thread(release_memory)
