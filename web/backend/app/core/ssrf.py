"""HTML→PDF için iç ağa erişim (SSRF) koruması.

İki katman:
1. ``is_public_ip``: yalnız internete açık adresler. Elle tutulan yasak listesi yok; IPv4 eşlemeli
   IPv6 (``::ffff:127.0.0.1``) önce IPv4'e çevrilir, 6to4 / NAT64 / Teredo tünelleri reddedilir.
2. ``GuardProxy``: Chromium'un (ve yedek motorun) TÜM trafiği bu yerel vekilden geçer. Vekil adı bir
   kez çözer, doğrular ve doğruladığı IP'ye bağlanır; yönlendirme, sonradan gezinme, alt kaynak ve
   DNS rebinding aynı kapıdan geçtiği için ayrıca ele alınmaz.
"""

from __future__ import annotations

import ipaddress
import select
import socket
import socketserver
import threading
import urllib.parse
from typing import Optional

_TUNEL_AGLARI = (
    ipaddress.ip_network("64:ff9b::/96"),  # NAT64
    ipaddress.ip_network("64:ff9b:1::/48"),  # yerel NAT64
    ipaddress.ip_network("::/96"),  # IPv4 uyumlu (eski), [::] dahil
)
_BAGLANTI_SN = 20
_BOSTA_SN = 60
_BASLIK_SINIRI = 64 * 1024


def is_public_ip(value: str) -> bool:
    try:
        addr = ipaddress.ip_address(str(value).split("%", 1)[0])
    except ValueError:
        return False
    if isinstance(addr, ipaddress.IPv6Address):
        if addr.ipv4_mapped is not None:
            addr = addr.ipv4_mapped
        elif addr.sixtofour is not None or addr.teredo is not None or any(addr in n for n in _TUNEL_AGLARI):
            return False
    return addr.is_global and not addr.is_multicast


def resolve_public(host: str) -> Optional[str]:
    """Adın çözüldüğü TÜM adresler açık internetteyse bağlanılacak IP'yi, değilse None döndürür."""
    if not host:
        return None
    try:
        infos = socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)
    except (OSError, UnicodeError):
        return None
    ips = [info[4][0] for info in infos]
    if not ips or not all(is_public_ip(ip) for ip in ips):
        return None
    return ips[0]


class _Handler(socketserver.BaseRequestHandler):
    def handle(self) -> None:  # noqa: C901
        client: socket.socket = self.request
        client.settimeout(_BOSTA_SN)
        try:
            data = b""
            while b"\r\n\r\n" not in data:
                parca = client.recv(65536)
                if not parca or len(data) > _BASLIK_SINIRI:
                    return
                data += parca
            head, rest = data.split(b"\r\n\r\n", 1)
            lines = head.split(b"\r\n")
            method, target, version = lines[0].decode("latin-1").split(" ", 2)
            tunel = method.upper() == "CONNECT"
            parsed = urllib.parse.urlsplit("//" + target if tunel else target)
            if not tunel and parsed.scheme != "http":
                return self._reddet(client)
            ip = self.server.resolver(parsed.hostname or "") if self.server.allow else None  # type: ignore[attr-defined]
            if ip is None:
                return self._reddet(client)
            upstream = socket.create_connection((ip, parsed.port or (443 if tunel else 80)), timeout=_BAGLANTI_SN)
        except (OSError, ValueError):
            return self._reddet(client)
        with upstream:
            try:
                if tunel:
                    client.sendall(b"HTTP/1.1 200 Connection Established\r\n\r\n")
                    if rest:
                        upstream.sendall(rest)
                else:
                    path = urllib.parse.urlunsplit(("", "", parsed.path or "/", parsed.query, ""))
                    basliklar = [
                        h for h in lines[1:]
                        if h.split(b":", 1)[0].strip().lower() not in (b"connection", b"proxy-connection")
                    ]
                    istek = [f"{method} {path} {version}".encode("latin-1"), *basliklar, b"Connection: close"]
                    upstream.sendall(b"\r\n".join(istek) + b"\r\n\r\n" + rest)
                self._aktar(client, upstream)
            except OSError:
                pass

    @staticmethod
    def _reddet(client: socket.socket) -> None:
        try:
            client.sendall(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
        except OSError:
            pass

    @staticmethod
    def _aktar(a: socket.socket, b: socket.socket) -> None:
        while True:
            hazir, _, _ = select.select([a, b], [], [], _BOSTA_SN)
            if not hazir:
                return
            for kaynak in hazir:
                veri = kaynak.recv(65536)
                if not veri:
                    return
                (b if kaynak is a else a).sendall(veri)


class _Server(socketserver.ThreadingTCPServer):
    daemon_threads = True
    block_on_close = False


class GuardProxy:
    """``with GuardProxy() as url:`` — yalnız 127.0.0.1'de dinler. ``allow=False``: her istek reddedilir."""

    def __init__(self, *, allow: bool = True, resolver=resolve_public) -> None:
        self._allow = allow
        self._resolver = resolver

    def __enter__(self) -> str:
        self._server = _Server(("127.0.0.1", 0), _Handler)
        self._server.allow = self._allow  # type: ignore[attr-defined]
        self._server.resolver = self._resolver  # type: ignore[attr-defined]
        threading.Thread(target=self._server.serve_forever, args=(0.1,), daemon=True).start()
        return f"http://127.0.0.1:{self._server.server_address[1]}"

    def __exit__(self, *_exc) -> None:
        self._server.shutdown()
        self._server.server_close()
