import type { OutputFormat } from "../../../lib/imageCompress";

export type FormatChoice = OutputFormat | "auto";

/** Dosya türü (+ şeffaf yer rengi). Kalite her zaman en yüksektir; kullanıcıya sorulmaz. */
export function FormatFields({
  tr,
  format,
  setFormat,
  autoLabel,
  background,
  setBackground,
}: {
  tr: boolean;
  format: FormatChoice;
  setFormat: (f: FormatChoice) => void;
  autoLabel?: { tr: string; en: string };
  background?: string;
  setBackground?: (c: string) => void;
}) {
  const showBg = setBackground && (format === "image/jpeg" || format === "auto");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="field">
        <span>{tr ? "Dosya türü" : "File type"}</span>
        <DropMenu
          value={format}
          onChange={(v) => setFormat(v as FormatChoice)}
          options={[
            { id: "auto", text: tr ? (autoLabel?.tr ?? "Yüklediğinizle aynı (önerilen)") : (autoLabel?.en ?? "Same as uploaded (recommended)") },
            { id: "image/jpeg", text: tr ? "JPG" : "JPG", hint: tr ? "Her yerde açılır" : "Opens everywhere" },
            { id: "image/png", text: "PNG", hint: tr ? "Kayıpsız, şeffaflığı korur" : "Lossless, keeps transparency" },
            { id: "image/webp", text: "WebP", hint: tr ? "Web için küçük dosya" : "Small file for the web" },
          ]}
        />
      </div>
      {showBg ? (
        <label className="field">
          <span>{tr ? "Şeffaf yerlerin rengi (JPG için)" : "Colour for transparent areas (JPG)"}</span>
          <input type="color" value={background} onChange={(e) => setBackground!(e.target.value)} className="h-[46px] cursor-pointer p-1" />
        </label>
      ) : null}
    </div>
  );
}

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Check, ChevronDown } from "lucide-react";

const RANGE_STYLE = { padding: 0, border: 0, background: "transparent" } as const;

/** Etiketli kaydırıcı: dolu iz + değer etiketi. */
export function Slider({
  label, value, min, max, step = 1, onChange, unit = "", hint, disabled,
}: {
  label: string; value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; unit?: string; hint?: string; disabled?: boolean;
}) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <label className="field ph-slider">
      <span className="ph-slider__head">
        <span>{label}</span>
        <span className="ph-chip ph-chip--accent">{value}{unit}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value} disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ph-range" style={{ ...RANGE_STYLE, ["--pct" as string]: `${pct}%` }}
      />
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

export type MenuOption<T extends string | number> = { id: T; text: string; hint?: string };

/**
 * MODERN AÇILIR MENÜ — seçili değer tek satırda görünür; basınca seçenekler aşağıya doğru
 * yumuşakça açılır (içeriği iterek; kırpılmaz). Seçince kapanır. Esc ve dışarı tıklama kapatır.
 */
export function DropMenu<T extends string | number>({
  value, options, onChange, disabled,
}: {
  value: T; options: MenuOption<T>[]; onChange: (v: T) => void; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const cur = options.find((o) => o.id === value) ?? options[0];
  // Kısa seçenekler yan yana dizilir (3 ya da 2 sütun); uzunlar alt alta kalır.
  const longest = Math.max(...options.map((o) => Math.max(o.text.length, o.hint?.length ?? 0)));
  const cols = options.length < 2 ? 1 : longest <= 16 ? 3 : longest <= 34 ? 2 : 1;
  const gridCls = cols === 3 ? "grid grid-cols-2 gap-1 sm:grid-cols-3" : cols === 2 ? "grid grid-cols-1 gap-1 sm:grid-cols-2" : "flex flex-col gap-0.5";
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={box} className="ph-menu" data-open={open ? "true" : "false"} data-disabled={disabled ? "true" : undefined}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className="ph-menu__btn"
      >
        <span className="min-w-0 flex-1">
          <span className="ph-menu__value">{cur?.text}</span>
          {cur?.hint ? <span className="ph-menu__hint">{cur.hint}</span> : null}
        </span>
        <span className="ph-menu__chev"><ChevronDown className="h-4 w-4" aria-hidden /></span>
      </button>
      <div id={id} className="ph-menu__panel">
        <div className="min-h-0 overflow-hidden">
          <ul role="listbox" className={`${gridCls} ph-menu__list`}>
            {options.map((o) => {
              const on = o.id === value;
              return (
                <li key={String(o.id)} role="option" aria-selected={on}>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => { onChange(o.id); setOpen(false); }}
                    className="ph-menu__opt"
                    data-on={on ? "true" : undefined}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="ph-menu__opt-text">{o.text}</span>
                      {o.hint ? <span className="ph-menu__opt-hint">{o.hint}</span> : null}
                    </span>
                    <span className="ph-menu__tick" aria-hidden>{on ? <Check className="h-3.5 w-3.5" /> : null}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Seçenek menüsü (tek seçim) — etiketli, açılır kapanır. */
export function Chips<T extends string | number>({
  label, value, options, onChange, hint,
}: {
  label: string; value: T; options: MenuOption<T>[]; onChange: (v: T) => void; hint?: string;
}) {
  return (
    <div className="field field--full">
      <span>{label}</span>
      <DropMenu value={value} options={options} onChange={onChange} />
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-[46px] cursor-pointer p-1" />
    </label>
  );
}

/** Küçük, hızlı önizleme tuvali: görseli yükler, her render'da `draw` ile üzerine çizer. */
export function LiveCanvas({
  url, draw, maxSide = 720, bg, children,
}: {
  url: string;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, img: HTMLImageElement) => void;
  maxSide?: number;
  bg?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const img = new Image();
    img.onload = () => { imgRef.current = img; setTick((n) => n + 1); };
    img.src = url;
  }, [url]);
  useEffect(() => {
    const c = ref.current;
    const img = imgRef.current;
    if (!c || !img) return;
    const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.max(1, Math.round(img.naturalWidth * s));
    c.height = Math.max(1, Math.round(img.naturalHeight * s));
    const ctx = c.getContext("2d")!;
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
    drawRef.current(ctx, c.width, c.height, img);
  });
  void tick;
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0b0f1a] p-3">
      <div className="relative mx-auto inline-block max-w-full">
        <canvas ref={ref} className="mx-auto block max-h-[360px] max-w-full rounded-lg" />
        {children}
      </div>
    </div>
  );
}

/** UYARI KUTUSU — sitede uyarı/dikkat/ipucu her yerde belirgin SARI (amber) kutudur. */
export function Warn({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p role="note" className={`field--full flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-amber-200 ${className}`}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/**
 * KENDİ ÖLÇÜM — genişlik × yükseklik; cm ya da mm girilir (virgül ya da nokta olur). Değerler mm olarak saklanır.
 * Yazarken ara değerler ("15,") bozulmaz; geçerli sayı oluşunca üst bileşene bildirilir.
 */
export function SizeInput({
  wMm, hMm, onChange, tr, maxMm = 2000, label,
}: {
  wMm: number; hMm: number; onChange: (w: number, h: number) => void; tr: boolean; maxMm?: number; label?: string;
}) {
  const [unit, setUnit] = useState<"cm" | "mm">("cm");
  const f = unit === "cm" ? 10 : 1;
  const show = (mm: number) => String(Math.round((mm / f) * 100) / 100).replace(".", ",");
  const [dw, setDw] = useState(show(wMm));
  const [dh, setDh] = useState(show(hMm));
  const parse = (t: string) => {
    const n = Number(t.replace(",", "."));
    return Number.isFinite(n) && n > 0 ? Math.min(maxMm, Math.max(5, Math.round(n * f * 10) / 10)) : null;
  };
  const commit = (a: string, b: string) => {
    const w = parse(a), h = parse(b);
    if (w && h) onChange(w, h);
  };
  const switchUnit = (u: "cm" | "mm") => {
    const nf = u === "cm" ? 10 : 1;
    setUnit(u);
    setDw(String(Math.round((wMm / nf) * 100) / 100).replace(".", ","));
    setDh(String(Math.round((hMm / nf) * 100) / 100).replace(".", ","));
  };
  const bad = !parse(dw) || !parse(dh);
  return (
    <div className="field field--full">
      <span>{label ?? (tr ? "Kendi ölçünüz" : "Your own size")}</span>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-[110px] flex-1">
          <span className="mb-1 block text-[12px] text-slate-400">{tr ? "Genişlik" : "Width"} ({unit})</span>
          <input inputMode="decimal" value={dw} onChange={(e) => { setDw(e.target.value); commit(e.target.value, dh); }} />
        </label>
        <span className="pb-3 text-slate-400" aria-hidden>×</span>
        <label className="min-w-[110px] flex-1">
          <span className="mb-1 block text-[12px] text-slate-400">{tr ? "Yükseklik" : "Height"} ({unit})</span>
          <input inputMode="decimal" value={dh} onChange={(e) => { setDh(e.target.value); commit(dw, e.target.value); }} />
        </label>
        <div className="flex gap-1 pb-0.5" role="group" aria-label={tr ? "Birim" : "Unit"}>
          {(["cm", "mm"] as const).map((u) => (
            <button key={u} type="button" onClick={() => switchUnit(u)} className={`ph-btn ${unit === u ? "ph-btn--on" : ""}`}>{u}</button>
          ))}
        </div>
      </div>
      {bad ? <span className="field-hint ph-warn-text">{tr ? "Geçerli bir sayı yazın (örn. 15,5)." : "Enter a valid number (e.g. 15.5)."}</span> : <span className="field-hint">{wMm / 10} × {hMm / 10} cm</span>}
    </div>
  );
}
