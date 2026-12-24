// Zero State · portfolio — the field index, built from the plain catalogue below it (one source of truth).
// Each entry appears as its own field (static SVG from scripts/field/build.mjs) with its glyph on the
// origin. Hover or focus brings that one tile's field alive (one WebGL context at a time, fine pointers
// only, never while motion is paused). Without JS the plain catalogue is the whole page.
(() => {
  const host = document.querySelector('[data-field-index]');
  const groupsOut = host?.querySelector('[data-field-index-groups]');
  if (!host || !groupsOut) return;
  const GROUPS = [['products', 'Products'], ['clients', 'Clients'], ['community', 'Community'], ['skills', 'Agent skills']];
  // origin placements cycle so equal tiles still compose differently
  const SPOTS = [[68, 40], [32, 42], [52, 34], [74, 48], [26, 36], [60, 46]];
  let n = 0;
  for (const [id, label] of GROUPS) {
    const section = document.getElementById(id)?.closest('.cat__group') || document.getElementById(id);
    const entries = section ? [...section.querySelectorAll('a.entry')] : [];
    if (!entries.length) continue;
    const group = document.createElement('div');
    group.className = `idx__group idx__group--${id}`;
    group.innerHTML = `<h3 class="idx__label">${label} <span>${entries.length}</span></h3><ul class="idx__tiles" role="list"></ul>`;
    const list = group.querySelector('ul');
    for (const a of entries) {
      const key = (a.querySelector('use')?.getAttribute('href') || '').split('#g-')[1];
      if (!key) continue;
      const [fx, fy] = SPOTS[n++ % SPOTS.length];
      const li = document.createElement('li');
      const tile = document.createElement('a');
      tile.className = 'idx__tile';
      tile.href = a.getAttribute('href');
      tile.style.setProperty('--ox', `${fx}%`);
      tile.style.setProperty('--oy', `${fy}%`);
      const field = document.createElement('div');
      field.className = 'field field--sig idx__field';
      field.dataset.field = key;
      field.setAttribute('aria-hidden', 'true');
      field.style.setProperty('--fx', `${fx}cqw`);
      field.style.setProperty('--fy', `${fy}cqh`);
      const img = document.createElement('img');
      img.className = 'field__static';
      img.src = `assets/field/sig-${key}.svg`;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 800; img.height = 500;
      field.append(img);
      const glyph = document.createElement('span');
      glyph.className = 'idx__glyph';
      glyph.append(a.querySelector('.entry__glyph svg').cloneNode(true));
      const text = document.createElement('span');
      text.className = 'idx__text';
      const name = document.createElement('span'); name.className = 'idx__name'; name.textContent = a.querySelector('.entry__name')?.textContent || '';
      const type = document.createElement('span'); type.className = 'idx__type'; type.textContent = a.querySelector('.entry__type')?.textContent || '';
      const status = document.createElement('span'); status.className = 'idx__status';
      // Tiles carry the full posture line, as the catalogue does: nothing is shortened or reworded.
      const statusSrc = a.querySelector('.entry__status');
      if (statusSrc) {
        const tag = statusSrc.querySelector('.live-tag');
        const text = statusSrc.textContent.replace(/^\s*LIVE\s*/, '').trim();
        if (tag) status.append(tag.cloneNode(true), ' ');
        status.append(text);
      }
      const head = document.createElement('span'); head.className = 'idx__headline'; head.append(name, type);
      text.append(head, status);
      // the entry's own evidence art under its field (decorative here; the catalogue carries its alt text)
      const src = a.querySelector('.entry__evidence picture, .entry__evidence img');
      if (src) {
        const art = document.createElement('span');
        art.className = 'idx__art';
        art.setAttribute('aria-hidden', 'true');
        const copy = src.cloneNode(true);
        copy.querySelectorAll('img').forEach((im) => { im.alt = ''; im.loading = 'lazy'; });
        if (copy.tagName === 'IMG') { copy.alt = ''; copy.loading = 'lazy'; }
        art.append(copy);
        // wide key art (16:9 wordmarks) sits whole in the band between title and status, never cropped
        const im = copy.tagName === 'IMG' ? copy : copy.querySelector('img');
        if (im && +im.getAttribute('width') / +im.getAttribute('height') > 1.5) art.classList.add('idx__art--wide');
        tile.append(art);
      }
      tile.append(field, glyph, text);
      li.append(tile);
      list.append(li);
    }
    groupsOut.append(group);
  }
  host.hidden = false;

  // One page, two views: the field index, or the plain catalogue (the no-JS page). A link to a
  // catalogue section, or the catalogue's own jump links, open the catalogue.
  const catalogue = [...document.querySelectorAll('.cat__group')];
  const views = [...host.querySelectorAll('[data-view]')];
  const setView = (v) => {
    groupsOut.hidden = v !== 'index';
    catalogue.forEach((g) => { g.hidden = v !== 'catalogue'; });
    views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  };
  views.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && catalogue.some((g) => g.id === id || g.querySelector(`[id="${CSS.escape(id)}"]`))) setView('catalogue');
  };
  setView('index');
  fromHash();
  document.documentElement.dataset.portfolio = 'ready';
  window.addEventListener('hashchange', fromHash);
  document.querySelectorAll('.cat__jump a').forEach((a) => a.addEventListener('click', () => setView('catalogue')));

  // One live field at a time: on the tile under the pointer or in focus, or, while nobody does either, on
  // each visible tile in turn (the spotlight).
  const motion = window.zsMotion || { tier: 2, still: false };
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (motion.tier < 2 || !('WebGL2RenderingContext' in window)) return;
  let mod = null, current = null, ctl = null;
  const pending = new Map(); // host -> teardown still waiting out the cross-fade
  const finish = (field) => { const p = pending.get(field); if (p) { clearTimeout(p.timer); pending.delete(field); p.c?.destroy(); } };
  const base = document.querySelector('script[src$="work-index.js"]')?.src || location.href;
  const wake = (tile) => {
    if (motion.still || current === tile) return;
    sleep();
    current = tile;
    const field = tile.querySelector('.idx__field');
    // back on a tile within the cross-fade: end the old renderer now, so its late destroy() cannot hide the new one
    finish(field);
    mod = mod || Promise.all([import(new URL('assets/field/field-gl.js', base).href), import(new URL('assets/field/field-signatures.js', base).href)]).then(([m]) => m);
    mod.then((m) => {
      if (current !== tile) return;
      ctl = m.mountField(field, { tier: motion.tier, origin: tile.querySelector('.idx__glyph'), unit: (or, hr) => hr.width * 0.12 });
    }).catch(() => {});
  };
  const sleep = () => {
    if (!current) return;
    const field = current.querySelector('.idx__field');
    field.classList.remove('field--live');
    const c = ctl; ctl = null; current = null;
    finish(field);
    pending.set(field, { c, timer: setTimeout(() => finish(field), 400) });
  };
  // The spotlight: every 4.2 s the next tile that is at least 60 % on screen takes the live field, with a
  // clock along its top edge (pages.css). Pointing at or focusing a tile ends it for good: from then on the
  // field follows the visitor only. Paused motion, a hidden tab or the plain catalogue stop it.
  const tiles = [...groupsOut.querySelectorAll('.idx__tile')];
  const seen = new Set();
  let auto = true, timer = 0;
  const spot = (t) => tiles.forEach((x) => x.classList.toggle('is-spot', x === t));
  const step = () => {
    clearTimeout(timer);
    const list = tiles.filter((t) => seen.has(t));
    if (!auto || motion.still || document.hidden || !list.length) { if (auto) { spot(null); sleep(); } return; }
    const next = list.find((t) => tiles.indexOf(t) > tiles.indexOf(current)) || list[0];
    wake(next);
    spot(null); void next.offsetWidth; spot(next); // restarts the clock
    timer = setTimeout(step, 4200);
  };
  const vis = new IntersectionObserver((es) => {
    es.forEach((e) => (e.intersectionRatio >= 0.6 ? seen.add(e.target) : seen.delete(e.target)));
    if (auto && (!current || !seen.has(current))) step();
  }, { threshold: 0.6 });
  tiles.forEach((t) => vis.observe(t));
  const take = () => { if (auto) { auto = false; clearTimeout(timer); spot(null); } };
  if (fine) {
    groupsOut.addEventListener('pointerover', (e) => { const t = e.target.closest('.idx__tile'); if (t) { take(); wake(t); } });
    groupsOut.addEventListener('pointerleave', () => { if (!auto) sleep(); });
  }
  groupsOut.addEventListener('focusin', (e) => { const t = e.target.closest('.idx__tile'); if (t) { take(); wake(t); } });
  groupsOut.addEventListener('focusout', (e) => { if (!auto && !groupsOut.contains(e.relatedTarget)) sleep(); });
  document.addEventListener('zs:motion', (e) => { if (e.detail.still) sleep(); step(); });
  document.addEventListener('visibilitychange', step);
})();
