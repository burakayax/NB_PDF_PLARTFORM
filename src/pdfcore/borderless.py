"""Çizgisiz (kenarlıksız) tabloları kelimelerin konumundan çıkarır.

Yaklaşım: kelimeler satırlara, satır içinde de geniş boşluklardan "hücre parçalarına" ayrılır.
Birden çok parçalı satırların oluşturduğu blokta, hiçbir satırın doldurmadığı dikey şeritler
sütun sınırıdır. Böylece sağa yaslı tutarlar, ortalanmış başlıklar ve boş hücreler yerinde kalır.
Tablo olmayan satırlar (künye, dipnot, düz yazı) tek hücreli satır olarak sırayla korunur.
"""

from __future__ import annotations

from collections import Counter
from typing import List

_BOSLUK_ORANI = 0.65  # harf yüksekliğine göre; bundan geniş boşluk kesin yeni hücre demektir
_DAR_ORANI = 0.33  # sıkışık tablo: kelime arasından (≈ 0,28) biraz geniş VE sütun hizasında olan boşluk


def _satirlar(words: list) -> List[list]:
    satirlar: List[list] = []
    orta_son = None
    for w in sorted(words, key=lambda w: ((w["top"] + w["bottom"]) / 2, w["x0"])):
        orta = (w["top"] + w["bottom"]) / 2
        if orta_son is None or orta - orta_son > (w["bottom"] - w["top"]) * 0.5:
            satirlar.append([])
            orta_son = orta
        satirlar[-1].append(w)
    return [sorted(s, key=lambda w: w["x0"]) for s in satirlar]


def _hizalar(satirlar: List[list]) -> tuple:
    """Birçok satırda aynı yere denk gelen sütun başlangıçları ve bitişleri (yalnız satır içi boşluklardan)."""
    bas: Counter = Counter()
    son: Counter = Counter()
    for s in satirlar:
        for a, b in zip(s, s[1:]):
            if b["x0"] - a["x1"] > (b["bottom"] - b["top"]) * _DAR_ORANI:
                bas[round(b["x0"])] += 1
                son[round(a["x1"])] += 1
    esik = max(4, len(satirlar) // 4)
    return ({x for x, k in bas.items() if k >= esik}, {x for x, k in son.items() if k >= esik})


def _parcalar(satir: list, hizalar: tuple) -> List[dict]:
    parcalar: List[dict] = []
    for w in satir:
        h = w["bottom"] - w["top"]
        bosluk = w["x0"] - parcalar[-1]["x1"] if parcalar else 0.0
        hizali = bool(parcalar) and bosluk > h * _DAR_ORANI and (
            round(w["x0"]) in hizalar[0] or round(parcalar[-1]["x1"]) in hizalar[1])
        if parcalar and bosluk <= h * _BOSLUK_ORANI and not hizali:
            p = parcalar[-1]
            p["x1"] = max(p["x1"], w["x1"])
            p["text"] += " " + w["text"]
        else:
            parcalar.append({"x0": w["x0"], "x1": w["x1"], "text": w["text"]})
    return parcalar


def _sutunlar(satirlar: List[List[dict]]) -> List[list]:
    """Satırların çoğunda boş kalan şeritlerle ayrılan [x0, x1] sütun aralıkları."""
    izin = len(satirlar) // 12  # birkaç taşan hücre sütunları birleştirmesin
    olaylar = []
    for s in satirlar:
        for p in s:
            olaylar.append((p["x0"], 1))
            olaylar.append((p["x1"], -1))
    olaylar.sort()
    araliklar: List[list] = []
    dolu, bas = 0, None
    for x, yon in olaylar:
        dolu += yon
        if bas is None and dolu > izin:
            bas = x
        elif bas is not None and dolu <= izin:
            araliklar.append([bas, x])
            bas = None
    return araliklar


def _sutun_no(parca: dict, sutunlar: List[list]) -> int:
    def uzaklik(i: int) -> tuple:
        a, b = sutunlar[i]
        ortak = min(b, parca["x1"]) - max(a, parca["x0"])
        return (-ortak, abs(a - parca["x0"]))

    return min(range(len(sutunlar)), key=uzaklik)


def _blok_tablosu(blok: List[dict]) -> List[List[str]] | None:
    coklu = [s["parcalar"] for s in blok if len(s["parcalar"]) > 1]
    if len(coklu) < 2:
        return None
    sutunlar = _sutunlar(coklu)
    if len(sutunlar) < 2:
        return None
    tablo: List[List[str]] = []
    for satir in blok:
        hucreler = [""] * len(sutunlar)
        for p in satir["parcalar"]:
            i = _sutun_no(p, sutunlar)
            hucreler[i] = f"{hucreler[i]} {p['text']}".strip()
        tablo.append(hucreler)

    # Yalnız başlığın kullandığı sütun, yanındaki "başlıksız" sütunla aynıdır (sola yaslı başlık,
    # sağa yaslı tutar).
    i = 0
    while i < len(tablo[0]) - 1:
        sol, sag = i, i + 1
        birlesir = any(
            tablo[0][a] and not tablo[0][b]
            and not any(s[a] for s in tablo[1:]) and any(s[b] for s in tablo[1:])
            for a, b in ((sol, sag), (sag, sol))
        )
        if birlesir:
            for s in tablo:
                s[sol] = f"{s[sol]} {s[sag]}".strip()
                del s[sag]
        else:
            i += 1

    # Hücre içinde alt satıra taşan yazı: satır aralığı tablo satır aralığından belirgin dar ve
    # ilk sütun boş → üstteki satıra eklenir.
    araliklar = sorted(b["orta"] - a["orta"] for a, b in zip(blok, blok[1:]))
    tipik = araliklar[int(len(araliklar) * 0.75)] if araliklar else 0
    sonuc: List[List[str]] = []
    for n, hucreler in enumerate(tablo):
        if sonuc and not hucreler[0] and blok[n]["orta"] - blok[n - 1]["orta"] < tipik * 0.85:
            sonuc[-1] = [f"{a} {b}".strip() for a, b in zip(sonuc[-1], hucreler)]
        else:
            sonuc.append(hucreler)
    return sonuc


def extract_borderless_tables(page) -> List[List[List[str]]]:
    """pdfplumber sayfası → mantıksal tablolar (tablo → satır → hücre), belge sırasıyla."""
    words = page.extract_words(x_tolerance=1.5, y_tolerance=3, keep_blank_chars=False)
    if not words:
        return []
    satirlar = []
    kelime_satirlari = _satirlar(words)
    hizalar = _hizalar(kelime_satirlari)
    for s in kelime_satirlari:
        yukseklik = max(w["bottom"] - w["top"] for w in s)
        satirlar.append({
            "parcalar": _parcalar(s, hizalar),
            "orta": sum((w["top"] + w["bottom"]) / 2 for w in s) / len(s),
            "h": yukseklik,
        })

    # Bloklara ayır: çok parçalı satırlar ve aralarındaki kısa tek parçalar (taşan hücre, ara başlık).
    bloklar: List[tuple] = []  # (tablo_adayı_mı, satırlar)
    genislik = float(page.width)
    i, n = 0, len(satirlar)
    while i < n:
        if len(satirlar[i]["parcalar"]) < 2:
            bloklar.append((False, [satirlar[i]]))
            i += 1
            continue
        blok = [satirlar[i]]
        j, bekleyen = i + 1, []
        while j < n:
            s, onceki = satirlar[j], (bekleyen or blok)[-1]
            if s["orta"] - onceki["orta"] > max(s["h"], onceki["h"]) * 4:
                break
            if len(s["parcalar"]) > 1:
                blok += bekleyen + [s]
                bekleyen = []
            else:
                p = s["parcalar"][0]
                ilk_x = min(x["parcalar"][0]["x0"] for x in blok)
                girintili = p["x0"] > ilk_x + s["h"] * 2  # ilk sütunun sağında: taşan hücre
                if p["x1"] - p["x0"] > genislik * 0.6 or len(bekleyen) >= 3 or (
                        not girintili and s["orta"] - onceki["orta"] > s["h"] * 2.2):
                    break
                bekleyen.append(s)
            j += 1
        # Sondaki tek parçalar yalnız taşan hücre ise bloğa girer.
        for s in bekleyen:
            p = s["parcalar"][0]
            ilk_x = min(x["parcalar"][0]["x0"] for x in blok)
            if p["x0"] > ilk_x + s["h"] * 2 and s["orta"] - blok[-1]["orta"] < s["h"] * 1.6:
                blok.append(s)
            else:
                break
        bloklar.append((True, blok))
        i += len(blok)

    tablolar: List[List[List[str]]] = []
    metin_acik = False  # art arda gelen düz satırlar tek "tablo" olur
    for aday, blok in bloklar:
        tablo = _blok_tablosu(blok) if aday else None
        if tablo:
            tablolar.append(tablo)
            metin_acik = False
            continue
        satir_metinleri = [[" ".join(p["text"] for p in s["parcalar"])] for s in blok]
        if metin_acik:
            tablolar[-1].extend(satir_metinleri)
        else:
            tablolar.append(satir_metinleri)
            metin_acik = True
    return tablolar
