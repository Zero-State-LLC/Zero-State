/* Product stage: the small shared behaviours every product page uses. No network, no storage.
   Motion follows the site's pause control (html[data-motion]) and prefers-reduced-motion. */
window.Stage = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => document.documentElement.dataset.motion === 'still' || reduced.matches;
  const seen = (el, fn, opts) => new IntersectionObserver((es) => fn(es[es.length - 1].isIntersecting), opts).observe(el);

  /* run fn when the visitor pauses or resumes motion */
  const onMotion = (fn) => {
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    reduced.addEventListener('change', fn);
  };

  /* a frame loop that only runs while el is on screen and motion is allowed */
  const loop = (el, fn) => {
    let on = false, last = 0, id = 0;
    const may = () => on && !document.hidden && !still();
    const frame = (now) => {
      id = may() ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (id && dt > 0) fn(dt, now);
    };
    const wake = () => { if (!id && may()) { last = performance.now(); id = requestAnimationFrame(frame); } };
    seen(el, (v) => { on = v; wake(); });
    document.addEventListener('visibilitychange', wake); onMotion(wake);
  };

  /* size a canvas to its box; draw is called after every resize */
  const fit = (cv, draw, max = 2) => {
    const s = { c: cv.getContext('2d'), w: 0, h: 0 };
    new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, max); s.w = cv.clientWidth; s.h = cv.clientHeight;
      if (!s.w || !s.h) return;
      cv.width = Math.round(s.w * d); cv.height = Math.round(s.h * d); s.c.setTransform(d, 0, 0, d, 0, 0); draw(s);
    }).observe(cv);
    return s;
  };

  /* a row of view buttons, each with data-view */
  const tabs = (root, fn) => {
    const all = $$('button', root), set = (k) => all.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === k)));
    all.forEach((b) => b.addEventListener('click', () => { set(b.dataset.view); fn(b.dataset.view); }));
    return set;
  };

  const PLAY = 'M7 4v16l13-8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z';
  /* the .try control: step through items, and optionally play them in order.
     Playing stops when motion is paused, and waits while the stage is off screen. */
  const tour = (root, { items, show, seconds = 4, noun = 'step', start = 0 }) => {
    const bar = $('.try__bar', root), name = $('.try__name', root), note = $('.try__note', root), play = $('[data-play]', root), icon = play && $('path', play);
    let at = start, playing = false, spent = 0, last = 0, shown = true, id = 0;
    if (bar) {
      bar.append(...items.map((it, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', it.name);
        b.append(document.createElement('span')); b.addEventListener('click', () => { stop(); go(i); }); return b;
      }));
    }
    const fills = bar ? $$('span', bar) : [];
    const paint = (k) => fills.forEach((f, i) => f.style.setProperty('--fill', i === at ? (playing ? k * 100 : 100) + '%' : i < at && playing ? '100%' : '0%'));
    const go = (i) => {
      at = (i + items.length) % items.length; const it = items[at];
      $('b', name).textContent = `${at + 1}/${items.length}`; $('span', name).textContent = it.name; note.textContent = it.note;
      spent = 0; paint(0); show(at, it);
    };
    const label = () => { if (!play) return; play.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} every ${noun}`); icon.setAttribute('d', playing ? PAUSE : PLAY); };
    const stop = () => { playing = false; label(); paint(1); };
    const tick = (now) => {
      id = 0; if (!playing || !shown) return;
      spent += Math.max(0, Math.min(100, now - last)); last = now;
      const k = spent / (seconds * 1000);
      if (k >= 1) { if (at === items.length - 1) { stop(); return; } go(at + 1); } else paint(k);
      wake();
    };
    const wake = () => { if (!id && playing && shown) id = requestAnimationFrame(tick); };
    if (play) play.addEventListener('click', () => { if (playing) { stop(); return; } playing = true; label(); go(at === items.length - 1 ? 0 : at); last = performance.now(); wake(); });
    seen(root.closest('.stage') || root, (v) => { shown = v; last = performance.now(); wake(); });
    onMotion(() => { if (playing && still()) stop(); });
    $('[data-prev]', root).addEventListener('click', () => { stop(); go(at - 1); });
    $('[data-next]', root).addEventListener('click', () => { stop(); go(at + 1); });
    label(); go(start);
    return { go: (i) => { stop(); go(i); }, stop, get at() { return at; } };
  };

  /* copy buttons beside commands */
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch {
      const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('code'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected';
    }
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  }));

  return { $, $$, still, seen, loop, fit, tabs, tour, onMotion };
})();
