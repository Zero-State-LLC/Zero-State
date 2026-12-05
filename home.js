// Zero State · home — orbital map readout and the principles static (shared chrome lives in site.js).
(() => {
  // 3D marks (expressive tier): three.js is ~690 KB, so it never runs before the visitor acts. On a capable
  // fine-pointer device the hero mark loads on the first pointer move, scroll or key press, and the method
  // and enclosure marks load as their sections approach. On touch or lighter devices the flat marks stay
  // and the hero mark turns 3D the first time someone reaches for it. Save-Data and tier 0 never load it.
  const stage = document.querySelector('.stage');
  const motion = window.zsMotion || { tier: 2 };
  const can3d = motion.tier > 0 && ('WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window);
  let heroLoaded = false, marksLoaded = false;
  const loadHero = (quiet) => {
    if (heroLoaded || !can3d) return;
    heroLoaded = true;
    window.zs3d = { quiet: !!quiet };
    import('./aperture-3d.js').catch(() => {});
  };
  const loadMarks = () => {
    if (marksLoaded || !can3d) return;
    marksLoaded = true;
    import('./marks-3d.js').catch(() => {});
  };
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (stage && fine && motion.tier >= 2) {
    const intents = ['pointermove', 'scroll', 'keydown'];
    const later = [...document.querySelectorAll('.method__mark, .enclosure')];
    const wake = () => {
      intents.forEach((t) => removeEventListener(t, wake));
      loadHero(false);
      // the method and enclosure marks follow, once the visitor has acted and their sections are near
      if (later.length && 'IntersectionObserver' in window) {
        const near = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { near.disconnect(); loadMarks(); } }, { rootMargin: '600px' });
        later.forEach((el) => near.observe(el));
      }
    };
    intents.forEach((t) => addEventListener(t, wake, { passive: true }));
  } else if (stage && motion.tier > 0) {
    stage.classList.add('stage--wakeable');
    stage.addEventListener('pointerdown', () => { stage.classList.remove('stage--wakeable'); loadHero(true); }, { once: true });
  }

  // Centre the static's clear zone on the mark, at every size.
  const principles = document.querySelector('[data-principles]');
  const staticLayer = principles?.querySelector('.principles__static');
  const mark = principles?.querySelector('.principles__mark');
  if (principles && staticLayer && mark) {
    const place = () => {
      const s = principles.getBoundingClientRect();
      const m = mark.getBoundingClientRect();
      staticLayer.style.setProperty('--clear-x', `${((m.left + m.width / 2 - s.left) / s.width) * 100}%`);
      staticLayer.style.setProperty('--clear-y', `${((m.top + m.height / 2 - s.top) / s.height) * 100}%`);
    };
    // measure only once the band nears the viewport, so first paint never lays out the whole page
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      place();
      new ResizeObserver(place).observe(principles);
    }, { rootMargin: '400px' });
    near.observe(principles);
  }

  // The method as a chapter: three beats over a pinned stage (design.md § Motion system, narrative).
  // Wide and tall enough, with motion on at load or resumed later. Pausing keeps the layout (no jump) and
  // stills the field; the beats still follow the visitor's own scrolling.
  const chapter = document.querySelector('[data-chapter]');
  if (chapter) {
    const fits = matchMedia('(min-width: 60rem) and (min-height: 44rem)');
    const field = chapter.querySelector('[data-field]');
    const copy = chapter.querySelector('.method__copy');
    const counter = document.createElement('p');
    counter.className = 'method__beat';
    counter.setAttribute('aria-hidden', 'true');
    copy?.prepend(counter);
    const AMP = [0.55, 1.9, 0.3]; // calm · turbulent · settled
    let tick = 0, on = false;
    const update = () => {
      tick = 0;
      const r = chapter.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      const beat = p < 1 / 3 ? 1 : p < 2 / 3 ? 2 : 3;
      if (chapter.dataset.beat !== String(beat)) { chapter.dataset.beat = String(beat); counter.textContent = `0${beat} / 03`; }
      const x = p * 3, i = Math.min(2, Math.floor(x)), f = x - i, next = AMP[Math.min(2, i + 1)];
      const amp = f < 0.7 ? AMP[i] : AMP[i] + (next - AMP[i]) * ((f - 0.7) / 0.3);
      field?.dispatchEvent(new CustomEvent('zs:field', { detail: { amp, t: p * 6 } }));
    };
    const onScroll = () => { if (!tick) tick = requestAnimationFrame(update); };
    const apply = () => {
      const want = fits.matches && !motion.still;
      if (want === on || (!want && motion.still && on)) return;
      on = want;
      chapter.classList.toggle('is-chapter', on);
      if (on) { addEventListener('scroll', onScroll, { passive: true }); update(); }
      else { removeEventListener('scroll', onScroll); delete chapter.dataset.beat; }
    };
    apply();
    fits.addEventListener('change', apply);
    document.addEventListener('zs:motion', (e) => { if (!e.detail.still) apply(); });
  }

  // Two-minute tour — a full-screen slide player; the Local intelligence button and #tour links open it.
  const deck = document.querySelector('[data-deck]');
  const track = deck?.querySelector('[data-deck-track]');
  if (deck && track && typeof deck.showModal === 'function') {
    const slides = [...track.children];
    const prev = deck.querySelector('[data-deck-prev]');
    const next = deck.querySelector('[data-deck-next]');
    const count = deck.querySelector('[data-deck-count]');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let at = 0;
    const mark = (i) => {
      at = i;
      slides.forEach((s, n) => s.classList.toggle('is-active', n === i));
      count.textContent = String(i + 1).padStart(2, '0');
      deck.style.setProperty('--deck-at', i + 1);
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };
    const go = (i) => {
      const n = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: n * track.clientWidth, behavior: still.matches ? 'instant' : 'smooth' });
      mark(n);
    };
    const open = () => {
      if (deck.open) return;
      deck.showModal();
      track.scrollTo({ left: 0, behavior: 'instant' });
      mark(0);
      next.focus();
    };
    let settle;
    track.addEventListener('scroll', () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== at) mark(i);
      }, 80);
    }, { passive: true });
    prev.addEventListener('click', () => go(at - 1));
    next.addEventListener('click', () => go(at + 1));
    deck.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(at + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(at - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); }
    });
    document.querySelectorAll('[data-deck-open]').forEach((b) => b.addEventListener('click', open));
    deck.querySelector('[data-deck-close]')?.addEventListener('click', () => deck.close());
    deck.addEventListener('close', () => {
      if (location.hash === '#tour') history.replaceState(null, '', location.pathname + location.search);
    });
    window.addEventListener('resize', () => { if (deck.open) track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' }); });
    if (location.hash === '#tour') open();
    window.addEventListener('hashchange', () => { if (location.hash === '#tour') open(); });
  }

  // Orbital map readout — hover or focus a symbol, read its posture.
  const map = document.querySelector('[data-map]');
  const readout = map?.querySelector('[data-readout]');
  if (!map || !readout) return;
  const groupName = (node) => node.closest('.map__group')?.querySelector('.map__legend h3')?.textContent.trim() || '';
  let active = null;
  const show = (node) => {
    if (node === active) return;
    active?.classList.remove('is-active');
    active = node;
    node.classList.add('is-active');
    const link = node.querySelector('.node__link');
    const name = node.querySelector('.node__name')?.textContent || '';
    const type = node.querySelector('.node__type')?.textContent || '';
    const status = node.querySelector('.node__status')?.textContent || '';
    const source = node.querySelector('.node__evidence source')?.getAttribute('srcset') || node.querySelector('.node__evidence img, img.node__evidence')?.getAttribute('src');
    const card = document.createElement('div');
    card.className = 'readout__card';
    const group = node.closest('.map__group')?.className.match(/map__group--([a-z]+)/)?.[1];
    if (group) card.style.setProperty('--g', `var(--color-group-${group})`);
    card.innerHTML = `
      <p class="readout__group"></p>
      <h3 class="readout__name"></h3>
      <p class="readout__type"></p>
      <p class="readout__status"></p>
      ${source ? '<figure class="readout__evidence"><img alt="" width="1200" height="750" decoding="async"></figure>' : ''}
      <a class="text-link"></a>`;
    card.querySelector('.readout__group').textContent = groupName(node);
    card.querySelector('.readout__name').textContent = name;
    card.querySelector('.readout__type').textContent = type;
    card.querySelector('.readout__status').textContent = status;
    if (source) { const img = card.querySelector('img'); img.src = source; img.alt = `${name} — evidence from the project’s own source`; }
    const open = card.querySelector('a');
    open.href = link.getAttribute('href');
    open.textContent = `Open ${name} →`;
    readout.replaceChildren(card);
  };
  map.querySelectorAll('.node').forEach((node) => {
    node.addEventListener('pointerenter', () => show(node));
    node.addEventListener('focusin', () => show(node));
  });
  // The readout is never an empty box: it opens on the first product, without announcing it.
  const first = map.querySelector('.map__group--products .node');
  if (first) {
    readout.removeAttribute('aria-live');
    show(first);
    setTimeout(() => readout.setAttribute('aria-live', 'polite'), 0);
  }
})();
