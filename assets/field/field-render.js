// Zero State · the reference field — the GPU side: WebGL2 setup, one draw per frame, the frame loop.
// Runs inside field-worker.js on an OffscreenCanvas (preferred: nothing on the main thread) or, where
// that is unavailable, on the main thread from field-gl.js. It never touches the DOM.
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
uniform vec4 uWave;     // a struck ripple: origin (field units), age (s), on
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
  float r = length(xy);
  // a struck ripple runs out through the world and dies away within ~4 s; the reference never feels it
  float wd = length(xy - uWave.xy) - 1.5 * uWave.z;
  float wv = uWave.w * exp(-wd * wd * 1.2 - uWave.z * 0.55) * smoothstep(uR0, uR1, r);
  float v = (fieldValue(xy, uTime) + wv * sin(wd * 5.0) * 0.3) * uDensity;
  float minor = iso(v, 0.3) * 0.15;
  float major = iso(v / uIndex, 0.45) * 0.32;
  float lane = (abs((xy.x + xy.y) * 0.70710678) < uLane && r < uR0 * 1.35) ? 0.0 : 1.0;
  float ringW = fwidth(r * uUnit);
  float ring = (1.0 - smoothstep(0.6 * ringW, 1.6 * ringW, abs(r - uR0) * uUnit)) * 0.62;
  // a soft lens under the pointer brightens the world it bends; it never reaches the reference
  vec2 dp = xy - uPush.xy;
  float lens = exp(-dot(dp, dp) / 0.5) * clamp(uPush.z, 0.0, 1.0) * smoothstep(uR0, uR1, r);
  float a = max(max(minor, major) * lane * (1.0 + 1.6 * lens + 2.4 * wv), exp(-wd * wd * 120.0) * wv * 0.34);
  float ra = ring * lane;
  vec3 col = mix(uInk, uAccent, ra > a ? 1.0 : 0.0);
  float alpha = max(a, ra) * uAlpha;
  outColor = vec4(col * alpha, alpha);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;
const raf = (fn) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(fn) : setTimeout(() => fn(performance.now()), 16));
const caf = (id) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id));

// emit(type, data): 'shown' after the first frame, 'slow' when frames keep running late,
// 'unsupported' when there is no WebGL2, the shader fails, or the GPU is a software rasterizer.
export function createFieldRenderer(canvas, key, tier, emit) {
  const p = preset(key || 'studio');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) { emit('unsupported', 'no webgl2'); return null; }
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  if (SOFTWARE.test(renderer)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); emit('unsupported', 'software renderer'); return null; }
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (vs && fs) { gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); }
  if (!vs || !fs || !gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); emit('unsupported', 'shader'); return null; }
  gl.useProgram(prog);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const U = {};
  for (const n of ['uRes', 'uOrigin', 'uUnit', 'uTime', 'uPush', 'uWave', 'uMode', 'uSeed', 'uFreq', 'uWarp', 'uAmp', 'uR0', 'uR1', 'uRadial', 'uSplit', 'uDensity', 'uLane', 'uIndex', 'uInk', 'uAccent', 'uAlpha']) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.uMode, p.modeId);
  gl.uniform1f(U.uSeed, p.seed); gl.uniform1f(U.uFreq, p.freq); gl.uniform1f(U.uWarp, p.warp); gl.uniform1f(U.uAmp, p.amp);
  gl.uniform1f(U.uR0, p.R0); gl.uniform1f(U.uR1, p.R1); gl.uniform1f(U.uRadial, p.radial); gl.uniform1f(U.uSplit, p.split);
  gl.uniform1f(U.uDensity, p.density); gl.uniform1f(U.uLane, p.lane); gl.uniform1f(U.uIndex, p.index);
  gl.uniform3fv(U.uInk, hex('#ece4d6')); gl.uniform3fv(U.uAccent, hex('#e28c54'));
  gl.uniform1f(U.uAlpha, 1);
  gl.clearColor(0, 0, 0, 0);

  const FPS_IDLE = [0, 24, 30, 30][tier] || 30;
  const FPS_ACTIVE = [0, 30, 60, 60][tier] || 60;
  const S = { visible: false, hidden: false, still: false, push: { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0, at: -1e9 }, wave: { x: 0, y: 0, at: -1e9 } };
  let base = 1, zoom = 1, id = 0, running = false, dirty = true, destroyed = false, worldT = 0, scrollT = 0, last = 0, shown = false, slow = 0, frames = 0, ticks = 0;

  const frame = (now) => {
    id = 0;
    if (destroyed) return;
    const push = S.push;
    const age = (now - S.wave.at) / 1000, active = now - push.at < 1500 || age < 4;
    const interval = 1000 / (active ? FPS_ACTIVE : FPS_IDLE);
    const dt = last ? now - last : interval;
    if (dt < interval - 2 && !dirty) { schedule(); return; }
    last = now;
    if (!S.still) worldT += Math.min(dt, 100) / 1000 * p.speed * 60;
    if (now - push.at > (push.hold || 900)) push.ts = 0; // a pointer's well settles; a page-held well stays its hold
    push.x += (push.tx - push.x) * 0.12; push.y += (push.ty - push.y) * 0.12; push.s += (push.ts - push.s) * 0.06;
    gl.uniform1f(U.uTime, worldT + scrollT);
    gl.uniform3f(U.uPush, push.x, push.y, push.s);
    gl.uniform4f(U.uWave, S.wave.x, S.wave.y, age, age < 4 ? 1 : 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = false;
    if (!shown) { shown = true; emit('shown'); }
    if (ticks++ % 20 === 0) emit('time', { t: worldT + scrollT, still: S.still });
    frames++;
    if (dt > interval * 1.6) slow++;
    if (frames === 45) { if (slow > 20) emit('slow'); frames = 0; slow = 0; }
    schedule();
  };
  const settled = () => S.still && Math.abs(S.push.s) < 0.002 && S.push.ts === 0;
  const schedule = () => {
    if (destroyed || !S.visible || S.hidden || (settled() && !dirty)) { running = false; return; }
    running = true;
    id = raf(frame);
  };
  const wake = () => { if (!running && !id) schedule(); };

  return {
    set(patch) {
      if (patch.geom) {
        const g = patch.geom;
        canvas.width = g.w; canvas.height = g.h;
        gl.viewport(0, 0, g.w, g.h);
        gl.uniform2f(U.uRes, g.w, g.h);
        gl.uniform2f(U.uOrigin, g.ox, g.oy);
        base = g.unit; gl.uniform1f(U.uUnit, base * zoom);
        dirty = true;
      }
      if ('visible' in patch) S.visible = patch.visible;
      if ('hidden' in patch) S.hidden = patch.hidden;
      if ('still' in patch) { S.still = patch.still; if (S.still) { S.push.ts = 0; S.push.s = 0; } dirty = true; }
      if ('scroll' in patch && !S.still) { scrollT = patch.scroll * 2.4; dirty = true; }
      if ('amp' in patch && !S.still) { gl.uniform1f(U.uAmp, p.amp * patch.amp); dirty = true; }
      if ('zoom' in patch && !S.still) { zoom = patch.zoom; gl.uniform1f(U.uUnit, base * zoom); dirty = true; } // a page-driven zoom about the origin
      if (patch.push && !S.still) { Object.assign(S.push, patch.push); S.push.at = performance.now(); }
      if (patch.wave && !S.still) { S.wave = { ...patch.wave, at: performance.now() }; dirty = true; }
      wake();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      caf(id);
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteVertexArray(vao);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
