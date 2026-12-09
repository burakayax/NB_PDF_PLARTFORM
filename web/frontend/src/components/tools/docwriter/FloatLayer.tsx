/** Serbest nesneler: sayfada istenen yere sürüklenir, köşelerden boyutlandırılır, ok tuşlarıyla oynatılır. */
import { useRef } from "react";
import { renderChartSvg, sanitizeChart } from "./chartModel";
import type { FloatObj } from "./docModel";
import { safeColor, safeImageSrc } from "./sanitize";

type Props = {
  floats: FloatObj[];
  selectedId: string | null;
  zoom: number;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<FloatObj>) => void;
  onCommit: () => void;
};

type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const POS: Record<Handle, React.CSSProperties> = {
  nw: { left: -5, top: -5, cursor: "nwse-resize" }, n: { left: "50%", top: -5, marginLeft: -5, cursor: "ns-resize" },
  ne: { right: -5, top: -5, cursor: "nesw-resize" }, e: { right: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
  se: { right: -5, bottom: -5, cursor: "nwse-resize" }, s: { left: "50%", bottom: -5, marginLeft: -5, cursor: "ns-resize" },
  sw: { left: -5, bottom: -5, cursor: "nesw-resize" }, w: { left: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
};
const MIN = 12;

function Body({ o }: { o: FloatObj }) {
  const op = o.opacity ?? 1;
  switch (o.kind) {
    case "image":
      return <img src={safeImageSrc(o.src)} alt="" draggable={false} style={{ width: "100%", height: "100%", opacity: op, display: "block", userSelect: "none" }} />;
    case "chart":
      return <div style={{ width: "100%", height: "100%", opacity: op }} dangerouslySetInnerHTML={{ __html: renderChartSvg(sanitizeChart(o.chart)).replace(/width="520" height="300"/, 'width="100%" height="100%" preserveAspectRatio="none"') }} />;
    case "text":
      return (
        <div style={{ width: "100%", height: "100%", padding: "4pt 6pt", boxSizing: "border-box", overflow: "hidden", opacity: op, background: safeColor(o.fill, "transparent"), border: o.stroke ? `${o.strokeW ?? 1}pt solid ${safeColor(o.stroke, "#000000")}` : "none", color: safeColor(o.color, "#111827"), fontSize: `${o.fontSize ?? 12}pt`, fontWeight: o.bold ? 700 : 400, textAlign: o.align ?? "left", whiteSpace: "pre-wrap", lineHeight: 1.2 }}>
          {o.text}
        </div>
      );
    case "rect":
      return <div style={{ width: "100%", height: "100%", boxSizing: "border-box", opacity: op, background: safeColor(o.fill, "transparent"), border: `${o.strokeW ?? 1.5}pt solid ${safeColor(o.stroke, "#2563eb")}`, borderRadius: 3 }} />;
    case "ellipse":
      return <div style={{ width: "100%", height: "100%", boxSizing: "border-box", opacity: op, background: safeColor(o.fill, "transparent"), border: `${o.strokeW ?? 1.5}pt solid ${safeColor(o.stroke, "#2563eb")}`, borderRadius: "50%" }} />;
    case "line":
      return (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: op }}>
          <div style={{ width: "100%", borderTop: `${o.strokeW ?? 2}pt solid ${safeColor(o.stroke, "#111827")}` }} />
        </div>
      );
  }
}

export function FloatLayer({ floats, selectedId, zoom, onSelect, onChange, onCommit }: Props) {
  const drag = useRef<{ id: string; mode: "move" | Handle; sx: number; sy: number; o: FloatObj; moved: boolean } | null>(null);
  const k = 0.75 / zoom; // ekran pikseli → pt

  const start = (e: React.PointerEvent, o: FloatObj, mode: "move" | Handle) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect(o.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { id: o.id, mode, sx: e.clientX, sy: e.clientY, o: { ...o }, moved: false };
  };

  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.sx) * k;
    const dy = (e.clientY - d.sy) * k;
    d.moved = true;
    const o = d.o;
    if (d.mode === "move") {
      onChange(d.id, { x: Math.max(-o.w + 20, Math.round((o.x + dx) * 10) / 10), y: Math.max(0, Math.round((o.y + dy) * 10) / 10) });
      return;
    }
    let { x, y, w, h } = o;
    const m = d.mode;
    const keep = (o.kind === "image" || o.kind === "chart") && m.length === 2 && !e.altKey;
    const ratio = o.w / Math.max(1, o.h);
    if (m.includes("e")) w = o.w + dx;
    if (m.includes("w")) { w = o.w - dx; x = o.x + dx; }
    if (m.includes("s")) h = o.h + dy;
    if (m.includes("n")) { h = o.h - dy; y = o.y + dy; }
    if (keep) {
      const byW = Math.abs(w - o.w) >= Math.abs((h - o.h) * ratio);
      if (byW) h = w / ratio; else w = h * ratio;
      if (m.includes("w")) x = o.x + o.w - w;
      if (m.includes("n")) y = o.y + o.h - h;
    }
    if (w < MIN) { if (m.includes("w")) x -= MIN - w; w = MIN; }
    if (h < MIN) { if (m.includes("n")) y -= MIN - h; h = MIN; }
    onChange(d.id, { x: Math.round(x * 10) / 10, y: Math.max(0, Math.round(y * 10) / 10), w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 });
  };

  const end = () => {
    if (drag.current?.moved) onCommit();
    drag.current = null;
  };

  return (
    <>
      {floats.map((o, i) => {
        const sel = o.id === selectedId;
        return (
          <div
            key={o.id}
            className={`dw-float ${sel ? "is-selected" : ""}`}
            style={{ position: "absolute", left: `${o.x}pt`, top: `${o.y}pt`, width: `${o.w}pt`, height: `${o.h}pt`, zIndex: (o.front ? 20 : 1) + i, pointerEvents: "auto", cursor: "move", touchAction: "none" }}
            onPointerDown={(e) => start(e, o, "move")}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
          >
            <Body o={o} />
            {sel &&
              HANDLES.map((h) => (
                <span key={h} className="dw-fh" style={POS[h]} onPointerDown={(e) => start(e, o, h)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
              ))}
          </div>
        );
      })}
    </>
  );
}
