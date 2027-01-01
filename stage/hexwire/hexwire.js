(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = () => document.documentElement.dataset.motion === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the board tour: five real parts of one real screenshot (coordinates in its 1320 x 2868 px) ---------- */
  const W = 1320, H = 2868;
  const STEPS = [
    { name: 'Four runners', note: 'Each has a role, and a colour on the board.', box: [270, 180, 1030, 540], zoom: 1.24 },
    { name: 'Signal', note: 'Signal mode adds a die. That is the power half of the trade.', box: [780, 2280, 228, 162], zoom: 2.1 },
    { name: 'Trace', note: 'Power costs exposure, and this is where you read it: 2 of 4.', box: [980, 2174, 118, 96], zoom: 2.3 },
    { name: 'Lay low', note: 'The way back down, and it costs you tempo.', box: [1020, 2280, 160, 162], zoom: 2.1 },
    { name: 'The dice', note: 'Every hit shows its working: 4P − 1 soak = 3 damage.', box: [8, 2668, 1304, 192], zoom: 1.02 },
  ];
  const phones = $('.phones'), world = $('.phone__world'), ring = $('.phone__ring'), play = $('.try__play');
  const shots = $$('.phone__world img'), tabs = $$('.views button'), bars = $$('.try__bar span');
  const SECONDS = 4.2;
  let step = -1, playing = false, spent = 0, before = 0, shown = true, raf = 0;

  const focus = (s) => {
    const z = s.zoom, cx = (s.box[0] + s.box[2] / 2) / W, cy = (s.box[1] + s.box[3] / 2) / H;
    const clamp = (c) => Math.min(0, Math.max(1 - z, 0.5 - c * z));
    world.style.transform = `translate(${clamp(cx) * 100}%, ${clamp(cy) * 100}%) scale(${z})`;
    const pad = 10;
    Object.assign(ring.style, { left: (s.box[0] - pad) / W * 100 + '%', top: (s.box[1] - pad) / H * 100 + '%', width: (s.box[2] + pad * 2) / W * 100 + '%', height: (s.box[3] + pad * 2) / H * 100 + '%' });
  };
  const show = (key) => {
    shots.forEach((i) => i.classList.toggle('is-on', i.dataset.shot === key));
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === key)));
  };
  const go = (i) => {
    step = (i + STEPS.length) % STEPS.length;
    const s = STEPS[step];
    show('combat'); phones.classList.add('is-touring'); focus(s);
    $('.try__name b').textContent = `${step + 1}/${STEPS.length}`;
    $('.try__name span').textContent = s.name; $('.try__note').textContent = s.note;
    bars.forEach((b, n) => b.style.setProperty('--fill', n < step || (n === step && !playing) ? '100%' : '0%'));
    spent = 0;
  };
  const tick = (now) => {
    raf = 0; if (!playing || !shown) return;
    spent += Math.max(0, Math.min(100, now - before)); before = now;
    const k = spent / (SECONDS * 1000);
    bars[step].style.setProperty('--fill', Math.min(100, k * 100) + '%');
    if (k >= 1) { if (step === STEPS.length - 1) { stop(); rest(); return; } go(step + 1); }
    wake();
  };
  const wake = () => { if (!raf && playing && shown) raf = requestAnimationFrame(tick); };
  const label = () => { play.setAttribute('aria-label', playing ? 'Pause the board tour' : 'Play the board tour'); play.firstElementChild.firstElementChild.setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'); };
  const stop = () => { playing = false; cancelAnimationFrame(raf); raf = 0; label(); };
  const rest = () => {
    step = -1; world.style.transform = 'none'; phones.classList.remove('is-touring');
    $('.try__name b').textContent = '0:21'; $('.try__name span').textContent = 'Read the board';
    $('.try__note').textContent = 'Five parts of one turn, on the real combat screen.';
    bars.forEach((b) => b.style.setProperty('--fill', '0%'));
  };
  play.addEventListener('click', () => { if (playing) return stop(); playing = true; label(); go(step < 0 ? 0 : step); before = performance.now(); wake(); });
  /* pausing motion stops the tour; scrolling away holds it */
  const hush = () => { if (playing && still()) { stop(); bars[step].style.setProperty('--fill', '100%'); } };
  new MutationObserver(hush).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', hush);
  new IntersectionObserver((es) => { shown = es[es.length - 1].isIntersecting; before = performance.now(); wake(); }).observe($('.stage'));
  $('[data-prev]').addEventListener('click', () => { stop(); go(step < 0 ? STEPS.length - 1 : step - 1); });
  $('[data-next]').addEventListener('click', () => { stop(); go(step + 1); });
  $$('.try__bar button').forEach((b, i) => b.addEventListener('click', () => { stop(); go(i); }));
  const view = (key) => { stop(); rest(); show(key); };
  tabs.forEach((b) => b.addEventListener('click', () => view(b.dataset.view)));
  $$('.peek').forEach((b) => b.addEventListener('click', () => view(b.dataset.view)));
  rest(); label();

  /* ---------- the hex floor: cells light under the pointer in the four runners' colours ---------- */
  const cv = $('.hexfloor'), g = cv.getContext('2d'), hero = $('.stage');
  const COL = ['255,106,61', '180,92,255', '37,230,255', '255,208,46', '29,255,165'];
  const R = 46, DX = R * 1.5, DY = R * Math.sqrt(3) * 0.72;
  let w = 0, h = 0, on = true, last = 0; const lit = new Map();
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75), r = hero.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); draw(0); };
  const path = (x, y, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72); } g.closePath(); };
  const centre = (c, r) => [c * DX, r * DY + (c & 1 ? DY / 2 : 0)];
  const light = (c, r, v, k) => { const key = c + ',' + r, e = lit.get(key); if (!e || e.v < v) lit.set(key, { c, r, v, k: e ? e.k : k }); };
  const draw = (dt) => {
    g.clearRect(0, 0, w, h); g.lineWidth = 1;
    for (let c = 0; c <= w / DX + 1; c++) for (let r = 0; r <= h / DY + 1; r++) {
      const [x, y] = centre(c, r), fall = 0.05 + 0.15 * Math.pow(y / h, 2) + 0.07 * (x / w);
      g.strokeStyle = `rgba(60,200,180,${fall})`; path(x, y, R - 3); g.stroke();
    }
    lit.forEach((e, key) => {
      const [x, y] = centre(e.c, e.r);
      g.strokeStyle = `rgba(${COL[e.k]},${e.v * 0.9})`; g.fillStyle = `rgba(${COL[e.k]},${e.v * 0.13})`; path(x, y, R - 3); g.fill(); g.lineWidth = 1.5; g.stroke();
      e.v -= dt * 0.75; if (e.v <= 0) lit.delete(key);
    });
  };
  let idle = 0, walker = [3, 6], k = 4;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!on || still()) return;
    idle += dt;
    if (idle > 0.3) { idle = 0; walker[0] += Math.random() < 0.5 ? 1 : -1; walker[1] += Math.round(Math.random() * 2 - 1); const mc = w / DX, mr = h / DY; if (walker[0] < 0 || walker[0] > mc || walker[1] < 0 || walker[1] > mr) { walker = [Math.random() * mc | 0, (0.4 + Math.random() * 0.6) * mr | 0]; k = Math.random() * 5 | 0; } light(walker[0], walker[1], 0.75, k); }
    draw(dt);
  };
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || still()) return;
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = Math.round(x / DX), q = Math.round((y - (c & 1 ? DY / 2 : 0)) / DY);
    light(c, q, 1, Math.abs(c * 7 + q * 3) % 4);
  });
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hero);
  requestAnimationFrame(frame);

  /* ---------- the loop: the signal passes along the chain while it is on screen ---------- */
  const nodes = $$('.loop li'); let n = 0, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('.loop'));
  setInterval(() => { if (!seen || still()) return; nodes.forEach((li, i) => li.style.setProperty('--lit', i === n ? 1 : 0)); n = (n + 1) % nodes.length; }, 900);
})();
