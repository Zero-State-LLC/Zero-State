// Zero State · the reference field — the one source of truth for the field's maths.
//
// "The world moves. The reference remains." A scalar field whose contour lines are exact circles
// around a fixed origin (the reference), split on the mark's 45° axis. Away from the origin a slowly
// evolving world takes over the contours. The pointer pushes the world, never the origin.
//
// This file is imported by the browser renderer (field-gl.js, which ports `fieldGLSL` below to the
// GPU) and by Node (scripts/field/build.mjs, which writes the static SVG fallbacks), so the brand reads
// the same with animation, JavaScript or WebGL off. Every number lives here. No dependencies.

const f32 = Math.fround;
const fract32 = (x) => f32(x - Math.floor(x));

// hash33 from “Hash without Sine”, Copyright (c) 2014 David Hoskins, MIT (assets/THIRD_PARTY_NOTICES.md),
// evaluated in float32 so the CPU matches the GPU closely.
function hash33(x, y, z) {
  let a = fract32(f32(x * 0.1031)), b = fract32(f32(y * 0.1030)), c = fract32(f32(z * 0.0973));
  const d = f32(f32(f32(a * f32(b + 33.33)) + f32(b * f32(a + 33.33))) + f32(c * f32(c + 33.33)));
  a = f32(a + d); b = f32(b + d); c = f32(c + d);
  return [
    fract32(f32(f32(a + a) * c)) * 2 - 1,
    fract32(f32(f32(a + b) * b)) * 2 - 1,
    fract32(f32(f32(b + a) * a)) * 2 - 1
  ];
}

// 3D gradient noise with quintic fade, range about ±0.9.
export function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const g = (cx, cy, cz) => {
    const h = hash33(ix + cx, iy + cy, iz + cz);
    return h[0] * (fx - cx) + h[1] * (fy - cy) + h[2] * (fz - cz);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  return lerp(
    lerp(lerp(g(0, 0, 0), g(1, 0, 0), ux), lerp(g(0, 1, 0), g(1, 1, 0), ux), uy),
    lerp(lerp(g(0, 0, 1), g(1, 0, 1), ux), lerp(g(0, 1, 1), g(1, 1, 1), ux), uy),
    uz
  );
}

const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Modes give each portfolio entry its own world inside the parent field. 0 is the studio's own field.
export const MODES = { drift: 0, hex: 1, interference: 2, ratchet: 3, wave: 4, sweep: 5, terrace: 6, chain: 7, meander: 8, world: 9 };

// The studio field. Units: 1 = the reference radius (R0 sits on the mark's zero ring).
export const STUDIO = {
  key: 'studio', mode: 'drift', seed: 0,
  density: 7,        // contour lines per unit
  R0: 1.0,           // inside: exact circles (the reference)
  R1: 2.4,           // outside: the world has fully taken over
  radial: 0.30,      // how much of the radial potential survives out in the world
  amp: 2.0,          // world amplitude
  freq: 0.4,         // world frequency
  warp: 0.9,         // domain warp strength
  speed: 0.018,      // world time per second (slow, ambient)
  split: 0.25,       // contour offset across the 45° axis, in contour spacings (the split zero)
  lane: 0.035,       // half-width of the clear lane on the axis, near the origin
  index: 5           // every nth contour is an index contour
};

// Per-entry signatures. Keys match assets/glyphs.svg (#g-<key>). Each sets a mode and a few numbers;
// anything unset comes from STUDIO.
export const SIGNATURES = {
  noema:        { mode: 'world', seed: 11, freq: 0.5, warp: 1.6, amp: 1.5, density: 8, speed: 0.010 },
  hexwire:      { mode: 'hex', seed: 23, freq: 0.75, amp: 1.0, density: 6, warp: 0.15 },
  jchain:       { mode: 'chain', seed: 31, density: 7, amp: 1.1 },
  patchhive:    { mode: 'interference', seed: 41, freq: 2.6, amp: 1.1, density: 6, warp: 0.25 },
  pawl:         { mode: 'ratchet', seed: 53, freq: 1.1, amp: 1.0, density: 6, speed: 0.03 },
  psyfi:        { mode: 'interference', seed: 61, freq: 4.0, amp: 0.8, density: 8, speed: 0.024, warp: 0.2 },
  blackdog:     { mode: 'wave', seed: 71, freq: 1.7, amp: 1.0, density: 7 },
  surveillance: { mode: 'sweep', seed: 83, freq: 0.9, amp: 2.1, density: 7, speed: 0.05 },
  waykin:       { mode: 'meander', seed: 97, freq: 0.9, amp: 1.0, density: 7 },
  hollersports: { mode: 'terrace', seed: 101, freq: 0.45, amp: 1.5, density: 5, warp: 0.3 },
  marigold:     { mode: 'terrace', seed: 107, freq: 0.6, amp: 1.6, density: 6, warp: 0.6 },
  slosh:        { mode: 'wave', seed: 113, freq: 0.9, amp: 0.75, density: 8, speed: 0.04 },
  autogive:     { mode: 'drift', seed: 127, freq: 0.6, amp: 1.3, density: 6, warp: 0.5 },
  zzthis:       { mode: 'hex', seed: 131, freq: 1.1, amp: 0.8, density: 7, warp: 0.1 },
  suas:         { mode: 'chain', seed: 137, density: 6, amp: 1.3 },
  orchestra:    { mode: 'interference', seed: 149, freq: 1.7, amp: 1.3, density: 6, warp: 0.3 },
  hyperlex:     { mode: 'world', seed: 151, freq: 0.8, warp: 2.0, amp: 1.2, density: 7, speed: 0.03 },
  kubrick:      { mode: 'wave', seed: 157, freq: 0.6, amp: 0.8, density: 9 },
  'neon-genie': { mode: 'sweep', seed: 163, freq: 1.0, amp: 2.2, density: 6 },
  'sigil-forge':{ mode: 'hex', seed: 167, freq: 0.55, amp: 1.2, density: 6, warp: 0.9 }
};

// Variants of the studio field for particular compositions. `reference`: the home hero, where the origin
// is the headline's full stop, so the reference zone is small next to the world's features.
export const VARIANTS = {
  reference: { R0: 0.42, R1: 1.6, radial: 0.2, density: 9 }
};

// Signatures share a smaller reference so the entry's own world fills its frame.
const SIG_BASE = { R0: 0.6, R1: 1.5, radial: 0.04 };

export function preset(key) {
  const variant = key && VARIANTS[key];
  const sig = key && key !== 'studio' && !variant ? SIGNATURES[key] : null;
  if (key && key !== 'studio' && !variant && !sig) throw new Error(`unknown field signature: ${key}`);
  const p = { ...STUDIO, ...(variant || {}), ...(sig ? SIG_BASE : {}), ...(sig || {}), key: key || 'studio' };
  p.modeId = MODES[p.mode];
  return p;
}

// The world term, mode by mode. (x, y) are field units; t is world time.
function world(p, x, y, t) {
  const s = p.seed * 1.618;
  const F = p.freq;
  // domain warp (one octave each axis)
  const wx = noise3(x * F * 0.7 + s, y * F * 0.7, t) * p.warp;
  const wy = noise3(x * F * 0.7, y * F * 0.7 + s + 5.2, t + 3.1) * p.warp;
  const X = x + wx * 0.5, Y = y + wy * 0.5;
  const fbm = (u, v, w) => {
    // three octaves, rotated 37° between octaves
    let a = 0, amp = 0.55, uu = u, vv = v;
    for (let o = 0; o < 3; o++) {
      a += noise3(uu + s, vv - s, w) * amp;
      const ru = uu * 0.80 - vv * 0.60, rv = uu * 0.60 + vv * 0.80;
      uu = ru * 2.03; vv = rv * 2.03; amp *= 0.5;
    }
    return a;
  };
  switch (p.modeId) {
    case 1: { // hex — a board of hex cells, each holding concentric hex rings at its own height
      const k = 1 / (F * 1.6);
      const c = hexCenter(X / k, Y / k);
      const qx = Math.abs(X / k - c[0]), qy = Math.abs(Y / k - c[1]);
      const d = Math.max(qx * 0.8660254 + qy * 0.5, qy);
      return d * k * 2.2 + fbm(c[0] * k * F, c[1] * k * F, t) * 0.9;
    }
    case 2: { // interference — three wave sources slowly orbiting the origin
      let a = 0;
      for (let i = 0; i < 3; i++) {
        const ang = i * 2.0944 + t * 0.6 + s;
        const sx = Math.cos(ang) * 2.2, sy = Math.sin(ang) * 2.2;
        a += Math.cos(Math.hypot(X - sx, Y - sy) * F - t * 9);
      }
      return a / 3;
    }
    case 3: { // ratchet — asymmetric teeth that only ever advance one way
      const u = X * F + t * 6;
      const e = u - Math.floor(u);
      const saw = e < 0.82 ? e / 0.82 : (1 - e) / 0.18;
      return Y * 0.9 - saw * 0.55 + fbm(X * 0.3, Y * 0.3, t) * 0.15;
    }
    case 4: { // wave — stacked oscilloscope traces
      let a = Y * 0.9;
      for (let i = 1; i <= 3; i++) a += Math.sin(X * F * i + t * (4 + i * 2) + s * i) * (0.5 / i);
      return a + fbm(X * 0.4, Y * 0.4, t) * 0.2;
    }
    case 5: { // sweep — a scanning wedge disturbs the world as it passes
      const ang = Math.atan2(Y, X);
      const beam = ang - (t * 12 + s);
      const w = Math.cos(beam) * 0.5 + 0.5;
      return fbm(X * F, Y * F, t) * (0.35 + Math.pow(w, 6) * 1.6);
    }
    case 6: { // terrace — the world sorted into stepped bands
      const q = fbm(X * F, Y * F, t) * 5.5;
      const k = Math.floor(q), e = q - k;
      return (k + smoothstep(0.3, 0.7, e)) / 2.5;
    }
    case 7: { // chain — linked cells along one line
      let a = 0;
      for (let i = -3; i <= 3; i++) {
        const cx = i * 1.25 + Math.sin(t * 3 + i) * 0.15, cy = Math.cos(i * 1.7 + s) * 0.35;
        a += Math.exp(-((X - cx) ** 2 + (Y - cy) ** 2) * 1.6);
      }
      return -a * 1.4 + fbm(X * 0.5, Y * 0.5, t) * 0.3;
    }
    case 8: { // meander — a walked path the contours follow
      const path = Math.sin(X * F + s) * 0.8 + Math.sin(X * F * 0.43 + t * 3) * 0.6;
      return (Y - path) * 0.9 + fbm(X * F, Y * F, t) * 0.25;
    }
    case 9: // world — a deep, slowly folding terrain
      return fbm(X * F, Y * F, t) * 1.3 + fbm(X * F * 0.31 + 7.7, Y * F * 0.31, t * 0.5) * 0.9;
    default: // drift — the studio field
      return fbm(X * F, Y * F, t);
  }
}

function hexCenter(x, y) {
  // nearest centre of a pointy-top hex lattice with unit spacing
  const r3 = Math.sqrt(3);
  const a = [Math.round(x / 2) * 2, Math.round(y / (2 * r3)) * 2 * r3];
  const b = [Math.round((x - 1) / 2) * 2 + 1, Math.round((y - r3) / (2 * r3)) * 2 * r3 + r3];
  return Math.hypot(x - a[0], y - a[1]) < Math.hypot(x - b[0], y - b[1]) ? a : b;
}

// The field value at (x, y), in field units, at time t (seconds of world time already scaled by speed).
// `push` is an optional pointer disturbance { x, y, s } in field units (s = strength).
export function fieldValue(p, x, y, t, push) {
  const r = Math.hypot(x, y);
  const A = smoothstep(p.R0, p.R1, r);
  const side = Math.tanh((x + y) * 0.70710678 / 0.012); // the mark's 45° axis (screen y points down)
  let f = r * (1 - A * (1 - p.radial)) + side * (p.split / p.density) * (1 - A);
  let w = world(p, x, y, t) * p.amp;
  if (push && push.s) {
    const dx = x - push.x, dy = y - push.y;
    w += Math.exp(-(dx * dx + dy * dy) / 0.9) * push.s;
  }
  return f + A * w;
}

// True where the clear lane on the axis hides contours (near the origin only).
export function inLane(p, x, y) {
  const r = Math.hypot(x, y);
  return Math.abs((x + y) * 0.70710678) < p.lane && r < p.R0 * 1.35;
}

// GLSL port of everything above. field-gl.js inserts this into its fragment shader.
export const fieldGLSL = /* glsl */ `
vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx) * 2.0 - 1.0;
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(c) dot(hash33(i + c), f - c)
  return mix(
    mix(mix(G(vec3(0,0,0)), G(vec3(1,0,0)), u.x), mix(G(vec3(0,1,0)), G(vec3(1,1,0)), u.x), u.y),
    mix(mix(G(vec3(0,0,1)), G(vec3(1,0,1)), u.x), mix(G(vec3(0,1,1)), G(vec3(1,1,1)), u.x), u.y),
    u.z);
}
float fbm(vec2 q, float w, float s) {
  float a = 0.0, amp = 0.55;
  for (int o = 0; o < 3; o++) {
    a += noise3(vec3(q.x + s, q.y - s, w)) * amp;
    q = vec2(q.x * 0.80 - q.y * 0.60, q.x * 0.60 + q.y * 0.80) * 2.03;
    amp *= 0.5;
  }
  return a;
}
vec2 hexCenter(vec2 p) {
  const float r3 = 1.7320508;
  vec2 a = vec2(floor(p.x / 2.0 + 0.5) * 2.0, floor(p.y / (2.0 * r3) + 0.5) * 2.0 * r3);
  vec2 b = vec2(floor((p.x - 1.0) / 2.0 + 0.5) * 2.0 + 1.0, floor((p.y - r3) / (2.0 * r3) + 0.5) * 2.0 * r3 + r3);
  return length(p - a) < length(p - b) ? a : b;
}
float world(vec2 xy, float t) {
  float s = uSeed * 1.618, F = uFreq;
  float wx = noise3(vec3(xy.x * F * 0.7 + s, xy.y * F * 0.7, t)) * uWarp;
  float wy = noise3(vec3(xy.x * F * 0.7, xy.y * F * 0.7 + s + 5.2, t + 3.1)) * uWarp;
  vec2 P = xy + vec2(wx, wy) * 0.5;
  if (uMode == 1) {
    float k = 1.0 / (F * 1.6);
    vec2 c = hexCenter(P / k);
    vec2 q = abs(P / k - c);
    float d = max(q.x * 0.8660254 + q.y * 0.5, q.y);
    return d * k * 2.2 + fbm(c * k * F, t, s) * 0.9;
  }
  if (uMode == 2) {
    float a = 0.0;
    for (int i = 0; i < 3; i++) {
      float ang = float(i) * 2.0944 + t * 0.6 + s;
      a += cos(length(P - vec2(cos(ang), sin(ang)) * 2.2) * F - t * 9.0);
    }
    return a / 3.0;
  }
  if (uMode == 3) {
    float e = fract(P.x * F + t * 6.0);
    float saw = e < 0.82 ? e / 0.82 : (1.0 - e) / 0.18;
    return P.y * 0.9 - saw * 0.55 + fbm(P * 0.3, t, s) * 0.15;
  }
  if (uMode == 4) {
    float a = P.y * 0.9;
    for (int i = 1; i <= 3; i++) { float fi = float(i); a += sin(P.x * F * fi + t * (4.0 + fi * 2.0) + s * fi) * (0.5 / fi); }
    return a + fbm(P * 0.4, t, s) * 0.2;
  }
  if (uMode == 5) {
    float beam = atan(P.y, P.x) - (t * 12.0 + s);
    float w = cos(beam) * 0.5 + 0.5;
    return fbm(P * F, t, s) * (0.35 + pow(w, 6.0) * 1.6);
  }
  if (uMode == 6) {
    float q = fbm(P * F, t, s) * 5.5;
    float k = floor(q), e = q - k;
    return (k + smoothstep(0.3, 0.7, e)) / 2.5;
  }
  if (uMode == 7) {
    float a = 0.0;
    for (int i = -3; i <= 3; i++) {
      float fi = float(i);
      vec2 c = vec2(fi * 1.25 + sin(t * 3.0 + fi) * 0.15, cos(fi * 1.7 + s) * 0.35);
      vec2 d = P - c;
      a += exp(-dot(d, d) * 1.6);
    }
    return -a * 1.4 + fbm(P * 0.5, t, s) * 0.3;
  }
  if (uMode == 8) {
    float path = sin(P.x * F + s) * 0.8 + sin(P.x * F * 0.43 + t * 3.0) * 0.6;
    return (P.y - path) * 0.9 + fbm(P * F, t, s) * 0.25;
  }
  if (uMode == 9) return fbm(P * F, t, s) * 1.3 + fbm(vec2(P.x * F * 0.31 + 7.7, P.y * F * 0.31), t * 0.5, s) * 0.9;
  return fbm(P * F, t, s);
}
float fieldValue(vec2 xy, float t) {
  float r = length(xy);
  float A = smoothstep(uR0, uR1, r);
  float side = tanh((xy.x + xy.y) * 0.70710678 / 0.012);
  float f = r * (1.0 - A * (1.0 - uRadial)) + side * (uSplit / uDensity) * (1.0 - A);
  float w = world(xy, t) * uAmp;
  vec2 d = xy - uPush.xy;
  w += exp(-dot(d, d) / 0.9) * uPush.z;
  return f + A * w;
}
`;
