/** Yazı editörü — özel düğümler: yeniden boyutlanır resim, grafik, sayfa sonu; renkli tablo hücreleri. */
import { Node, mergeAttributes, type Extensions } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { useRef } from "react";
import { DEFAULT_CHART, renderChartSvg, sanitizeChart } from "./chartModel";
import { safeImageSrc } from "./sanitize";

/** Resim ve grafik için ortak görünüm: seçilince çerçeve + sağ alt köşeden boyutlandırma. */
function ObjectView({ node, selected, updateAttributes, editor }: NodeViewProps) {
  const isChart = node.type.name === "chart";
  const width = Number(node.attrs.width ?? (isChart ? 440 : 300));
  const drag = useRef<{ x: number; w: number } | null>(null);
  const align = String(node.attrs.align ?? (isChart ? "center" : "left"));

  const onDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: width };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    // ekranda 1 pt = 4/3 px
    const w = Math.max(40, Math.min(700, drag.current.w + ((e.clientX - drag.current.x) * 3) / 4));
    updateAttributes({ width: Math.round(w) });
  };
  const onUp = () => { drag.current = null; };

  const body = isChart ? (
    <div style={{ width: `${width}pt` }} dangerouslySetInnerHTML={{ __html: renderChartSvg(sanitizeChart(node.attrs.spec)).replace(/width="520" height="300"/, 'width="100%" height="auto"') }} />
  ) : (
    <img src={safeImageSrc(node.attrs.src)} alt="" draggable={false} style={{ width: `${width}pt`, display: "block" }} />
  );

  return (
    <NodeViewWrapper className={`dw-obj ${selected ? "is-selected" : ""}`} data-align={align} style={{ textAlign: align as "left" }}>
      <div className="dw-obj-box" data-drag-handle draggable={editor.isEditable} style={{ display: "inline-block", position: "relative", maxWidth: "100%" }}>
        {body}
        {selected && editor.isEditable && <span className="dw-handle" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} title="Boyutlandır" />}
      </div>
    </NodeViewWrapper>
  );
}

const alignAttr = {
  align: { default: null as string | null, parseHTML: (el: HTMLElement) => el.getAttribute("data-align"), renderHTML: (a: Record<string, unknown>) => (a.align ? { "data-align": a.align } : {}) },
};

export const DocImage = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: "", parseHTML: (el: HTMLElement) => safeImageSrc(el.getAttribute("src")), renderHTML: (a: Record<string, unknown>) => ({ src: safeImageSrc(a.src) }) },
      width: { default: 300 },
      ratio: { default: 0 },
      ...alignAttr,
    };
  },
  parseHTML: () => [{ tag: "img[src]" }],
  renderHTML: ({ HTMLAttributes }) => ["img", mergeAttributes(HTMLAttributes)],
  addNodeView: () => ReactNodeViewRenderer(ObjectView),
});

export const DocChart = Node.create({
  name: "chart",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      spec: { default: DEFAULT_CHART, parseHTML: (el: HTMLElement) => { try { return JSON.parse(el.getAttribute("data-spec") ?? ""); } catch { return DEFAULT_CHART; } }, renderHTML: (a: Record<string, unknown>) => ({ "data-spec": JSON.stringify(a.spec) }) },
      width: { default: 440 },
      ...alignAttr,
    };
  },
  parseHTML: () => [{ tag: "div[data-chart]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-chart": "1" })],
  addNodeView: () => ReactNodeViewRenderer(ObjectView),
});

function PageBreakView() {
  return (
    <NodeViewWrapper className="dw-pagebreak" contentEditable={false}>
      <span>Sayfa sonu</span>
    </NodeViewWrapper>
  );
}

export const PageBreak = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  selectable: true,
  parseHTML: () => [{ tag: "div[data-page-break]" }],
  renderHTML: () => ["div", { "data-page-break": "1" }],
  addNodeView: () => ReactNodeViewRenderer(PageBreakView),
});

const cellBg = {
  backgroundColor: {
    default: null as string | null,
    parseHTML: (el: HTMLElement) => el.getAttribute("data-bg") || el.style.backgroundColor || null,
    renderHTML: (a: Record<string, unknown>) => (a.backgroundColor ? { "data-bg": a.backgroundColor, style: `background-color:${a.backgroundColor}` } : {}),
  },
};

export function buildExtensions(placeholder: string): Extensions {
  return [
    StarterKit.configure({ heading: { levels: [1, 2, 3, 4] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer nofollow" } } }),
    TextStyleKit.configure({ fontSize: {}, lineHeight: {}, backgroundColor: {} }),
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Subscript,
    Superscript,
    Table.configure({ resizable: true, lastColumnResizable: true }),
    TableRow,
    TableHeader.extend({ addAttributes() { return { ...this.parent?.(), ...cellBg }; } }),
    TableCell.extend({ addAttributes() { return { ...this.parent?.(), ...cellBg }; } }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Placeholder.configure({ placeholder }),
    CharacterCount,
    DocImage,
    DocChart,
    PageBreak,
  ];
}

