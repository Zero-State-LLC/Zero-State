// Zero State · the reference field — the brand contract, as tests (node --test). Run by npm test.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { preset, fieldValue, inLane, noise3, STUDIO, MODES, fieldGLSL } from '../../assets/field/field-core.js';
import { SIGNATURES } from '../../assets/field/field-signatures.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const keys = ['studio', ...Object.keys(SIGNATURES)];

test('the reference remains: inside R0 the field ignores world time and the pointer', () => {
  for (const key of keys) {
    const p = preset(key);
    for (let i = 0; i < 200; i++) {
      const r = (i % 20) / 20 * p.R0 * 0.98, a = i * 2.39996;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const still = fieldValue(p, x, y, 0);
      const moved = fieldValue(p, x, y, 123.456, { x: x + 0.1, y: y - 0.1, s: 0.55 });
      assert.equal(moved, still, `${key}: origin region moved at (${x.toFixed(2)}, ${y.toFixed(2)})`);
    }
  }
});

test('the world moves: outside R1 the field changes with time', () => {
  for (const key of keys) {
    const p = preset(key);
    let changed = 0;
    for (let i = 0; i < 40; i++) {
      const a = i * 0.7, r = p.R1 * 1.2 + (i % 5) * 0.3;
      if (fieldValue(p, Math.cos(a) * r, Math.sin(a) * r, 0) !== fieldValue(p, Math.cos(a) * r, Math.sin(a) * r, 5)) changed++;
    }
    assert.ok(changed > 30, `${key}: world barely moves (${changed}/40)`);
  }
});

test('inside R0 the contours are circles, split once on the 45° axis', () => {
  const p = preset('studio');
  const r = 0.6 * p.R0;
  // same side of the axis (x + y > 0): equal values at equal radius
  const a1 = fieldValue(p, Math.cos(0.3) * r, Math.sin(0.3) * r, 0);
  const a2 = fieldValue(p, Math.cos(1.2) * r, Math.sin(1.2) * r, 0);
  assert.ok(Math.abs(a1 - a2) < 1e-9, 'not a circle on one side');
  // other side: offset by the split, in contour spacings
  const b = fieldValue(p, Math.cos(Math.PI + 0.7) * r, Math.sin(Math.PI + 0.7) * r, 0);
  assert.ok(Math.abs((a1 - b) - 2 * p.split / p.density) < 1e-6, `split offset is ${(a1 - b).toFixed(4)}`);
});

test('the lane on the axis is clear near the origin only', () => {
  const p = preset('studio');
  assert.equal(inLane(p, 0.3, -0.3), true);
  assert.equal(inLane(p, 0.3, 0.3), false);
  assert.equal(inLane(p, 3, -3), false);
});

test('deterministic and bounded', () => {
  for (let i = 0; i < 500; i++) {
    const x = (i * 0.731) % 9 - 4.5, y = (i * 0.379) % 7 - 3.5, z = i * 0.013;
    const n = noise3(x, y, z);
    assert.equal(n, noise3(x, y, z));
    assert.ok(Math.abs(n) < 1.2, `noise out of range: ${n}`);
  }
});

test('every signature has a mode, a glyph and a static frame; every page key is a signature', () => {
  const glyphs = fs.readFileSync(path.join(root, 'assets/glyphs.svg'), 'utf8');
  for (const [key, sig] of Object.entries(SIGNATURES)) {
    assert.ok(sig.mode in MODES, `${key}: unknown mode ${sig.mode}`);
    assert.ok(glyphs.includes(`id="g-${key}"`), `${key}: no glyph g-${key} in assets/glyphs.svg`);
    assert.ok(fs.existsSync(path.join(root, `assets/field/sig-${key}.svg`)), `${key}: no static frame`);
  }
  for (const dir of ['products', 'clients', 'community', 'skills']) {
    for (const f of fs.readdirSync(path.join(root, dir)).filter((n) => n.endsWith('.html'))) {
      const html = fs.readFileSync(path.join(root, dir, f), 'utf8');
      for (const m of html.matchAll(/data-field="([a-z0-9-]+)"/g)) assert.ok(m[1] in SIGNATURES, `${dir}/${f}: data-field="${m[1]}" has no signature`);
    }
  }
});

test('the GPU port carries the same constants as the CPU maths', () => {
  const src = fs.readFileSync(path.join(root, 'assets/field/field-core.js'), 'utf8');
  const cpu = src.slice(0, src.indexOf('export const fieldGLSL'));
  for (const c of ['0.1031', '0.1030', '0.0973', '33.33', '0.70710678', '0.012', '0.9', '1.618', '2.03', '0.8660254', '2.0944', '5.2', '3.1', '0.82', '0.18', '5.5', '1.25', '1.7', '0.43']) {
    assert.ok(cpu.includes(c), `constant ${c} missing from the JS maths`);
    assert.ok(fieldGLSL.includes(c), `constant ${c} missing from the GLSL port`);
  }
  assert.equal(STUDIO.index, 5);
});
