// Zero State · drift — the portfolio's glyphs ride the hero field's contour lines.
//
// Each glyph moves along the isoline it sits on (perpendicular to the field's gradient, from the same
// maths the GPU draws), on the renderer's own world clock, so it travels with the lines rather than across
// them. Glyphs keep out of the reference zone and out of the reading area; when one drifts into either,
// or off the hero, it fades out and reappears elsewhere in the world. Decorative (aria-hidden); the
// entries themselves are linked from the map and the portfolio. Stops when paused, hidden or offscreen.
import { fieldValue } from './field-core.js';

const GROUP = { products: 'var(--color-group-products)', clients: 'var(--color-group-clients)', community: 'var(--color-group-community)', skills: 'var(--color-group-skills)' };

export function startDrift({ hero, host, ctl, avoid, entries, glyphs, count }) {
  const p = ctl.preset;
  const layer = document.createElement('div');
  layer.className = 'drift';
  layer.setAttribute('aria-hidden', 'true');
  host.after(layer);

  const px = (name) => parseFloat(getComputedStyle(host).getPropertyValue(name)) || 0;
  let geo = null;
  const measure = () => {
    const hr = hero.getBoundingClientRect();
    geo = {
      w: hr.width, h: hr.height, ox: px('--fx'), oy: px('--fy'), u: px('--fu') || 120,
      // an avoid item is an element, or { el, top, bottom } for a horizontal band of it (fractions)
      avoid: avoid.map((a) => { const el = a.el || a, r = el.getBoundingClientRect(), t = r.top + r.height * (a.top || 0), b = r.top + r.height * (a.bottom ?? 1); return { l: r.left - hr.left - 24, r: r.right - hr.left + 24, t: t - hr.top - 24, b: b - hr.top + 24 }; })
    };
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(hero);

  const toPx = (x, y) => [geo.ox + x * geo.u, geo.oy + y * geo.u];
  const allowed = (x, y) => {
    const [X, Y] = toPx(x, y);
    return Math.hypot(x, y) > p.R1 * 1.05 && X > 28 && X < geo.w - 28 && Y > 28 && Y < geo.h - 48 && !geo.avoid.some((a) => X > a.l && X < a.r && Y > a.t && Y < a.b);
  };
  const spawn = (n) => {
    for (let i = 0; i < 40; i++) {
      const X = 40 + Math.random() * (geo.w - 80), Y = 40 + Math.random() * (geo.h - 100);
      const x = (X - geo.ox) / geo.u, y = (Y - geo.oy) / geo.u;
      if (allowed(x, y)) { n.x = x; n.y = y; n.age = 0; n.vx = n.vy = 0; return true; }
    }
    return false;
  };

  const nodes = entries.slice(0, count).map(([key, group], i) => {
    const el = document.createElement('span');
    el.className = 'drift__node';
    el.style.setProperty('--g', GROUP[group] || 'var(--color-ink-2)');
    el.innerHTML = `<svg class="glyph" focusable="false"><use href="${glyphs}#g-${key}"></use></svg>`;
    layer.append(el);
    const n = { el, x: 0, y: 0, vx: 0, vy: 0, dir: i % 2 ? 1 : -1, speed: 0.06 + (i % 3) * 0.018, age: 0, tf: '', op: -1 };
    spawn(n);
    return n;
  });

  let raf = 0, last = 0, sampled = 0, visible = true, still = !!(window.zsMotion && window.zsMotion.still);
  // write a glyph's transform and opacity only when they change (style writes cost main-thread time)
  const place = () => {
    for (const n of nodes) {
      const [X, Y] = toPx(n.x, n.y);
      const tf = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`, op = Math.round(Math.min(1, n.age / 1.2) * 90) / 100;
      if (tf !== n.tf) n.el.style.transform = n.tf = tf;
      if (op !== n.op) n.el.style.opacity = String(n.op = op);
    }
  };
  const frame = (now) => {
    raf = 0;
    // 30 fps, in step with the field's own idle frame rate: the glyphs move about 12 px a second
    if (last && now - last < 30) { schedule(); return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.033);
    last = now;
    // the isoline's direction changes slowly: sample the field ten times a second (and after a respawn),
    // move every frame along the last direction
    const fresh = now - sampled > 100;
    if (fresh) sampled = now;
    const t = ctl.worldTime(), e = 0.01;
    for (const n of nodes) {
      if (fresh || (!n.vx && !n.vy)) {
        const f = fieldValue(p, n.x, n.y, t);
        const gx = (fieldValue(p, n.x + e, n.y, t) - f) / e, gy = (fieldValue(p, n.x, n.y + e, t) - f) / e;
        const g = Math.hypot(gx, gy) || 1;
        n.vx = -gy / g; n.vy = gx / g;
      }
      n.x += n.vx * n.dir * n.speed * dt;
      n.y += n.vy * n.dir * n.speed * dt;
      n.age += dt;
      if (!allowed(n.x, n.y)) { n.age = 0; spawn(n); }
    }
    // keep glyphs apart: the later of two crowding glyphs moves to another spot in the world
    for (let i = 1; i < nodes.length; i++) for (let j = 0; j < i; j++) {
      if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) * geo.u < 44) { nodes[i].age = 0; spawn(nodes[i]); break; }
    }
    place();
    schedule();
  };
  const schedule = () => { if (!raf && visible && !still && !document.hidden) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = 0; schedule(); });
  io.observe(hero);
  const onVis = () => { last = 0; schedule(); };
  document.addEventListener('visibilitychange', onVis);
  const onMotion = (ev) => { still = ev.detail.still; last = 0; schedule(); };
  document.addEventListener('zs:motion', onMotion);
  for (const n of nodes) n.age = 1.2; // visible from the start, without a pop-in
  place();
  layer.classList.add('is-on');
  schedule();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect(); ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    document.removeEventListener('zs:motion', onMotion);
    layer.remove();
  };
}
