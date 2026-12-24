// Zero State · home — the request trace: a self-running miniature of the Local intelligence walkthrough.
// Illustrative and synthetic; it makes no network request. Every line restates the owner-approved deck
// (index.html #deck slides 4, 6 and 8). It loops through three cases: fully local, a summary sent to a
// frontier model with names removed, and a safety check that stops the call. Runs only while on screen,
// with motion on and the tab visible; without JS the figure is a still diagram with its caption.
(() => {
  const root = document.querySelector('[data-trace]');
  if (!root) return;
  const svg = root.querySelector('svg');
  const packet = svg.querySelector('.tr__packet');
  const log = root.querySelector('[data-trace-log]');
  const caseOut = root.querySelector('[data-trace-case]');
  const still = () => document.documentElement.dataset.motion === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  // node centres along the rail (viewBox 0 0 600 120)
  const X = { records: 40, reader: 160, model: 280, guard: 400, cloud: 540 };
  const Y = 56;
  const CASES = [
    { name: 'Fully local', stop: 'model', lines: ['Question received on your network', '3 passages found in your records', 'Read on your own model', 'Draft cites file and page'] },
    { name: 'Summary to a frontier model', stop: 'cloud', lines: ['Question received on your network', 'Read on your own model', 'Leak guard: names and numbers removed', 'Summary only sent; draft waits for a person'] },
    { name: 'A safety check fails', stop: 'guard', block: true, lines: ['Question received on your network', 'Read on your own model', 'Leak guard cannot clean the call', 'Stopped. Nothing was sent'] }
  ];
  const order = ['records', 'reader', 'model', 'guard', 'cloud'];
  let ci = 0, raf = 0, t0 = 0, visible = false, timer = 0;

  const lit = (keys, block) => {
    svg.querySelectorAll('[data-tr]').forEach((n) => {
      n.classList.toggle('is-lit', keys.includes(n.dataset.tr));
      n.classList.toggle('is-stop', !!block && n.dataset.tr === 'guard');
    });
    root.classList.toggle('trace--cut', !!block);
  };
  const write = (lines) => {
    log.innerHTML = '';
    lines.forEach((l, i) => {
      const li = document.createElement('li');
      li.textContent = l;
      li.style.setProperty('--i', String(i));
      log.append(li);
    });
  };

  const run = () => {
    const c = CASES[ci];
    caseOut.textContent = c.name;
    write(c.lines);
    const end = order.indexOf(c.stop);
    const path = order.slice(0, end + 1);
    if (still()) { packet.setAttribute('cx', X[c.stop]); lit(path, c.block); return; }
    t0 = performance.now();
    const D = 2600;
    const tick = (now) => {
      raf = 0;
      // a frame's timestamp can precede t0; clamp so the packet never reads a position before the rail
      const k = Math.max(0, Math.min(1, (now - t0) / D));
      const seg = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(seg)), f = seg - i;
      const x = path.length > 1 ? X[path[i]] + (X[path[i + 1]] - X[path[i]]) * f : X[path[0]];
      packet.setAttribute('cx', x.toFixed(1));
      lit(path.slice(0, Math.min(path.length, Math.floor(seg) + 1)), c.block && k >= 1);
      if (k < 1 && visible) raf = requestAnimationFrame(tick);
      else if (k >= 1) lit(path, c.block);
    };
    raf = requestAnimationFrame(tick);
    clearTimeout(timer);
    timer = setTimeout(() => { if (visible && !still() && !document.hidden) { ci = (ci + 1) % CASES.length; run(); } }, 6200);
  };

  root.classList.add('trace--live');
  packet.setAttribute('cy', Y);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) run();
    if (!visible) { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); }
  }, { threshold: 0.4 }).observe(root);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) run(); });
  document.addEventListener('zs:motion', () => { if (visible) run(); });
})();
