import { describe, it, expect } from "vitest";
import { PDFDocument, degrees, PDFRawStream, PDFArray, decodePDFRawStream } from "pdf-lib";
import UTIF from "utif2";
import { applyAnnotations, applySignatures, imagesToPdf, cropPdf, type AnnotationItem } from "../lib/clientPdf";
import { pageFrame, uprightPlacement } from "../lib/pdfPageFrame";
import { planGeometry, SIZE_PRESETS } from "../lib/imageResize";
import { isTruncatedJpeg } from "../lib/imageCompress";
import { tiffDpi, pageDataComplete } from "../lib/tiffPages";
import { orderColumns, pageSpeechText, endParagraph } from "../lib/pdfSpeechText";
import { itemsToParagraphs, type TextItem } from "../lib/pdfToUdf";

// ─── Yardımcılar ──────────────────────────────────────────────────────────────
const PNG2 = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEklEQVR4nGP8z8Dwn4EIwDiqEAAqkQPtaokmvgAAAABJRU5ErkJggg=="),
  (c) => c.charCodeAt(0),
);

async function pdfWith(rotation: number, crop?: [number, number, number, number]): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  const p = d.addPage([300, 400]);
  if (crop) p.setCropBox(...crop);
  p.setRotation(degrees(rotation));
  return d.save();
}

/** Sayfa içerik akışlarını metne çevirir (çizim komutlarını okumak için). */
async function contentOf(bytes: Uint8Array): Promise<string> {
  const doc = await PDFDocument.load(bytes);
  const c = doc.getPage(0).node.Contents();
  const refs = c instanceof PDFArray ? c.asArray() : c ? [c] : [];
  let out = "";
  for (const r of refs) {
    const s = doc.context.lookup(r);
    if (s instanceof PDFRawStream) out += new TextDecoder().decode(decodePDFRawStream(s).decode()) + "\n";
  }
  return out;
}

/**
 * Çizilen ilk yol (pdf-lib dikdörtgeni "cm" ötelemesi + m/l komutlarıyla yazar) için sayfa
 * koordinatında [x, y, genişlik, yükseklik] sınır kutusunu döndürür.
 */
function firstRect(content: string): number[] {
  let tx = 0;
  let ty = 0;
  for (const m of content.matchAll(/^1 0 0 1 (-?[\d.]+) (-?[\d.]+) cm$/gm)) {
    tx += Number(m[1]);
    ty += Number(m[2]);
  }
  const pts = [...content.matchAll(/^(-?[\d.]+) (-?[\d.]+) [ml]$/gm)].map((m) => [Number(m[1]) + tx, Number(m[2]) + ty]);
  expect(pts.length, "çizim noktası bulunamadı").toBeGreaterThan(1);
  const xs = pts.map((p) => p[0]!);
  const ys = pts.map((p) => p[1]!);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

// ─── PDF İşaretle / İmza: görünen alan eşlemesi ───────────────────────────────
describe("pageFrame (görünen alan → sayfa koordinatı)", () => {
  it("döndürmesiz sayfada sol-üst köşe, PDF'in sol-üstüdür", async () => {
    const f = pageFrame((await PDFDocument.load(await pdfWith(0))).getPage(0));
    expect(f.visW).toBe(300);
    expect(f.visH).toBe(400);
    expect(f.toPdf(0, 0)).toEqual({ x: 0, y: 400 });
    expect(f.toPdf(300, 400)).toEqual({ x: 300, y: 0 });
  });

  it.each([
    [90, { x: 0, y: 0 }, { x: 300, y: 400 }],
    [180, { x: 300, y: 0 }, { x: 0, y: 400 }],
    [270, { x: 300, y: 400 }, { x: 0, y: 0 }],
  ])("%i derece döndürülmüş sayfada görünen sol-üst ve sağ-alt köşe doğru eşlenir", async (rot, tl, br) => {
    const f = pageFrame((await PDFDocument.load(await pdfWith(rot))).getPage(0));
    const swap = rot === 90 || rot === 270;
    expect(f.visW).toBe(swap ? 400 : 300);
    expect(f.visH).toBe(swap ? 300 : 400);
    expect(f.toPdf(0, 0)).toEqual(tl);
    // br: tl köşesi sayfanın bir köşesi; karşısındaki köşe sağ-alttır.
    expect(f.toPdf(f.visW, f.visH)).toEqual(br);
  });

  it("CropBox varsa görünen alan CropBox'tır (MediaBox değil)", async () => {
    const f = pageFrame((await PDFDocument.load(await pdfWith(0, [50, 100, 200, 250]))).getPage(0));
    expect(f.visW).toBe(200);
    expect(f.visH).toBe(250);
    expect(f.toPdf(0, 0)).toEqual({ x: 50, y: 350 }); // CropBox'ın sol-üstü
  });

  it("görsel dik durur: döndürmesiz sayfada açı 0, 90'da 90 (içerik ekranda dik)", async () => {
    const f0 = pageFrame((await PDFDocument.load(await pdfWith(0))).getPage(0));
    expect(uprightPlacement(f0, 10, 20, 30, 40).angleDeg).toBe(0);
    const f90 = pageFrame((await PDFDocument.load(await pdfWith(90))).getPage(0));
    expect(uprightPlacement(f90, 10, 20, 30, 40).angleDeg).toBe(90);
    // Ek eğim saat yönünde olduğundan açıdan düşülür.
    expect(uprightPlacement(f0, 10, 20, 30, 40, 30).angleDeg).toBe(-30);
  });
});

describe("applyAnnotations — döndürülmüş / kırpılmış sayfa", () => {
  const rect: AnnotationItem = {
    type: "rect", page: 0, xNorm: 0, yNorm: 0, wNorm: 0.5, hNorm: 0.25, color: [1, 0, 0], borderWidth: 2,
  };

  it("döndürmesiz: kutu sol-üst köşede (PDF'te y yukarı)", async () => {
    const [x, y, w, h] = firstRect(await contentOf(await applyAnnotations(await pdfWith(0), [rect])));
    expect([x, y, w, h]).toEqual([0, 300, 150, 100]);
  });

  it("90 derece döndürülmüş sayfa: kutu EKRANDA sol-üstte kalır (PDF'te sol-alt köşeye karşılık gelir)", async () => {
    // Görünen alan 400 genişlik × 300 yükseklik; kutu görünen alanın yarısı × çeyreği = 200 × 75.
    const [x, y, w, h] = firstRect(await contentOf(await applyAnnotations(await pdfWith(90), [rect])));
    expect(x).toBe(0);
    expect(y).toBe(0);
    expect(w).toBe(75);
    expect(h).toBe(200);
  });

  it("CropBox'lı sayfa: kutu CropBox'ın sol-üstünden başlar", async () => {
    const [x, y, w, h] = firstRect(await contentOf(await applyAnnotations(await pdfWith(0, [50, 100, 200, 250]), [rect])));
    expect([x, y, w, h]).toEqual([50, 350 - 62.5, 100, 62.5]);
  });

  it("görsel ve ok da döndürülmüş sayfada hata vermeden gömülür", async () => {
    const items: AnnotationItem[] = [
      { type: "image", page: 0, xNorm: 0.6, yNorm: 0.1, wNorm: 0.2, aspect: 1, pngBytes: PNG2 },
      { type: "line", page: 0, x1Norm: 0.1, y1Norm: 0.9, x2Norm: 0.5, y2Norm: 0.5, color: [0, 0, 1], thickness: 3, arrow: true },
    ];
    for (const rot of [90, 180, 270]) {
      const out = await applyAnnotations(await pdfWith(rot), items);
      expect((await PDFDocument.load(out)).getPageCount()).toBe(1);
    }
  });
});

describe("applySignatures — döndürülmüş sayfa", () => {
  it("imza her dönüşte gömülür ve sayfa sayısı korunur", async () => {
    for (const rot of [0, 90, 180, 270]) {
      const out = await applySignatures(await pdfWith(rot), [
        { pngBytes: PNG2, aspect: 1, page: 0, xNorm: 0.1, yNorm: 0.1, wNorm: 0.3, rotationDeg: 20 },
      ]);
      expect((await PDFDocument.load(out)).getPageCount()).toBe(1);
    }
  });
});

// ─── Fotoğraf Boyutlandır ───────────────────────────────────────────────────────
describe("planGeometry", () => {
  const base = { format: "image/jpeg" as const, quality: 0.9, background: "#fff" };

  it("doldur: hedef orana ortadan kırpar, boşluk bırakmaz", () => {
    const p = planGeometry(4000, 3000, { ...base, width: 300, height: 300, fit: "cover" });
    expect(p.draw).toEqual({ x: 0, y: 0, w: 300, h: 300 });
    expect(p.crop.w).toBe(3000);
    expect(p.crop.h).toBe(3000);
    expect(p.crop.x).toBe(500); // ortadan
  });

  it("sığdır: tamamı sığar, kalan yer ortalanır", () => {
    const p = planGeometry(400, 300, { ...base, width: 600, height: 700, fit: "contain" });
    expect(p.draw.w).toBe(600);
    expect(p.draw.h).toBe(450);
    expect(p.draw.y).toBe(125);
  });

  it("esnet: oran korunmaz", () => {
    const p = planGeometry(400, 300, { ...base, width: 100, height: 100, fit: "stretch" });
    expect(p.crop).toEqual({ x: 0, y: 0, w: 400, h: 300 });
    expect(p.draw).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });

  it("1x1 kaynak ve çok büyük hedef bozulmadan hesaplanır", () => {
    const p = planGeometry(1, 1, { ...base, width: 591, height: 709, fit: "cover" });
    expect(p.tw).toBe(591);
    expect(p.th).toBe(709);
    expect(p.crop.w).toBeGreaterThanOrEqual(1);
  });

  it("platform ölçüleri platformların yardım sayfalarındaki değerlerdir (2026-12-07)", () => {
    const size = (id: string) => { const p = SIZE_PRESETS.find((x) => x.id === id)!; return `${p.w}x${p.h}`; };
    expect(size("ig-tall")).toBe("1080x1440");
    expect(size("fb-cover")).toBe("851x315");
    expect(size("x-header")).toBe("1500x500");
    expect(size("li-post")).toBe("1200x627");
    expect(size("li-cover")).toBe("1512x256");
    expect(size("li-profile")).toBe("1584x396");
    expect(size("yt-thumb")).toBe("3840x2160");
    expect(size("yt-banner")).toBe("2560x1440");
  });

  it("resmî belge ölçüleri 300 dpi'de milimetre karşılığıdır", () => {
    const mm = (v: number) => Math.round((v / 25.4) * 300);
    const get = (id: string) => SIZE_PRESETS.find((p) => p.id === id)!;
    expect([get("biyometrik-50x60").w, get("biyometrik-50x60").h]).toEqual([mm(50), mm(60)]);
    expect([get("vize-35x45").w, get("vize-35x45").h]).toEqual([mm(35), mm(45)]);
    expect([get("vesikalik-45x60").w, get("vesikalik-45x60").h]).toEqual([mm(45), mm(60)]);
  });
});

describe("isTruncatedJpeg (yarım inmiş JPEG)", () => {
  const jpeg = (len: number, withEoi: boolean) => {
    const b = new Uint8Array(len);
    b[0] = 0xff;
    b[1] = 0xd8;
    for (let i = 2; i < len; i++) b[i] = 0x11;
    if (withEoi) {
      b[len - 2] = 0xff;
      b[len - 1] = 0xd9;
    }
    return new Blob([b]);
  };

  it("bitiş işareti sondaysa sağlamdır", async () => {
    expect(await isTruncatedJpeg(jpeg(5000, true))).toBe(false);
  });
  it("bitiş işareti yoksa kesiktir", async () => {
    expect(await isTruncatedJpeg(jpeg(5000, false))).toBe(true);
    expect(await isTruncatedJpeg(jpeg(500000, false))).toBe(true);
  });
  it("sonuna veri eklenmiş (hareketli fotoğraf) sağlam JPEG kesik sayılmaz", async () => {
    const main = new Uint8Array(200_000).fill(0x11);
    main[0] = 0xff;
    main[1] = 0xd8;
    main[150_000] = 0xff;
    main[150_001] = 0xd9; // ana görüntü burada biter
    const tail = new Uint8Array(100_000).fill(0x22); // eklenmiş video
    expect(await isTruncatedJpeg(new Blob([main, tail]))).toBe(false);
  });
  it("JPEG olmayan dosyaya karışmaz", async () => {
    expect(await isTruncatedJpeg(new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3])]))).toBe(false);
  });
});

// ─── TIFF'ten PDF'e ───────────────────────────────────────────────────────────
describe("TIFF çözünürlük ve eksik veri", () => {
  it("tiffDpi: inç, santimetre ve birimsiz değerleri doğru yorumlar", () => {
    expect(tiffDpi({ t282: [[300, 1]], t283: [[300, 1]], t296: [2] })).toBe(300);
    expect(tiffDpi({ t282: [[300, 1]], t283: [[300, 1]] })).toBe(300); // birim yoksa inç
    expect(Math.round(tiffDpi({ t282: [[118, 1]], t283: [[118, 1]], t296: [3] })!)).toBe(300); // 118 nokta/cm ≈ 300 dpi
    expect(tiffDpi({ t282: [[1, 1]], t283: [[1, 1]], t296: [1] })).toBeUndefined(); // birimsiz
    expect(tiffDpi({ t282: [[5, 1]], t283: [[5, 1]], t296: [2] })).toBeUndefined(); // anlamsız
    expect(tiffDpi({})).toBeUndefined();
  });

  it("gerçek bir TIFF'te eksiksiz veri tamam, kesilmişte eksik görünür", () => {
    const w = 40;
    const h = 30;
    const rgba = new Uint8Array(w * h * 4).fill(200);
    const tif = new Uint8Array(UTIF.encodeImage(rgba, w, h));
    const ifd = UTIF.decode(tif.buffer.slice(0) as ArrayBuffer)[0]!;
    expect(pageDataComplete(ifd, tif.byteLength)).toBe(true);
    expect(pageDataComplete(ifd, Math.floor(tif.byteLength / 2))).toBe(false);
  });
});

describe("imagesToPdf — çözünürlüklü sayfa boyutu", () => {
  it("300 dpi'lik görsel 'kendi boyutu'nda gerçek kâğıt ölçüsünde olur (A4)", async () => {
    // 2x2 PNG'yi 300 dpi'lik A4 ölçüsüymüş gibi işaretlemek için dpi değeri yeterlidir.
    const out = await imagesToPdf([{ bytes: PNG2, mime: "image/png", dpi: 144 }], "original");
    const { width, height } = (await PDFDocument.load(out)).getPage(0).getSize();
    expect(width).toBe(1); // 2 piksel × 72/144
    expect(height).toBe(1);
  });
  it("dpi yoksa piksel = punto (eski davranış)", async () => {
    const out = await imagesToPdf([{ bytes: PNG2, mime: "image/png" }], "original");
    const { width } = (await PDFDocument.load(out)).getPage(0).getSize();
    expect(width).toBe(2);
  });
});

// ─── Sesli Okuma ──────────────────────────────────────────────────────────────
describe("Sesli okuma metni", () => {
  const line = (str: string, x: number, y: number): TextItem => ({ str, x, y, w: str.length * 5.5, h: 11 });

  it("paragraf sonuna nokta ekler, işaret varsa dokunmaz", () => {
    expect(endParagraph("Merhaba dünya")).toBe("Merhaba dünya.");
    expect(endParagraph("Gerçekten mi?")).toBe("Gerçekten mi?");
    expect(endParagraph("   ")).toBe("");
  });

  it("tek sütunlu sayfa aynen soldan sağa/yukarıdan aşağı okunur", () => {
    const items = Array.from({ length: 12 }, (_, i) => line(`Bu bir satırdır numara ${i} ve metin sürer`, 60, 780 - i * 14));
    expect(orderColumns(items)).toHaveLength(1);
    const text = pageSpeechText(items);
    expect(text.indexOf("numara 0")).toBeLessThan(text.indexOf("numara 11"));
  });

  it("iki sütunlu sayfada önce sol sütun, sonra sağ sütun okunur", () => {
    const items: TextItem[] = [];
    for (let i = 0; i < 8; i++) {
      items.push(line(`Sol sütun satırı ${i} uzun bir cümlenin devamı`, 60, 780 - i * 14));
      items.push(line(`Sağ sütun satırı ${i} uzun bir cümlenin devamı`, 320, 780 - i * 14));
    }
    const text = pageSpeechText(items);
    expect(text.indexOf("Sol sütun satırı 7")).toBeLessThan(text.indexOf("Sağ sütun satırı 0"));
  });

  it("sayfa genişliğindeki başlık sütunlardan önce okunur", () => {
    const items: TextItem[] = [{ str: "Makalenin Başlığı Tüm Sayfa Boyunca Uzanır Burada Gerçekten Uzun", x: 60, y: 800, w: 480, h: 18 }];
    for (let i = 0; i < 8; i++) {
      items.push(line(`Sol sütun satırı ${i} uzun bir cümlenin devamı`, 60, 760 - i * 14));
      items.push(line(`Sağ sütun satırı ${i} uzun bir cümlenin devamı`, 320, 760 - i * 14));
    }
    const text = pageSpeechText(items);
    expect(text.indexOf("Makalenin Başlığı")).toBe(0);
    expect(text.indexOf("Sol sütun satırı 7")).toBeLessThan(text.indexOf("Sağ sütun satırı 0"));
  });

  it("tablo benzeri kısa hücreler sütun sanılmaz", () => {
    const items: TextItem[] = [];
    for (let i = 0; i < 10; i++) {
      items.push(line(`Ürün ${i}`, 60, 780 - i * 14));
      items.push(line(`${i * 10} TL`, 400, 780 - i * 14));
    }
    expect(orderColumns(items)).toHaveLength(1);
  });
});

describe("cropPdf — döndürülmüş / kırpılmış sayfa", () => {
  const r = { xNorm: 0, yNorm: 0, wNorm: 0.5, hNorm: 0.25 }; // görünen sol-üst çeyrek-yarım
  const box = async (bytes: Uint8Array) => {
    const b = (await PDFDocument.load(bytes)).getPage(0).getCropBox();
    return [b.x, b.y, b.width, b.height];
  };
  it("döndürmesiz: sol-üst köşe", async () => {
    expect(await box(await cropPdf(await pdfWith(0), r))).toEqual([0, 300, 150, 100]);
  });
  it("90 derece: görünen sol-üst, sayfada sol-alta karşılık gelir", async () => {
    // görünen alan 400x300; kutu 200x75 → sayfa koordinatında 75 genişlik, 200 yükseklik
    expect(await box(await cropPdf(await pdfWith(90), r))).toEqual([0, 0, 75, 200]);
  });
  it("180 ve 270 derece görünen alanın sol-üstünü alır", async () => {
    expect(await box(await cropPdf(await pdfWith(180), r))).toEqual([150, 0, 150, 100]);
    expect(await box(await cropPdf(await pdfWith(270), r))).toEqual([225, 200, 75, 200]);
  });
  it("önceden kırpılmış sayfada kırpma CropBox içine göre yapılır", async () => {
    expect(await box(await cropPdf(await pdfWith(0, [50, 100, 200, 250]), r))).toEqual([50, 287.5, 100, 62.5]);
  });
});

describe("PDF→UDF/Word metin sırası — iki sütun", () => {
  it("itemsToParagraphs önce sol sütunu, sonra sağ sütunu verir", () => {
    const mk = (str: string, x: number, y: number): TextItem => ({ str, x, y, w: str.length * 5.5, h: 11 });
    const items: TextItem[] = [];
    for (let i = 0; i < 8; i++) {
      items.push(mk(`Sol sütun satırı ${i} uzun bir cümlenin devamı`, 60, 780 - i * 14));
      items.push(mk(`Sağ sütun satırı ${i} uzun bir cümlenin devamı`, 320, 780 - i * 14));
    }
    const text = itemsToParagraphs(items).join(" ");
    expect(text.indexOf("Sol sütun satırı 7")).toBeLessThan(text.indexOf("Sağ sütun satırı 0"));
  });
});
