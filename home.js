// Zero State · home — marks, drift, numbers, rail, method chapter, closing, map walk, tour (chrome: site.js).
(() => {
  // 3D marks (expressive): three.js (~690 KB) loads only after the visitor acts: fine pointers on their first
  // input (method and enclosure marks as they near), touch on the first tap of the mark. Tier 0: never.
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
  const later = [...document.querySelectorAll('.method__mark, .enclosure')];
  // the method and enclosure marks follow, once the visitor has acted and their sections are near
  const nearMarks = () => {
    if (!later.length || !('IntersectionObserver' in window)) return;
    const near = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { near.disconnect(); loadMarks(); } }, { rootMargin: '600px' });
    later.forEach((el) => near.observe(el));
  };
  if (stage && fine && motion.tier >= 2) {
    const intents = ['pointermove', 'scroll', 'keydown'];
    const wake = () => {
      intents.forEach((t) => removeEventListener(t, wake));
      loadHero(false);
      nearMarks();
    };
    intents.forEach((t) => addEventListener(t, wake, { passive: true }));
  } else if (stage && motion.tier > 0) {
    stage.classList.add('stage--wakeable');
    stage.addEventListener('pointerdown', () => { stage.classList.remove('stage--wakeable'); loadHero(true); }, { once: true });
    // touch: the marks turn 3D (and drag) once the visitor scrolls near them, or on a tap of either
    if (motion.tier >= 2) addEventListener('scroll', nearMarks, { once: true, passive: true });
    later.forEach((el) => el.addEventListener('pointerdown', loadMarks, { once: true }));
  }

  // Drift (expressive, ambient): the portfolio's glyphs ride the hero field's contours once it is live.
  const heroField = document.querySelector('.hero-grid.field');
  const startHeroDrift = () => {
    const ctl = window.zsFields && window.zsFields.get(heroField);
    const hero = heroField?.closest('.hero');
    if (!ctl || !hero || motion.tier < 2) return;
    const pick = ['hexwire', 'noema', 'jchain', 'pawl', 'autogive', 'patchhive', 'kubrick', 'blackdog', 'suas', 'psyfi'];
    const entries = pick.map((k) => {
      const node = document.querySelector(`.map .node[data-key="${k}"]`);
      const group = node?.closest('.map__group')?.className.match(/map__group--([a-z]+)/)?.[1];
      return node ? [k, group] : null;
    }).filter(Boolean);
    const phone = matchMedia('(max-width: 39.99rem)').matches;
    const count = phone ? 3 : motion.tier >= 3 ? 6 : 5;
    // glyphs may cross the wide mark's frame, never its wordmark; on phones they keep clear of the whole mark
    import('./assets/field/drift.js').then((m) => m.startDrift({
      hero, host: heroField, ctl, avoid: [...hero.querySelectorAll('.hero__kicker, .hero__title, .hero__lede, .doors, .hero__foot'), ...[...hero.querySelectorAll('.stage picture')].map((el) => ({ el, top: phone ? 0 : 0.78, bottom: 1 }))], entries, glyphs: 'assets/glyphs.svg', count
    })).catch(() => {});
  };
  if (heroField) {
    // strike the world: a tap or click on the hero (not a link or button) sends a ripple out from that point
    heroField.closest('.hero').addEventListener('pointerdown', (e) => { if (!e.target.closest('a, button')) window.zsFields?.get(heroField)?.strike(e.clientX, e.clientY); });
    if (window.zsFields && window.zsFields.get(heroField)) startHeroDrift();
    else heroField.addEventListener('zs:field-ready', startHeroDrift, { once: true });
  }

  // Hero numbers count up from the map's own entries (narrative, once). The HTML already holds the final
  // numbers, so without JS, paused or reduced, they simply read as written.
  const stats = document.querySelector('[data-stats]');
  if (stats) {
    const count = {
      products: document.querySelectorAll('.map__group--products .node').length,
      live: document.querySelectorAll('.map .node .live-tag').length,
      skills: document.querySelectorAll('.map__group--skills .node').length,
      clients: document.querySelectorAll('.map__group--clients .node').length
    };
    const cells = [...stats.querySelectorAll('[data-count]')];
    cells.forEach((dd) => { const n = count[dd.dataset.count]; if (n) dd.textContent = String(n); });
    if (!(window.zsMotion && window.zsMotion.still) && 'IntersectionObserver' in window) {
      const run = () => {
        const t0 = performance.now(), D = 900;
        cells.forEach((dd) => { dd.dataset.final = dd.textContent; dd.textContent = '0'; });
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
          cells.forEach((dd) => { dd.textContent = String(Math.round(Number(dd.dataset.final) * e)); });
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); run(); } });
      seen.observe(stats);
    }
  }

  // Status rail (ambient): every entry's real posture, read from the map's nodes. Decorative for assistive
  // tech (the map and catalogue carry the same facts); pauses on hover, with the pause control and reduced motion.
  const rail = document.querySelector('[data-rail]');
  const mapNodes = [...document.querySelectorAll('.map .node')];
  if (rail && mapNodes.length) {
    const track = document.createElement('div');
    track.className = 'rail__track';
    const items = mapNodes.map((node) => {
      const group = node.closest('.map__group')?.className.match(/map__group--([a-z]+)/)?.[1] || 'products';
      const name = node.querySelector('.node__name')?.textContent.trim() || '';
      const statusEl = node.querySelector('.node__status');
      const live = !!statusEl?.querySelector('.live-tag');
      const text = (statusEl?.textContent || '').replace(/^\s*LIVE\s*/, '').trim().split(' · ').slice(0, 2).join(' · ');
      const item = document.createElement('span');
      item.className = 'rail__item';
      item.style.setProperty('--g', `var(--color-group-${group})`);
      item.innerHTML = `<b></b>${live ? '<i>LIVE</i>' : ''}<em></em>`;
      item.querySelector('b').textContent = name;
      item.querySelector('em').textContent = text;
      return item;
    });
    track.append(...items, ...items.map((it) => it.cloneNode(true)));
    rail.append(track);
  }

  // Closing bookend (narrative): as the section arrives, the world drains to zero and only the reference
  // circles round "Begin again." remain. Follows the visitor's scrolling; paused motion holds it.
  const closingField = document.querySelector('.closing__field');
  const closing = closingField?.closest('.closing');
  if (closing && closingField) {
    let ctick = 0;
    const drive = () => {
      ctick = 0;
      if (window.zsMotion && window.zsMotion.still) return;
      const r = closing.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, innerHeight * 0.9)));
      const e = p * p * (3 - 2 * p);
      closingField.dispatchEvent(new CustomEvent('zs:field', { detail: { amp: 1.4 * (1 - e), t: 4 * e } }));
    };
    addEventListener('scroll', () => { if (!ctick) ctick = requestAnimationFrame(drive); }, { passive: true });
    closingField.addEventListener('zs:field-ready', drive);
  }

  // The method as a chapter: three beats over a pinned stage (design.md § Motion system). Smaller screens get
  // the flow: no pin; the field wakes behind the mark and the lines light in turn as they cross the screen.
  // Pausing keeps the layout (no jump) and stills the field; the beats still follow the visitor's scrolling.
  const chapter = document.querySelector('[data-chapter]');
  if (chapter) {
    const fits = matchMedia('(min-width: 60rem) and (min-height: 44rem)');
    const field = chapter.querySelector('[data-field]');
    const copy = chapter.querySelector('.method__copy');
    const list = chapter.querySelector('.method__lines');
    const counter = document.createElement('p');
    counter.className = 'method__beat';
    counter.setAttribute('aria-hidden', 'true');
    copy?.prepend(counter);
    const AMP = [0.5, 2.4, 0.2]; // calm · turbulent · settled (and the reference widens: zoom)
    let tick = 0, mode = '';
    const update = () => {
      tick = 0;
      const r = chapter.getBoundingClientRect();
      const pinned = mode === 'chapter';
      const p = Math.min(1, Math.max(0, pinned ? -r.top / Math.max(1, r.height - innerHeight) : (innerHeight - r.top) / Math.max(1, r.height + innerHeight * 0.4)));
      // the flow: the beats follow the lines block across the screen (from 75 % to 35 % of the viewport)
      const lb = list?.getBoundingClientRect();
      const q = lb ? (innerHeight * 0.75 - (lb.top + lb.height / 2)) / (innerHeight * 0.4) : 0;
      const beat = pinned ? (p < 1 / 3 ? 1 : p < 2 / 3 ? 2 : 3) : 1 + Math.min(2, Math.max(0, Math.floor(q * 3)));
      if (chapter.dataset.beat !== String(beat)) { chapter.dataset.beat = String(beat); counter.textContent = `0${beat} / 03`; }
      const x = p * 3, i = Math.min(2, Math.floor(x)), f = x - i, next = AMP[Math.min(2, i + 1)];
      const amp = f < 0.7 ? AMP[i] : AMP[i] + (next - AMP[i]) * ((f - 0.7) / 0.3);
      field?.dispatchEvent(new CustomEvent('zs:field', { detail: { amp, t: p * 6, zoom: 1 + 0.9 * Math.max(0, x - 2) ** 2 } }));
    };
    const onScroll = () => { if (!tick) tick = requestAnimationFrame(update); };
    const apply = () => {
      if (motion.still && mode) return;
      const want = motion.still ? '' : fits.matches ? 'chapter' : 'flow';
      if (want === mode) return;
      mode = want;
      chapter.classList.toggle('is-chapter', mode === 'chapter');
      chapter.classList.toggle('is-flow', mode === 'flow');
      if (mode) { addEventListener('scroll', onScroll, { passive: true }); update(); }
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
  const mapField = map?.querySelector('.map__field');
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
      ${source ? '<figure class="readout__evidence"><img alt="" width="1200" height="750" loading="lazy" decoding="async"></figure>' : ''}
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
    // the map's field bends round the entry on show, held until the next one (its world follows the walk)
    const g = node.querySelector('.node__glyph')?.getBoundingClientRect();
    if (g?.width) window.zsFields?.get(mapField)?.pushAt(g.left + g.width / 2, g.top + g.height / 2, 4600);
  };
  const nodes = [...map.querySelectorAll('.node')];
  nodes.forEach((node) => {
    node.addEventListener('pointerenter', () => show(node));
    node.addEventListener('focusin', () => show(node));
  });
  // The readout is never an empty box: it opens on the first product, without announcing it, then walks
  // the portfolio on its own (every 4.2 s, only while the map is on screen and motion is on) until the
  // visitor points at, focuses or touches the map; from then on it follows them only.
  const first = map.querySelector('.map__group--products .node');
  let touched = false, onScreen = false, timer = 0;
  const quiet = (fn) => { readout.removeAttribute('aria-live'); fn(); setTimeout(() => readout.setAttribute('aria-live', 'polite'), 0); };
  if (first) quiet(() => show(first));
  const cycle = () => {
    clearTimeout(timer);
    readout.classList.remove('is-walking');
    if (touched || !onScreen || (window.zsMotion && window.zsMotion.still) || document.hidden) return;
    void readout.offsetWidth; // restarts the walk's clock (home.css)
    readout.classList.add('is-walking');
    timer = setTimeout(() => {
      const i = nodes.indexOf(active);
      quiet(() => show(nodes[(i + 1) % nodes.length]));
      cycle();
    }, 4200);
  };
  // only the visitor's own act stops the walk: pointing at a node, focusing, or touching the map —
  // not the page scrolling underneath a resting cursor
  const stop = () => { touched = true; cycle(); };
  map.addEventListener('pointerdown', stop);
  map.addEventListener('focusin', stop);
  let scrolledAt = 0;
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });
  nodes.forEach((n) => n.addEventListener('pointerenter', () => { if (performance.now() - scrolledAt > 800) stop(); }));
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; cycle(); }, { threshold: 0.35 }).observe(map);
  document.addEventListener('visibilitychange', cycle);
  document.addEventListener('zs:motion', cycle);
})();
