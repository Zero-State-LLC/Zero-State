// Zero State · field raster — renders a field preset to PNG in Node (no dependencies).
// Used for concept boards and to eyeball the SVG generator against the GPU renderer.
// Usage: node scripts/field/raster.mjs <out.png> [key|studio] [w] [h] [t] [originX] [originY] [unitPx] [style]
import fs from 'node:fs';
import zlib from 'node:zlib';
import { preset, fieldValue, inLane } from '../../assets/field/field-core.js';
import '../../assets/field/field-signatures.js'; // registers the per-entry signatures

export function renderRGBA({ key = 'studio', w = 960, h = 600, t = 0, ox = 0.7, oy = 0.45, unit = 150, style = 'contour', overrides = {} }) {
  const p = { ...preset(key), ...overrides };
  const W = w + 2, H = h + 2;
  const f = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i - 1 - ox * w) / unit, y = (j - 1 - oy * h) / unit;
    f[j * W + i] = fieldValue(p, x, y, t * p.speed * 60) * p.density;
  }
  const px = new Uint8ClampedArray(w * h * 4);
  const paper = [26, 23, 20], ink = [236, 228, 214], ember = [226, 140, 84];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j + 1) * W + (i + 1);
    const v = f[k];
    const gx = (f[k + 1] - f[k - 1]) / 2, gy = (f[k + W] - f[k - W]) / 2;
    const g = Math.max(1e-4, Math.hypot(gx, gy));
    const x = (i - ox * w) / unit, y = (j - oy * h) / unit;
    let a = 0;
    if (style === 'contour') {
      const d = Math.abs(((v - 0.5) % 1 + 1) % 1 - 0.5) / g;
      a = Math.max(0, Math.min(1, 1.1 - d)) * 0.42;
      const vi = v / p.index;
      const di = Math.abs(((vi - 0.5) % 1 + 1) % 1 - 0.5) / (g / p.index);
      a = Math.max(a, Math.max(0, Math.min(1, 1.5 - di)) * 0.75);
      if (inLane(p, x, y)) a = 0;
    } else if (style === 'ticks') {
      const cell = 14, ci = Math.floor(i / cell), cj = Math.floor(j / cell);
      const cx = (ci + 0.5) * cell, cy = (cj + 0.5) * cell;
      const kk = (Math.round(cy) + 1) * W + (Math.round(cx) + 1);
      const tx = -(f[kk + W] - f[kk - W]), ty = (f[kk + 1] - f[kk - 1]);
      const tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl, uy = ty / tl;
      const rx = i - cx, ry = j - cy;
      const along = rx * ux + ry * uy, across = Math.abs(-rx * uy + ry * ux);
      if (Math.abs(along) < 5 && across < 0.8) a = 0.6;
    }
    const r = Math.hypot(x, y);
    const ringA = Math.max(0, 1 - Math.abs(r - p.R0) * unit / 1.2) * (inLane(p, x, y) ? 0 : 1);
    const vign = Math.min(1, Math.min(i, w - i, j, h - j) / (0.12 * w));
    const col = ringA > a ? ember : ink;
    const A = Math.max(a, ringA * 0.9) * vign;
    const o = (j * w + i) * 4;
    px[o] = paper[0] + (col[0] - paper[0]) * A;
    px[o + 1] = paper[1] + (col[1] - paper[1]) * A;
    px[o + 2] = paper[2] + (col[2] - paper[2]) * A;
    px[o + 3] = 255;
  }
  return { w, h, px };
}

export function encodePNG({ w, h, px }) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let j = 0; j < h; j++) { raw[j * (w * 4 + 1)] = 0; Buffer.from(px.buffer, j * w * 4, w * 4).copy(raw, j * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [out, key = 'studio', w = 960, h = 600, t = 0, ox = 0.7, oy = 0.45, unit = 150, style = 'contour'] = process.argv.slice(2);
  fs.writeFileSync(out, encodePNG(renderRGBA({ key, w: +w, h: +h, t: +t, ox: +ox, oy: +oy, unit: +unit, style })));
  console.log('wrote', out);
}
