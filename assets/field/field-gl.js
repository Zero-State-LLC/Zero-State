// Zero State · the reference field, drawn live (WebGL2, one full-screen triangle, no dependencies).
//
// site.js imports this only when a [data-field] element is near the viewport, motion is allowed and the
// device tier permits it. The static SVG inside the element stays until the first frame is on screen,
// then cross-fades out, so nothing shifts and no frame is ever blank.
//
// Draws only while the element is visible, the tab is visible and motion is on. Resolution and frame
// rate come from the device tier and adapt down if frames run long. Everything is released on destroy.
import { preset, fieldGLSL } from './field-core.js';

const VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // canvas size, device px
uniform vec2 uOrigin;   // origin, device px from top-left
uniform float uUnit;    // device px per field unit
uniform float uTime;
uniform vec3 uPush;     // pointer disturbance (x, y in field units, strength)
uniform int uMode;
uniform float uSeed, uFreq, uWarp, uAmp, uR0, uR1, uRadial, uSplit, uDensity, uLane, uIndex;
uniform vec3 uInk, uAccent;
uniform float uAlpha;
out vec4 outColor;
${fieldGLSL}
float iso(float v, float width) {
  float d = abs(fract(v - 0.5) - 0.5);
  float w = fwidth(v);
  return 1.0 - smoothstep(width * w, (width + 1.0) * w, d);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 xy = (px - uOrigin) / uUnit;
  float v = fieldValue(xy, uTime) * uDensity;
  float minor = iso(v, 0.3) * 0.15;
  float major = iso(v / uIndex, 0.45) * 0.32;
  float r = length(xy);
  float lane = (abs((xy.x + xy.y) * 0.70710678) < uLane && r < uR0 * 1.35) ? 0.0 : 1.0;
  float ringW = fwidth(r * uUnit);
  float ring = (1.0 - smoothstep(0.6 * ringW, 1.6 * ringW, abs(r - uR0) * uUnit)) * 0.62;
  float a = max(minor, major) * lane;
  float ra = ring * lane;
  vec3 col = mix(uInk, uAccent, ra > a ? 1.0 : 0.0);
  float alpha = max(a, ra) * uAlpha;
  outColor = vec4(col * alpha, alpha);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function mountField(host, opts = {}) {
  const p = preset(host.dataset.field || 'studio');
  const tier = opts.tier ?? 2;
  const canvas = document.createElement('canvas');
  canvas.className = 'field__live';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[field]', gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('[field]', gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const U = {};
  for (const n of ['uRes', 'uOrigin', 'uUnit', 'uTime', 'uPush', 'uMode', 'uSeed', 'uFreq', 'uWarp', 'uAmp', 'uR0', 'uR1', 'uRadial', 'uSplit', 'uDensity', 'uLane', 'uIndex', 'uInk', 'uAccent', 'uAlpha']) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.uMode, p.modeId);
  gl.uniform1f(U.uSeed, p.seed); gl.uniform1f(U.uFreq, p.freq); gl.uniform1f(U.uWarp, p.warp); gl.uniform1f(U.uAmp, p.amp);
  gl.uniform1f(U.uR0, p.R0); gl.uniform1f(U.uR1, p.R1); gl.uniform1f(U.uRadial, p.radial); gl.uniform1f(U.uSplit, p.split);
  gl.uniform1f(U.uDensity, p.density); gl.uniform1f(U.uLane, p.lane); gl.uniform1f(U.uIndex, p.index);
  gl.uniform3fv(U.uInk, hex('#ece4d6')); gl.uniform3fv(U.uAccent, hex('#e28c54'));
  gl.uniform1f(U.uAlpha, 1);
  gl.clearColor(0, 0, 0, 0);

  host.append(canvas);

  // Geometry: the origin is the centre of opts.origin (an element) or of the host; the unit is
  // opts.unit(rect) in CSS px. Read on resize only.
  const originEl = opts.origin || host;
  const BASE_SCALE = [0.5, 0.5, 0.75, 1][tier] || 0.75;
  const DPR_CAP = [1, 1, 1.5, 2][tier] || 1.5;
  let scale = BASE_SCALE;
  const geom = { w: 0, h: 0, ox: 0, oy: 0, unit: 100, k: 1 };
  const measure = () => {
    const hr = host.getBoundingClientRect();
    const or = originEl.getBoundingClientRect();
    const k = Math.min(window.devicePixelRatio || 1, DPR_CAP) * scale;
    geom.k = k;
    geom.w = Math.max(1, Math.round(hr.width * k));
    geom.h = Math.max(1, Math.round(hr.height * k));
    const [ax, ay] = opts.at || [0.5, 0.5];
    geom.ox = (or.left + or.width * ax - hr.left) * k;
    geom.oy = (or.top + or.height * ay - hr.top) * k;
    geom.unit = (opts.unit ? opts.unit(or, hr) : Math.min(or.width, or.height) / 2) * k;
    canvas.width = geom.w; canvas.height = geom.h;
    gl.viewport(0, 0, geom.w, geom.h);
    gl.uniform2f(U.uRes, geom.w, geom.h);
    gl.uniform2f(U.uOrigin, geom.ox, geom.oy);
    gl.uniform1f(U.uUnit, geom.unit);
    dirty = true;
  };

  // Pointer: the world bends under the pointer; the origin never does (the shader weights it by A(r)).
  const push = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0 };
  const onMove = (e) => {
    if (e.pointerType === 'touch' || still) return;
    const hr = host.getBoundingClientRect();
    push.tx = ((e.clientX - hr.left) * geom.k - geom.ox) / geom.unit;
    push.ty = ((e.clientY - hr.top) * geom.k - geom.oy) / geom.unit;
    push.ts = 0.55;
    lastMove = performance.now();
    wake();
  };
  let lastMove = 0;

  let visible = false, running = false, raf = 0, dirty = true, destroyed = false;
  let still = !!opts.still;
  let worldT = 0, last = 0, shown = false;
  const FPS_IDLE = [0, 24, 30, 30][tier] || 30;
  const FPS_ACTIVE = [0, 30, 60, 60][tier] || 60;
  let slow = 0, frames = 0;

  const frame = (now) => {
    raf = 0;
    if (destroyed) return;
    const active = now - lastMove < 1500;
    const interval = 1000 / (active ? FPS_ACTIVE : FPS_IDLE);
    const dt = last ? now - last : interval;
    if (dt < interval - 2 && !dirty) { schedule(); return; }
    last = now;
    if (!still) worldT += Math.min(dt, 100) / 1000 * p.speed * 60;
    // ease the push toward its target, and let it fade when the pointer rests
    if (now - lastMove > 900) push.ts = 0;
    push.x += (push.tx - push.x) * 0.12; push.y += (push.ty - push.y) * 0.12; push.s += (push.ts - push.s) * 0.06;
    gl.uniform1f(U.uTime, worldT);
    gl.uniform3f(U.uPush, push.x, push.y, push.s);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = false;
    if (!shown) { shown = true; host.classList.add('field--live'); }
    // adapt: if frames keep arriving late, draw fewer pixels
    frames++;
    if (dt > interval * 1.6) slow++;
    if (frames === 45) {
      if (slow > 20 && scale > 0.4) { scale = Math.max(0.4, scale * 0.75); measure(); }
      frames = 0; slow = 0;
    }
    schedule();
  };
  const settled = () => still && Math.abs(push.s) < 0.002 && push.ts === 0;
  const schedule = () => {
    if (destroyed || !visible || document.hidden || (settled() && !dirty)) { running = false; return; }
    running = true;
    raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!running && !raf) schedule(); };

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '80px' });
  io.observe(host);
  const ro = new ResizeObserver(() => { measure(); wake(); });
  ro.observe(host);
  const onVis = () => wake();
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); destroy(); host.classList.remove('field--live'); });

  measure();

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    io.disconnect(); ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pointermove', onMove);
    gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteVertexArray(vao);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  }

  return {
    setStill(v) { still = !!v; if (still) { push.ts = 0; push.s = 0; } dirty = true; wake(); },
    destroy,
    get tier() { return tier; },
    get scale() { return scale; }
  };
}
