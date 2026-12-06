/**
 * Küçük, bağımlılıksız GIF89a kodlayıcı (çok kareli, döngülü).
 * Renk: 256 renkli sabit RGB 3-3-2 paleti + Floyd–Steinberg dağıtma → düzgün geçişler.
 */

export function lzw(indices: Uint8Array, minCode: number): Uint8Array {
  const clear = 1 << minCode, eoi = clear + 1;
  const out: number[] = [];
  let cur = 0, bits = 0;
  const emit = (code: number, size: number) => {
    cur |= code << bits; bits += size;
    while (bits >= 8) { out.push(cur & 255); cur >>>= 8; bits -= 8; }
  };
  let size = minCode + 1, next = eoi + 1;
  let dict = new Map<number, number>();
  emit(clear, size);
  let prefix = indices[0]!;
  for (let i = 1; i < indices.length; i++) {
    const c = indices[i]!;
    const key = (prefix << 8) | c;
    const hit = dict.get(key);
    if (hit !== undefined) { prefix = hit; continue; }
    emit(prefix, size);
    if (next < 4096) {
      dict.set(key, next++);
      if (next - 1 === (1 << size) && size < 12) size++;
    } else {
      emit(clear, size);
      dict = new Map(); size = minCode + 1; next = eoi + 1;
    }
    prefix = c;
  }
  emit(prefix, size);
  emit(eoi, size);
  if (bits > 0) out.push(cur & 255);
  return Uint8Array.from(out);
}

function quantize332(rgba: Uint8ClampedArray, w: number, h: number): Uint8Array {
  const buf = new Float32Array(w * h * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) { buf[j] = rgba[i]!; buf[j + 1] = rgba[i + 1]!; buf[j + 2] = rgba[i + 2]!; }
  const idx = new Uint8Array(w * h);
  const lv = [7, 7, 3];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x, q = p * 3;
      const cc = [0, 0, 0];
      for (let c = 0; c < 3; c++) {
        const v = Math.max(0, Math.min(255, buf[q + c]!));
        const lvl = Math.round((v / 255) * lv[c]!);
        cc[c] = lvl;
        const err = v - (lvl / lv[c]!) * 255;
        if (x + 1 < w) buf[q + 3 + c] = buf[q + 3 + c]! + (err * 7) / 16;
        if (y + 1 < h) {
          if (x > 0) buf[q + w * 3 - 3 + c] = buf[q + w * 3 - 3 + c]! + (err * 3) / 16;
          buf[q + w * 3 + c] = buf[q + w * 3 + c]! + (err * 5) / 16;
          if (x + 1 < w) buf[q + w * 3 + 3 + c] = buf[q + w * 3 + 3 + c]! + err / 16;
        }
      }
      idx[p] = (cc[0]! << 5) | (cc[1]! << 2) | cc[2]!;
    }
  }
  return idx;
}

export function encodeGif(frames: ImageData[], delayMs: number, loop = true): Uint8Array {
  const w = frames[0]!.width, h = frames[0]!.height;
  const out: number[] = [];
  const push = (...a: number[]) => out.push(...a);
  const w16 = (n: number) => push(n & 255, n >> 8);
  push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61);
  w16(w); w16(h);
  push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) {
    push(Math.round(((i >> 5) & 7) * 255 / 7), Math.round(((i >> 2) & 7) * 255 / 7), Math.round((i & 3) * 255 / 3));
  }
  if (loop) push(0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0, 0, 0);
  for (const f of frames) {
    push(0x21, 0xf9, 0x04, 0x00);
    w16(Math.max(2, Math.round(delayMs / 10)));
    push(0, 0);
    push(0x2c); w16(0); w16(0); w16(w); w16(h); push(0);
    push(8);
    const data = lzw(quantize332(f.data, w, h), 8);
    for (let i = 0; i < data.length; i += 255) {
      const n = Math.min(255, data.length - i);
      push(n);
      for (let k = 0; k < n; k++) out.push(data[i + k]!);
    }
    push(0);
  }
  push(0x3b);
  return Uint8Array.from(out);
}
