"""Bellek ağırlıklı iş kapısı: sunucunun belleği neyi kaldırıyorsa o kadar ağır iş aynı anda çalışır.

Her işe dosya boyutu ve sayfa sayısından tahmini bir bellek ağırlığı verilir. Toplam ağırlık bütçeyi
aşacaksa yeni AĞIR iş sessizce bekler (kullanıcıya ayrı bir "sıradasınız" durumu gösterilmez; yalnız
işlem süresi uzar). KÜÇÜK işler ağır işlerin arkasında beklemez: onlar için ayrı bir pay boş tutulur.

Bekleyen ağır işlerde sıra PLANA göredir: Business > Pro > Plus > Starter > ücretsiz > misafir; aynı
plandakiler geliş sırasıyla. Alt planlar sonsuza kadar beklemesin diye her ``AGING_STEP_SEC`` bekleme
işi bir basamak yukarı taşır. Çalışmakta olan iş kesilmez.

Bütçe sunucudan okunur (konteyner bellek sınırı − uygulamanın boştaki kullanımı − emniyet payı); sunucu
büyütülünce kendiliğinden artar. ``PDF_MEM_BUDGET_MB`` ile elle de verilebilir.

Ağırlık katsayıları 2026-12-01'de 2 GB tavanla yapılan ölçümlerden gelir (taranmış 100/200/400 MB ve
1500 sayfalık belge; ölçülen tepe artışının biraz üstünde tutuldu).

Kapı işlem (process) başınadır: ``WEB_CONCURRENCY`` 1'den büyük yapılırsa her işçi kendi bütçesini
sayar ve toplam bellek aşılabilir.
"""

from __future__ import annotations

import asyncio
import contextlib
import itertools
import logging
import os
import threading
import time
import zipfile
from collections.abc import Callable, Iterable
from contextvars import ContextVar
from pathlib import Path

logger = logging.getLogger(__name__)

BASE_MB = 40
PER_FILE_MB = 3.2
# Belleği dosya boyutuyla daha az büyüten dönüşümler (2026-12-01 düzeltmesinden sonra, 470 MB'lık
# 500 sayfalık taranmış belge: sunum +523 MB, görsele çevirme +29 MB). Pay bırakılarak:
_PER_FILE_BY_PATH = {"pdf-to-ppt": 1.6, "pdf-to-image": 1.0}
PER_PAGE_HEAVY_MB = 0.5
PER_PAGE_LIGHT_MB = 0.05
SMALL_LIMIT_MB = 150
"""Bu ağırlığa kadar olan iş "küçük"tür: ağır işlerin kuyruğuna girmez."""
SMALL_RESERVE_MB = 300
"""Ağır işlerin dokunamadığı pay (küçük işler hep geçebilsin)."""
STARVE_AFTER_SEC = 30.0
"""Bekleyen ağır iş bu süreyi aşarsa küçükler yalnız kendi paylarını kullanır (ağır iş de sırasını alsın)."""
_DEFAULT_BUDGET_MB = 1450  # sınır okunamazsa (Windows geliştirme): 2 GB sunucu varsayımı
_MIN_BASELINE_MB = 350  # sonradan yüklenen kütüphaneler için boştaki kullanımın alt sınırı
_POLL_SEC = 0.2
AGING_STEP_SEC = 120.0
# Office → PDF (LibreOffice) ayrı hesaplanır: bellek dosya boyutuyla değil, sıkıştırılmış paketin AÇIK yazı
# büyüklüğüyle (Excel'de satır sayısı) artar. 2026-12-01 ölçümü (Windows, tepe): küçük dosya ve 26-52 MB
# görselli Word/sunum ≈620 MB; Excel 30 bin satır 672, 70 bin 1364, 150 bin 1916 MB; Word 1000 sayfa 867 MB.
OFFICE_BASE_MB = 650
OFFICE_PER_TEXT_MB = 48
OFFICE_PER_MEDIA_MB = 0.5
_OFFICE_LEGACY_PER_FILE_MB = 8
# Taranmış belgede "aslına benzeyen" Word (en çok bu kadar sayfa) dosya boyutundan bağımsız olarak sayfa
# başına bellek ister: ölçülen artış 10 sayfada ≈240, 30 sayfada ≈330 MB. Normal PDF'lere uygulanmaz.
SCAN_LOOK_MAX_PAGES = 50
SCAN_LOOK_BASE_MB = 200
SCAN_LOOK_PER_PAGE_MB = 5.5
_OFFICE_FREE_TEXT_MB = {"excel": 8, "other": 3}
_OFFICE_EXTENSIONS = (".docx", ".doc", ".xlsx", ".xlsm", ".xltx", ".xltm", ".xls", ".pptx", ".ppt")
_OFFICE_TOO_BIG_SLACK_MB = 150
_OFFICE_LIMIT_MIN_BUDGET_MB = 900  # küçük sunucuda ret uygulanmaz (eski davranış)
PLAN_RANKS = {"BUSINESS": 5, "PRO": 4, "PLUS": 3, "STARTER": 2, "FREE": 1}
GUEST_RANK = 0

# Sayfa başına belleği büyüten araçlar (her sayfayı çizen/tanıyan işler). Yol parçasıyla eşleşir.
_PAGE_HEAVY_PATHS = ("pdf-to-word", "pdf-to-ppt", "pdf-to-image", "pdf-to-excel", "pdf-to-text", "pdfa",
                     "compress", "deskew", "ocr", "scan")
# Yalnız dosyayı tanıyan uçlar: kapıdan geçmez (yükleme ekranı beklemesin).
_EXEMPT_PATH_ENDINGS = ("/inspect-pdf", "/inspect")


class _Gate:
    def __init__(self, budget_mb: int) -> None:
        self.budget = max(64, int(budget_mb))
        self.reserve = min(SMALL_RESERVE_MB, self.budget // 4)
        self._lock = threading.Lock()
        self._small_used = 0
        self._heavy_used = 0
        self._queue: dict[int, tuple[int, float]] = {}  # bilet → (plan sırası, giriş anı); yalnız ağır işler
        self._ids = itertools.count(1)

    def is_small(self, cost: int) -> bool:
        return cost <= SMALL_LIMIT_MB and cost <= self.reserve

    def clamp(self, cost: int) -> int:
        """Bütçeden büyük iş reddedilmez: neredeyse tüm bütçeyi alır (küçüklere yarım pay kalır)."""
        if self.is_small(cost):
            return max(0, cost)
        return min(cost, self.budget - self.reserve // 2)

    def new_ticket(self, cost: int, rank: int = GUEST_RANK) -> int:
        ticket = next(self._ids)
        if not self.is_small(cost):
            with self._lock:
                self._queue[ticket] = (rank, time.monotonic())
        return ticket

    def _next_in_line(self, now: float) -> int:
        """En yüksek (bekleme ile yükselen) sıradaki bilet; eşitlikte önce gelen. Kilit altında çağrılır."""
        def key(ticket: int) -> tuple[int, int]:
            rank, since = self._queue[ticket]
            return (rank + int((now - since) // AGING_STEP_SEC), -ticket)

        return max(self._queue, key=key)

    def try_admit(self, ticket: int, cost: int) -> bool:
        with self._lock:
            used = self._small_used + self._heavy_used
            if self.is_small(cost):
                oldest = min((since for _rank, since in self._queue.values()), default=None)
                starving = oldest is not None and time.monotonic() - oldest > STARVE_AFTER_SEC
                if used + cost > self.budget or (starving and self._small_used + cost > self.reserve):
                    return False
                self._small_used += cost
                return True
            if ticket not in self._queue or self._next_in_line(time.monotonic()) != ticket:
                return False
            # Ağır payı tek başına aşan dev iş yalnız başka ağır iş yokken girer.
            fits_heavy = self._heavy_used + cost <= self.budget - self.reserve or self._heavy_used == 0
            if not fits_heavy or used + cost > self.budget:
                return False
            del self._queue[ticket]
            self._heavy_used += cost
            return True

    def abandon(self, ticket: int) -> None:
        with self._lock:
            self._queue.pop(ticket, None)

    def release(self, cost: int) -> None:
        with self._lock:
            if self.is_small(cost):
                self._small_used = max(0, self._small_used - cost)
            else:
                self._heavy_used = max(0, self._heavy_used - cost)

    def snapshot(self) -> dict[str, int]:
        with self._lock:
            return {"budget_mb": self.budget, "small_used_mb": self._small_used,
                    "heavy_used_mb": self._heavy_used, "heavy_waiting": len(self._queue)}


# ── bütçe ────────────────────────────────────────────────────────────────
def _read_int(path: str) -> int | None:
    try:
        raw = Path(path).read_text().strip()
    except OSError:
        return None
    return int(raw) if raw.isdigit() else None


def container_limit_mb() -> int | None:
    for path in ("/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"):
        value = _read_int(path)
        if value and value < 1 << 50:  # "sınırsız" değerleri çok büyük bir sayıdır
            return value // (1024 * 1024)
    return None


def _current_rss_mb() -> int:
    try:
        pages = int(Path("/proc/self/statm").read_text().split()[1])
        return pages * os.sysconf("SC_PAGE_SIZE") // (1024 * 1024)
    except (OSError, ValueError, IndexError, AttributeError):
        return 0


def compute_budget_mb(limit_mb: int | None, rss_mb: int) -> int:
    if not limit_mb:
        return _DEFAULT_BUDGET_MB
    margin = max(100, limit_mb // 10)
    return max(64, limit_mb - max(rss_mb, _MIN_BASELINE_MB) - margin)


_gate: _Gate | None = None
_gate_lock = threading.Lock()


def get_gate() -> _Gate:
    """İlk çağrı uygulama açılışında yapılır (boştaki bellek doğru ölçülsün)."""
    global _gate
    with _gate_lock:
        if _gate is None:
            raw = os.getenv("PDF_MEM_BUDGET_MB", "").strip()
            limit = container_limit_mb()
            budget = int(raw) if raw.isdigit() else compute_budget_mb(limit, _current_rss_mb())
            _gate = _Gate(budget)
            logger.info("pdf_mem_gate budget_mb=%s small_reserve_mb=%s container_limit_mb=%s",
                        _gate.budget, _gate.reserve, limit)
        return _gate


def reset_gate(budget_mb: int | None = None) -> None:
    """Testler için."""
    global _gate
    with _gate_lock:
        _gate = _Gate(budget_mb) if budget_mb is not None else None


# ── isteğin dosyaları ────────────────────────────────────────────────────
_uploads: ContextVar[tuple[str, ...]] = ContextVar("pdf_mem_uploads", default=())
_path: ContextVar[str] = ContextVar("pdf_mem_path", default="")
_rank: ContextVar[int] = ContextVar("pdf_mem_rank", default=GUEST_RANK)


def note_plan(plan: object) -> None:
    """Hak denetiminden dönen plan. Plan gelmediyse (eski hesap sunucusu) üye "ücretsiz" sayılır."""
    _rank.set(PLAN_RANKS.get(str(plan or "").upper(), PLAN_RANKS["FREE"]))


def current_rank() -> int:
    return _rank.get()


def note_upload(path: os.PathLike[str] | str) -> None:
    """Dosya diske kaydedilince çağrılır; aynı istekteki işin ağırlığı bu dosyalardan hesaplanır."""
    _uploads.set((*_uploads.get(), str(path)))


class RequestPathMiddleware:
    """İsteğin yolunu ağırlık hesabına taşır (saf ASGI: bağlam değişkeni uca aynen geçer)."""

    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") == "http":
            _path.set(scope.get("path", ""))
            _uploads.set(())
            _rank.set(GUEST_RANK)
        await self.app(scope, receive, send)


def _page_count(path: str) -> int:
    try:
        from src.pdfcore import pdfium_page_count  # yol, app.core.operations içe aktarılınca eklenir
    except ImportError:
        logger.warning("pdf_mem_gate sayfa sayacı yüklenemedi; ağırlık yalnız boyuttan hesaplanıyor")
        return 0
    try:
        return pdfium_page_count(path)
    except Exception:
        return 0  # şifreli/okunamayan dosya: yalnız boyuttan hesaplanır


def office_cost_mb(path: str) -> int:
    """Bir Office dosyasını PDF'e çevirmenin tahmini bellek ağırlığı."""
    try:
        base = int(os.getenv("PDF_MEM_OFFICE_BASE_MB", "").strip() or OFFICE_BASE_MB)
    except ValueError:
        base = OFFICE_BASE_MB
    lower = str(path).lower()
    try:
        with zipfile.ZipFile(path) as package:
            text = media = 0
            for item in package.infolist():
                if item.filename.endswith(".xml"):
                    text += item.file_size
                elif not item.filename.endswith(".rels"):
                    media += item.file_size
    except (OSError, zipfile.BadZipFile):
        # Eski biçim (.doc/.xls/.ppt): içi okunamaz, dosya boyutundan tahmin edilir.
        try:
            return int(base + _OFFICE_LEGACY_PER_FILE_MB * os.path.getsize(path) / (1024 * 1024))
        except OSError:
            return base
    free = _OFFICE_FREE_TEXT_MB["excel" if lower.endswith((".xlsx", ".xlsm", ".xltx", ".xltm")) else "other"]
    over = max(0.0, text / (1024 * 1024) - free)
    return int(base + OFFICE_PER_TEXT_MB * over + OFFICE_PER_MEDIA_MB * media / (1024 * 1024))


def office_too_big(path: str) -> bool:
    """Bu dosya sunucuda TEK BAŞINA çalışsa bile belleğe sığmaz mı? (Sığmayanı denemek sunucuyu düşürür.)"""
    if not str(path).lower().endswith(_OFFICE_EXTENSIONS):
        return False
    budget = get_gate().budget
    return budget >= _OFFICE_LIMIT_MIN_BUDGET_MB and office_cost_mb(str(path)) > budget + _OFFICE_TOO_BIG_SLACK_MB


def _is_scanned(path: str) -> bool:
    try:
        from src.pdf_engine import _is_scanned_pdf  # dönüştürücünün kullandığı aynı ölçüt

        return bool(_is_scanned_pdf(path))
    except Exception:
        return False


def scan_look_requested() -> bool:
    """Süren istek taranmış belgeyi aslına benzeyen Word'e çevirebilecek araç mı?"""
    return "pdf-to-word" in _path.get()


def per_file_mb() -> float:
    """Süren isteğin aracına göre dosya boyutu katsayısı."""
    path = _path.get()
    return next((value for part, value in _PER_FILE_BY_PATH.items() if part in path), PER_FILE_MB)


def estimate_cost_mb(
    files: Iterable[str], *, page_heavy: bool, per_file: float = PER_FILE_MB, scan_look: bool = False
) -> int:
    size = 0
    pages = 0
    office = 0  # Office dosyaları sırayla çevrilir: toplam değil, en ağırı sayılır
    scanned_floor = 0
    for item in files:
        if str(item).lower().endswith(_OFFICE_EXTENSIONS):
            office = max(office, office_cost_mb(str(item)))
            continue
        try:
            size += os.path.getsize(item)
        except OSError:
            continue
        if str(item).lower().endswith(".pdf"):
            count = _page_count(str(item))
            pages += count
            if scan_look and 0 < count <= SCAN_LOOK_MAX_PAGES and _is_scanned(str(item)):
                scanned_floor = max(scanned_floor, int(SCAN_LOOK_BASE_MB + SCAN_LOOK_PER_PAGE_MB * count))
    per_page = PER_PAGE_HEAVY_MB if page_heavy else PER_PAGE_LIGHT_MB
    return max(office, scanned_floor, int(BASE_MB + per_file * size / (1024 * 1024) + per_page * pages))


def current_uploads() -> tuple[str, ...]:
    return _uploads.get()


def request_cost_mb(*, page_heavy: bool | None = None, files: Iterable[str] | None = None) -> int:
    """Süren isteğin işinin ağırlığı. 0 → kapıdan geçmesi gerekmeyen iş (dosyayı tanıma ya da dosyasız)."""
    path = _path.get()
    if path.endswith(_EXEMPT_PATH_ENDINGS):
        return 0
    used = tuple(files) if files is not None else _uploads.get()
    if not used:
        return 0
    if page_heavy is None:
        page_heavy = any(part in path for part in _PAGE_HEAVY_PATHS)
    return estimate_cost_mb(used, page_heavy=page_heavy, per_file=per_file_mb(), scan_look=scan_look_requested())


# ── bekleme ──────────────────────────────────────────────────────────────
def queue_wait_sec(name: str = "PDF_MEM_QUEUE_WAIT_SEC", default: float = 600.0) -> float:
    try:
        return max(1.0, float(os.getenv(name, "").strip() or default))
    except ValueError:
        return default


class GateTimeout(Exception):
    """Ayrılan süre içinde yer açılmadı."""


def acquire_blocking(
    cost: int, *, timeout: float, rank: int = GUEST_RANK, cancelled: Callable[[], bool] | None = None
) -> int | None:
    """Arka plan iş parçacıkları için. Dönüş: bırakılacak ağırlık; None → beklerken iptal edildi."""
    if cost <= 0:
        return 0
    gate = get_gate()
    cost = gate.clamp(cost)
    ticket = gate.new_ticket(cost, rank)
    deadline = time.monotonic() + timeout
    try:
        while not gate.try_admit(ticket, cost):
            if cancelled is not None and cancelled():
                return None
            if time.monotonic() > deadline:
                raise GateTimeout
            time.sleep(_POLL_SEC)
        return cost
    finally:
        gate.abandon(ticket)


async def acquire_async(cost: int, *, timeout: float) -> int:
    """İstek uçları için (olay döngüsünü kilitlemeden bekler)."""
    if cost <= 0:
        return 0
    gate = get_gate()
    cost = gate.clamp(cost)
    ticket = gate.new_ticket(cost, current_rank())
    deadline = time.monotonic() + timeout
    try:
        while not gate.try_admit(ticket, cost):
            if time.monotonic() > deadline:
                raise GateTimeout
            await asyncio.sleep(_POLL_SEC)
        return cost
    finally:
        gate.abandon(ticket)


def release(cost: int | None) -> None:
    if cost:
        with contextlib.suppress(Exception):
            get_gate().release(cost)
