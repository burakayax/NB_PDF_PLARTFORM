import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, FileImage, Trash2, TrendingDown, TrendingUp, Equal, MoveHorizontal } from "lucide-react";
import { humanSize } from "../../../lib/imageEdit";

/**
 * FOTOĞRAF ARAÇLARI ORTAK PARÇALARI — dosya kartı, önce/sonra karşılaştırma, sonuç özeti.
 * Stiller app.css içindeki `.ph-*` sınıflarında; açık ve koyu temada çalışır.
 */

/** Seçilen görsel kartı: büyük küçük resim, ölçü/boyut etiketleri, kaldır düğmesi. */
export function PhotoFileCard({
  tr, previewUrl, name, count, dims, bytes, onRemove,
}: {
  tr: boolean; previewUrl: string | null; name: string; count?: number;
  dims?: { w: number; h: number } | null; bytes: number; onRemove: () => void;
}) {
  return (
    <div className="ph-file">
      <div className="ph-file__thumb">
        {previewUrl ? <img src={previewUrl} alt="" /> : <FileImage className="h-7 w-7" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="ph-file__name">{count && count > 1 ? (tr ? `${count} görsel` : `${count} images`) : name}</p>
        <div className="ph-file__chips">
          {dims && !(count && count > 1) ? <span className="ph-chip">{dims.w} × {dims.h} px</span> : null}
          <span className="ph-chip ph-chip--soft">{humanSize(bytes)}</span>
        </div>
      </div>
      <button type="button" onClick={onRemove} className="ph-iconbtn ph-iconbtn--danger" aria-label={tr ? "Kaldır" : "Remove"} title={tr ? "Kaldır" : "Remove"}>
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

/** Önce / sonra: sürüklenen çizgiyle iki görseli karşılaştırır. Oranları farklıysa yan yana gösterir. */
export function CompareView({ beforeUrl, afterUrl, tr }: { beforeUrl: string; afterUrl: string; tr: boolean }) {
  const [pos, setPos] = useState(50);
  const [ratio, setRatio] = useState<{ b: number; a: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  useEffect(() => {
    let alive = true;
    const load = (u: string) => new Promise<number>((res) => {
      const i = new Image();
      i.onload = () => res(i.naturalWidth / Math.max(1, i.naturalHeight));
      i.onerror = () => res(1);
      i.src = u;
    });
    void Promise.all([load(beforeUrl), load(afterUrl)]).then(([b, a]) => { if (alive) setRatio({ b, a }); });
    return () => { alive = false; };
  }, [beforeUrl, afterUrl]);

  if (!ratio) return <div className="ph-compare ph-compare--loading" aria-hidden />;
  const same = Math.abs(ratio.b - ratio.a) / ratio.a < 0.03;

  if (!same) {
    return (
      <div className="ph-compare-split">
        <figure><img src={beforeUrl} alt={tr ? "Önce" : "Before"} /><figcaption>{tr ? "Önce" : "Before"}</figcaption></figure>
        <ArrowRight className="ph-compare-split__arrow" aria-hidden />
        <figure><img src={afterUrl} alt={tr ? "Sonra" : "After"} /><figcaption>{tr ? "Sonra" : "After"}</figcaption></figure>
      </div>
    );
  }

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={box}
      className="ph-compare"
      style={{ aspectRatio: String(ratio.a), maxWidth: `${Math.round(420 * ratio.a)}px` }}
      onPointerDown={(e) => { drag.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => { if (drag.current) move(e.clientX); }}
      onPointerUp={() => { drag.current = false; }}
      onPointerCancel={() => { drag.current = false; }}
    >
      <img src={afterUrl} alt={tr ? "Sonra" : "After"} draggable={false} />
      <img src={beforeUrl} alt={tr ? "Önce" : "Before"} draggable={false} className="ph-compare__before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span className="ph-compare__tag ph-compare__tag--l">{tr ? "Önce" : "Before"}</span>
      <span className="ph-compare__tag ph-compare__tag--r">{tr ? "Sonra" : "After"}</span>
      <div className="ph-compare__line" style={{ left: `${pos}%` }}>
        <span className="ph-compare__knob"><MoveHorizontal className="h-4 w-4" aria-hidden /></span>
      </div>
      <input
        type="range" min={0} max={100} value={Math.round(pos)} onChange={(e) => setPos(Number(e.target.value))}
        className="ph-compare__range" aria-label={tr ? "Önce ve sonra karşılaştırması" : "Before and after comparison"}
      />
    </div>
  );
}

export type StatTile = { label: string; value: ReactNode; sub?: ReactNode; tone?: "good" | "warn" | "plain" };

export function StatTiles({ items }: { items: StatTile[] }) {
  return (
    <div className="ph-stats">
      {items.map((s, i) => (
        <div key={i} className={`ph-stat ph-stat--${s.tone ?? "plain"}`}>
          <span className="ph-stat__label">{s.label}</span>
          <span className="ph-stat__value">{s.value}</span>
          {s.sub ? <span className="ph-stat__sub">{s.sub}</span> : null}
        </div>
      ))}
    </div>
  );
}

/** Boyut kazancı kutuları: önceki → sonraki boyut, yüzde, ölçü. */
export function SizeGainTiles({
  tr, beforeBytes, afterBytes, beforeDims, afterDims,
}: {
  tr: boolean; beforeBytes: number; afterBytes: number;
  beforeDims?: { w: number; h: number } | null; afterDims?: { w: number; h: number } | null;
}) {
  const saved = beforeBytes - afterBytes;
  const pct = beforeBytes > 0 ? Math.round((Math.abs(saved) / beforeBytes) * 100) : 0;
  const Icon = saved > 0 ? TrendingDown : saved < 0 ? TrendingUp : Equal;
  const tiles: StatTile[] = [
    {
      label: tr ? "Dosya boyutu" : "File size",
      value: <span className="inline-flex flex-wrap items-center gap-x-2">{humanSize(beforeBytes)}<ArrowRight className="h-4 w-4 opacity-60" aria-hidden />{humanSize(afterBytes)}</span>,
    },
    {
      label: saved > 0 ? (tr ? "Kazanç" : "Saved") : saved < 0 ? (tr ? "Fark" : "Change") : (tr ? "Durum" : "Status"),
      value: <span className="inline-flex items-center gap-1.5"><Icon className="h-4 w-4" aria-hidden />{saved === 0 ? (tr ? "Aynı" : "Same") : `%${pct}`}</span>,
      sub: saved > 0 ? (tr ? `${humanSize(saved)} daha küçük` : `${humanSize(saved)} smaller`) : saved < 0 ? (tr ? `${humanSize(-saved)} daha büyük` : `${humanSize(-saved)} larger`) : undefined,
      tone: saved > 0 ? "good" : saved < 0 ? "warn" : "plain",
    },
  ];
  if (beforeDims && afterDims) {
    tiles.push({
      label: tr ? "Ölçü" : "Dimensions",
      value: beforeDims.w === afterDims.w && beforeDims.h === afterDims.h
        ? `${afterDims.w} × ${afterDims.h}`
        : <span className="inline-flex flex-wrap items-center gap-x-2">{beforeDims.w}×{beforeDims.h}<ArrowRight className="h-4 w-4 opacity-60" aria-hidden />{afterDims.w}×{afterDims.h}</span>,
      sub: "px",
    });
  }
  return <StatTiles items={tiles} />;
}

/** Sonuç ekranı gövdesi: karşılaştırma + boyut kutuları. Tek görsel için. */
export function PhotoResultSummary({
  tr, beforeUrl, afterBlob, beforeBytes, beforeDims, children,
}: {
  tr: boolean; beforeUrl: string | null; afterBlob: Blob; beforeBytes: number;
  beforeDims?: { w: number; h: number } | null; children?: ReactNode;
}) {
  const isImg = afterBlob.type.startsWith("image/") && afterBlob.type !== "image/tiff"; // TIFF tarayıcıda gösterilemez
  const [afterUrl, setAfterUrl] = useState<string | null>(null);
  const [afterDims, setAfterDims] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    if (!isImg) return;
    const u = URL.createObjectURL(afterBlob);
    setAfterUrl(u);
    const i = new Image();
    i.onload = () => setAfterDims({ w: i.naturalWidth, h: i.naturalHeight });
    i.src = u;
    return () => URL.revokeObjectURL(u);
  }, [afterBlob, isImg]);

  return (
    <div className="ph-result">
      {isImg && beforeUrl && afterUrl ? <CompareView beforeUrl={beforeUrl} afterUrl={afterUrl} tr={tr} /> : null}
      <SizeGainTiles tr={tr} beforeBytes={beforeBytes} afterBytes={afterBlob.size} beforeDims={beforeDims} afterDims={afterDims} />
      {children}
    </div>
  );
}
