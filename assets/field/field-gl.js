// Zero State · the reference field, drawn live — the DOM side.
//
// site.js imports this only when a [data-field] element is near the viewport, motion is allowed and the
// device tier permits it. The static SVG inside the element stays until the first frame is on screen,
// then cross-fades out, so nothing shifts and no frame is ever blank.
//
// The GPU work runs in a Worker on an OffscreenCanvas (field-worker.js → field-render.js), so shader
// compiles and frames never block the page; browsers without OffscreenCanvas WebGL2 in workers run the
// same renderer on the main thread. Draws only while visible, the tab is visible and motion is on;
// resolution and frame rate follow the device tier and step down if frames run late; software GPUs
// keep the static frame. Everything is released on destroy.
import { createFieldRenderer } from './field-render.js';
import { preset } from './field-core.js';

const canWorker = () => typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;

export function mountField(host, opts = {}) {
  const key = host.dataset.field || 'studio';
  const tier = opts.tier ?? 2;
  const originEl = opts.origin || host;
  const BASE_SCALE = [0.5, 0.5, 0.75, 1][tier] || 0.75;
  const DPR_CAP = [1, 1, 1.5, 2][tier] || 1.5;
  let scale = BASE_SCALE, destroyed = false;
  const geom = { w: 0, h: 0, ox: 0, oy: 0, unit: 100, k: 1 };

  const canvas = document.createElement('canvas');
  canvas.className = 'field__live';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  // the world clock, shared so the page can move things with the field (drift.js)
  const p = preset(key);
  let clock = { t: 0, at: performance.now(), still: !!opts.still };
  const onEvent = (type, data) => {
    if (destroyed) return;
    if (type === 'time') { clock = { t: data.t, at: performance.now(), still: data.still }; return; }
    if (type === 'shown') host.classList.add('field--live');
    else if (type === 'slow' && scale > 0.4) { scale = Math.max(0.4, scale * 0.75); send({ geom: measure() }); }
    else if (type === 'unsupported') destroy();
  };

  // One renderer, two homes.
  let send, stop;
  let worker = null;
  if (canWorker()) {
    try {
      worker = new Worker(new URL('./field-worker.js', import.meta.url), { type: 'module' });
      const off = canvas.transferControlToOffscreen();
      worker.onmessage = (e) => onEvent(e.data.type, e.data.data);
      worker.onerror = () => destroy();
      send = (patch) => worker.postMessage({ type: 'set', patch });
      stop = () => { worker.postMessage({ type: 'destroy' }); };
      worker.postMessage({ type: 'init', canvas: off, key, tier }, [off]);
    } catch { worker = null; }
  }
  if (!worker) {
    const r = createFieldRenderer(canvas, key, tier, onEvent);
    if (!r) { canvas.remove(); return null; }
    send = (patch) => r.set(patch);
    stop = () => r.destroy();
  }

  // Geometry: the origin is a point of opts.origin (opts.at, in fractions) and one field unit is
  // opts.unit(originRect, hostRect) CSS px. Measured on resize only.
  function measure() {
    const hr = host.getBoundingClientRect();
    const or = originEl.getBoundingClientRect();
    const k = Math.min(window.devicePixelRatio || 1, DPR_CAP) * scale;
    const [ax, ay] = opts.at || [0.5, 0.5];
    geom.k = k;
    geom.w = Math.max(1, Math.round(hr.width * k));
    geom.h = Math.max(1, Math.round(hr.height * k));
    geom.ox = (or.left + or.width * ax - hr.left) * k;
    geom.oy = (or.top + or.height * ay - hr.top) * k;
    geom.unit = (opts.unit ? opts.unit(or, hr) : Math.min(or.width, or.height) / 2) * k;
    return { w: geom.w, h: geom.h, ox: geom.ox, oy: geom.oy, unit: geom.unit };
  }

  // Pointer: the world bends under the pointer; the origin never does (the maths weights it by A(r)).
  let still = !!opts.still;
  const onMove = (e) => {
    if (e.pointerType === 'touch' || still) return;
    const hr = host.getBoundingClientRect();
    send({ push: { tx: ((e.clientX - hr.left) * geom.k - geom.ox) / geom.unit, ty: ((e.clientY - hr.top) * geom.k - geom.oy) / geom.unit, ts: 1.3 } });
  };
  const io = new IntersectionObserver(([e]) => send({ visible: e.isIntersecting }), { rootMargin: '80px' });
  const ro = new ResizeObserver(() => send({ geom: measure() }));
  const onVis = () => send({ hidden: document.hidden });
  // Scroll-linked: leaving the field moves the world on (never the origin). Not a scroll hijack.
  let scrollTick = 0;
  const driven = host.dataset.fieldScroll === 'driven';
  const onDrive = (e) => { if (!still) send({ amp: e.detail.amp, scroll: e.detail.t / 2.4 }); };
  const onScroll = () => {
    if (driven || scrollTick) return;
    scrollTick = requestAnimationFrame(() => {
      scrollTick = 0;
      const hr = host.getBoundingClientRect();
      send({ scroll: Math.min(1, Math.max(0, -hr.top / Math.max(1, hr.height))) });
    });
  };
  send({ geom: measure(), still, hidden: document.hidden });
  io.observe(host);
  ro.observe(host);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  if (driven) host.addEventListener('zs:field', onDrive);

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    io.disconnect(); ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', onScroll);
    host.removeEventListener('zs:field', onDrive);
    try { stop?.(); } catch { /* already gone */ }
    if (worker) setTimeout(() => worker.terminate(), 500);
    host.classList.remove('field--live');
    canvas.remove();
  }

  return {
    setStill(v) { still = !!v; send({ still }); },
    worldTime() { return clock.still || still ? clock.t : clock.t + (performance.now() - clock.at) / 1000 * p.speed * 60; },
    get preset() { return p; },
    destroy,
    get tier() { return tier; },
    get scale() { return scale; }
  };
}
