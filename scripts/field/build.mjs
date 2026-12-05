#!/usr/bin/env node
// Zero State · field build — writes the static SVG fallbacks of the reference field.
//
//   node scripts/field/build.mjs           regenerate assets/field/*.svg
//   node scripts/field/build.mjs --check   exit 1 if a committed SVG no longer matches the field maths
//
// Every SVG is the field at world time 0, so the static image is the first frame of the live one.
// The origin sits at the centre of each viewBox; 100 viewBox units = 1 field unit (the reference radius).
// Deterministic: the same field-core.js gives the same paths. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { preset, fieldValue, inLane } from '../../assets/field/field-core.js';
import { SIGNATURES } from '../../assets/field/field-signatures.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'assets/field');

// Colours are the sRGB equivalents of tokens.css (ink, muted, accent), so the SVG works as an <img>.
const INK = '#ece4d6';
const ACCENT = '#e28c54';

// Outputs. `span` is the covered area in field units (width, height), `step` the sampling grid.
export const OUTPUTS = [
  { file: 'studio.svg', key: 'studio', span: [16, 10], step: 0.05, tol: 0.006, fade: false },
  { file: 'reference.svg', key: 'reference', span: [16, 10], step: 0.04, tol: 0.006, fade: false },
  ...Object.keys(SIGNATURES).map((key) => ({ file: `sig-${key}.svg`, key, span: [8, 5], step: 0.05, tol: 0.012, fade: false }))
];

function contours(p, span, step) {
  const [sw, sh] = span;
  const nx = Math.round(sw / step) + 1, ny = Math.round(sh / step) + 1;
  const x0 = -sw / 2, y0 = -sh / 2;
  const v = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = fieldValue(p, x0 + i * step, y0 + j * step, 0) * p.density;
  let lo = Infinity, hi = -Infinity;
  for (const a of v) { if (a < lo) lo = a; if (a > hi) hi = a; }
  const levels = [];
  for (let L = Math.ceil(lo); L <= Math.floor(hi); L++) levels.push(L);
  const out = [];
  for (const L of levels) {
    // marching squares; each segment endpoint is keyed by the grid edge it lies on
    const segs = [];
    const pt = (i0, j0, i1, j1) => {
      const a = v[j0 * nx + i0] - L, b = v[j1 * nx + i1] - L;
      const t = a / (a - b);
      return { x: x0 + (i0 + (i1 - i0) * t) * step, y: y0 + (j0 + (j1 - j0) * t) * step, k: i0 < i1 || j0 < j1 ? `${i0},${j0},${i1},${j1}` : `${i1},${j1},${i0},${j0}` };
    };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c0 = v[j * nx + i] > L, c1 = v[j * nx + i + 1] > L, c2 = v[(j + 1) * nx + i + 1] > L, c3 = v[(j + 1) * nx + i] > L;
      const idx = (c0 ? 8 : 0) | (c1 ? 4 : 0) | (c2 ? 2 : 0) | (c3 ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const T = () => pt(i, j, i + 1, j), R = () => pt(i + 1, j, i + 1, j + 1), B = () => pt(i, j + 1, i + 1, j + 1), Lf = () => pt(i, j, i, j + 1);
      const table = {
        1: [[Lf, B]], 2: [[B, R]], 3: [[Lf, R]], 4: [[T, R]], 5: [[Lf, T], [B, R]], 6: [[T, B]], 7: [[Lf, T]],
        8: [[Lf, T]], 9: [[T, B]], 10: [[T, R], [Lf, B]], 11: [[T, R]], 12: [[Lf, R]], 13: [[B, R]], 14: [[Lf, B]]
      };
      for (const [a, b] of table[idx]) segs.push([a(), b()]);
    }
    // join segments into polylines
    const byKey = new Map();
    segs.forEach((s, n) => { for (const e of [0, 1]) { const k = s[e].k; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(n); } });
    const used = new Uint8Array(segs.length);
    for (let n = 0; n < segs.length; n++) {
      if (used[n]) continue;
      used[n] = 1;
      const line = [segs[n][0], segs[n][1]];
      for (const dir of [1, -1]) {
        for (;;) {
          const end = dir === 1 ? line[line.length - 1] : line[0];
          const next = (byKey.get(end.k) || []).find((m) => !used[m]);
          if (next === undefined) break;
          used[next] = 1;
          const s = segs[next];
          const add = s[0].k === end.k ? s[1] : s[0];
          if (dir === 1) line.push(add); else line.unshift(add);
        }
      }
      out.push({ level: L, pts: line });
    }
  }
  return out;
}

// Split polylines where they enter the clear lane on the 45° axis.
function clipLane(p, lines) {
  const res = [];
  for (const l of lines) {
    let cur = [];
    for (const q of l.pts) {
      if (inLane(p, q.x, q.y)) { if (cur.length > 1) res.push({ level: l.level, pts: cur }); cur = []; }
      else cur.push(q);
    }
    if (cur.length > 1) res.push({ level: l.level, pts: cur });
  }
  return res;
}

function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0, at = -1;
    const ax = pts[a].x, ay = pts[a].y, dx = pts[b].x - ax, dy = pts[b].y - ay, len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      // a closed loop starts and ends on the same point: measure from that point instead of a line
      const d = len < 1e-9 ? Math.hypot(pts[i].x - ax, pts[i].y - ay) : Math.abs((pts[i].x - ax) * dy - (pts[i].y - ay) * dx) / len;
      if (d > max) { max = d; at = i; }
    }
    if (max > tol && at > 0) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

const fmt = (n) => (Math.round(n * 1000) / 10).toString(); // field units -> viewBox units, 1 decimal

function svgFor(spec) {
  const p = preset(spec.key);
  const lines = clipLane(p, contours(p, spec.span, spec.step)).map((l) => ({ ...l, pts: simplify(l.pts, spec.tol) }));
  const minor = [], major = [];
  for (const l of lines) {
    const d = 'M' + l.pts.map((q) => `${fmt(q.x)} ${fmt(q.y)}`).join('L');
    ((l.level % p.index === 0) ? major : minor).push(d);
  }
  const [sw, sh] = spec.span;
  const vb = `${fmt(-sw / 2)} ${fmt(-sh / 2)} ${fmt(sw)} ${fmt(sh)}`;
  // the reference ring, broken where the 45° axis crosses it (screen angles -45° and 135°)
  const r = p.R0 * 100, g = Math.asin(Math.min(1, (p.lane * 1.35) / p.R0));
  const at = (a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const t1 = -Math.PI / 4, t2 = (3 * Math.PI) / 4;
  const ring = `M${at(t1 + g)}A${r} ${r} 0 0 1 ${at(t2 - g)}M${at(t2 + g)}A${r} ${r} 0 0 1 ${at(t1 + 2 * Math.PI - g)}`;
  const fade = spec.fade
    ? `<defs><radialGradient id="f" cx="0" cy="0" r="${fmt(Math.min(sw, sh) * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect x="${fmt(-sw / 2)}" y="${fmt(-sh / 2)}" width="${fmt(sw)}" height="${fmt(sh)}" fill="url(#f)"/></mask></defs><g mask="url(#m)">`
    : '<g>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke-linecap="round" stroke-linejoin="round" data-field="${spec.key}">` +
    `<!-- Zero State reference field · ${spec.key} · generated by scripts/field/build.mjs from assets/field/field-core.js; do not edit -->` +
    fade +
    `<path stroke="${INK}" stroke-opacity="0.15" stroke-width="1" vector-effect="non-scaling-stroke" d="${minor.join('')}"/>` +
    `<path stroke="${INK}" stroke-opacity="0.32" stroke-width="1.15" vector-effect="non-scaling-stroke" d="${major.join('')}"/>` +
    `<path stroke="${ACCENT}" stroke-opacity="0.62" stroke-width="1.15" vector-effect="non-scaling-stroke" d="${ring}"/>` +
    '</g></svg>\n';
}

// A tolerant fingerprint: path count and total drawn length, so a Node or platform difference in the last
// digit does not fail the check, but a change to the maths or the presets does.
function fingerprint(svg) {
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  let len = 0, moves = 0;
  for (const d of ds) {
    const nums = d.match(/[ML]|-?\d+(?:\.\d+)?/g) || [];
    let px = null, py = null;
    for (let i = 0; i < nums.length;) {
      const cmd = nums[i++];
      if (cmd !== 'M' && cmd !== 'L') continue;
      const x = +nums[i++], y = +nums[i++];
      if (cmd === 'M') moves++; else if (px !== null) len += Math.hypot(x - px, y - py);
      px = x; py = y;
    }
  }
  return { moves, len };
}

export function check() {
  const problems = [];
  for (const spec of OUTPUTS) {
    const file = path.join(outDir, spec.file);
    if (!fs.existsSync(file)) { problems.push(`assets/field/${spec.file}: missing; run node scripts/field/build.mjs`); continue; }
    const want = fingerprint(svgFor(spec)), have = fingerprint(fs.readFileSync(file, 'utf8'));
    if (Math.abs(want.moves - have.moves) > Math.max(2, want.moves * 0.01) || Math.abs(want.len - have.len) > want.len * 0.005) {
      problems.push(`assets/field/${spec.file}: out of date with field-core.js (paths ${have.moves}/${want.moves}, length ${have.len.toFixed(0)}/${want.len.toFixed(0)}); run node scripts/field/build.mjs`);
    }
  }
  const expected = new Set(OUTPUTS.map((o) => o.file));
  for (const f of fs.readdirSync(outDir).filter((f) => f.endsWith('.svg'))) if (!expected.has(f)) problems.push(`assets/field/${f}: not produced by the build; remove it`);
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--check')) {
    const problems = check();
    problems.forEach((p) => console.error(p));
    process.exit(problems.length ? 1 : 0);
  }
  for (const spec of OUTPUTS) {
    const svg = svgFor(spec);
    fs.writeFileSync(path.join(outDir, spec.file), svg);
    console.log(`${spec.file.padEnd(24)} ${(svg.length / 1024).toFixed(1)} KB`);
  }
}
