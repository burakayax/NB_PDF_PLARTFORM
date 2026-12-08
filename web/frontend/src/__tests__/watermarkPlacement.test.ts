import { describe, expect, it } from "vitest";
import { placeRotated, positionFraction } from "../lib/imageEdit";

const POSITIONS = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"] as const;

describe("filigran yerleşimi", () => {
  it("her konum, açı ve boyutta fotoğrafın içinde kalır", () => {
    const w = 1600, h = 1200;
    for (const p of POSITIONS)
      for (let angle = -90; angle <= 90; angle += 15)
        for (const [tw, th] of [[300, 40], [2400, 360], [4000, 80]]) {
          const { fx, fy } = positionFraction(p);
          const b = placeRotated(w, h, tw, th, (angle * Math.PI) / 180, fx, fy, 30, 20);
          expect(b.cx - b.bw / 2).toBeGreaterThanOrEqual(-0.01);
          expect(b.cx + b.bw / 2).toBeLessThanOrEqual(w + 0.01);
          expect(b.cy - b.bh / 2).toBeGreaterThanOrEqual(-0.01);
          expect(b.cy + b.bh / 2).toBeLessThanOrEqual(h + 0.01);
        }
  });

  it("sığan düz yazıda eski yer korunur", () => {
    const b = placeRotated(1600, 1200, 300, 40, 0, 1, 1, 32, 20);
    expect(b).toMatchObject({ k: 1, cx: 1600 - 32 - 150, cy: 1200 - 40 });
  });
});
