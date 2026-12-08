import { describe, expect, it } from "vitest";
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, degrees } from "pdf-lib";
import { donukCizim, gorunenBoyut } from "../lib/pdfRotatedDraw";
import { kitapcikYap } from "../lib/pdfImposition";
import { stampQr } from "../lib/pdfQr";

/** drawPage ayarlarının sayfa üzerinde kapladığı dikdörtgen. */
function kaplanan(o: ReturnType<typeof donukCizim>) {
  const a = (((o as { rotate?: { angle: number } }).rotate?.angle ?? 0) * Math.PI) / 180;
  const koseler = [[0, 0], [o.width, 0], [0, o.height], [o.width, o.height]].map(([u, v]) => [
    o.x + u! * Math.cos(a) - v! * Math.sin(a),
    o.y + u! * Math.sin(a) + v! * Math.cos(a),
  ]);
  const xs = koseler.map((k) => k[0]!);
  const ys = koseler.map((k) => k[1]!);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
}

describe("çevrilmiş sayfayı yerleştirme", () => {
  it("her açıda istenen kutuyu tam doldurur", () => {
    for (const aci of [0, 90, 180, 270, -90]) {
      expect(kaplanan(donukCizim({ x: 10, y: 20, width: 100, height: 200 }, aci))).toEqual([10, 20, 110, 220]);
    }
  });

  it("görünen ölçü çeyrek dönüşte yer değiştirir", () => {
    expect(gorunenBoyut(842, 595, 90)).toEqual({ en: 595, boy: 842 });
    expect(gorunenBoyut(595, 842, 180)).toEqual({ en: 595, boy: 842 });
  });

  it("kitapçık yaprağı sayfanın görünen ölçüsüne göre kurulur", async () => {
    const d = await PDFDocument.create();
    const p = d.addPage([842, 595]);
    p.setRotation(degrees(90));
    p.drawText("x", { x: 50, y: 50 });
    const out = await PDFDocument.load(await kitapcikYap(await d.save()));
    const { width, height } = out.getPage(0).getSize();
    expect([Math.round(width), Math.round(height)]).toEqual([1190, 842]);
  });
});

describe("karekod çevrilmiş sayfada", () => {
  it("bağlantı alanı görünen sağ alt köşede kalır", async () => {
    const d = await PDFDocument.create();
    d.addPage([842, 595]).setRotation(degrees(90));
    const out = await stampQr(await d.save(), {
      text: "https://ornek.com", link: "https://ornek.com", ecl: "M", pages: [0], sizeMm: 25,
      marginModules: 4, fg: "#000000", bg: "#ffffff", fx: 1, fy: 1,
    });
    const pdf = await PDFDocument.load(out);
    const annots = pdf.getPage(0).node.Annots()!;
    const rect = (annots.lookup(0, PDFDict).lookup(PDFName.of("Rect"), PDFArray))
      .asArray().map((v) => Math.round((v as PDFNumber).asNumber()));
    // 90° çevrilmiş sayfada ekrandaki sağ alt köşe, sayfa koordinatında sağ üsttür.
    expect(rect[2]).toBe(842);
    expect(rect[3]).toBe(595);
  });
});
