// Zero State · shared chrome — nav morph, menu sheet, reveal-once, symbol hand-off between pages.
(() => {
  // JS is running: the home also sets this in its head; inner pages rely on it here (the pause control
  // is hidden without JS, since only JS can pause anything)
  document.documentElement.classList.add('js');
  // Ask Zero State: the chat widget lives in its own file and shows itself only when its Worker answers.
  const self = document.currentScript;
  if (self) {
    const ask = document.createElement('script');
    ask.src = new URL('assets/ask/ask.js', self.src).href;
    ask.defer = true;
    document.body.appendChild(ask);
  }

  // Cloudflare Web Analytics (privacy.html §2.3), production host only: paste the site token from the Cloudflare
  // dashboard; while it is empty nothing loads (Cloudflare may still inject its beacon at the edge).
  const CF_WEB_ANALYTICS_TOKEN = '';
  if (CF_WEB_ANALYTICS_TOKEN && location.hostname === 'zer0state.com') {
    const beacon = document.createElement('script');
    beacon.defer = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN }));
    document.body.appendChild(beacon);
  }

  // Google Analytics 4 (privacy.html §2.3), production host only; the gtag URL stays out of HTML. Calls queue
  // at once; the 180 KB tag loads after the page has loaded and the browser is idle, never against the first view.
  const GA_MEASUREMENT_ID = 'G-VLZZK7RHW2';
  if (location.hostname === 'zer0state.com') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID);
    addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
      document.head.append(s);
    }, { timeout: 4000 }), { once: true });
  }

  // Motion — one preference for every ambient and expressive motion on the site (design.md § Motion system).
  // Default follows the OS (prefers-reduced-motion); the visitor's own choice, once made, wins and is
  // remembered on this device. `still` stops ambient motion; functional feedback (focus, state) stays.
  const html = document.documentElement;
  const osStill = matchMedia('(prefers-reduced-motion: reduce)');
  const readPref = () => { try { return localStorage.getItem('zs-motion'); } catch { return null; } };
  const motion = {
    still: readPref() ? readPref() === 'still' : osStill.matches,
    // Quality tier: 0 static only · 1 light · 2 standard · 3 full. Save-Data and weak devices step down.
    tier: (() => {
      const c = navigator.connection;
      if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return 0;
      const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
      const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (cores >= 8 && mem >= 8 && fine) return 3;
      if (cores >= 4 && mem >= 4) return 2;
      return 1;
    })(),
    listeners: new Set(),
    set(still, remember) {
      motion.still = still;
      html.dataset.motion = still ? 'still' : 'on';
      if (remember) { try { localStorage.setItem('zs-motion', still ? 'still' : 'on'); } catch { /* private mode: session only */ } }
      document.querySelectorAll('[data-motion-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(still)));
      motion.listeners.forEach((fn) => fn(still));
      document.dispatchEvent(new CustomEvent('zs:motion', { detail: { still } }));
    }
  };
  window.zsMotion = motion;
  html.dataset.motion = motion.still ? 'still' : 'on';
  html.dataset.tier = String(motion.tier);
  osStill.addEventListener('change', (e) => { if (!readPref()) motion.set(e.matches, false); });

  // Every page gets a pause control in the footer; pages with a field also carry one beside it.
  const footMeta = document.querySelector('.foot__meta');
  if (footMeta && !footMeta.querySelector('[data-motion-toggle]')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'motion-toggle';
    b.dataset.motionToggle = '';
    b.innerHTML = '<span class="motion-toggle__icon" aria-hidden="true"></span><span>Pause motion</span>';
    footMeta.append(b);
  }
  document.querySelectorAll('[data-motion-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(motion.still));
    b.addEventListener('click', () => motion.set(!motion.still, true));
  });

  // The reference field: place the static frame on its origin now; draw it live later, if allowed.
  const fields = [...document.querySelectorAll('[data-field]')];
  const originOf = (host) => (host.dataset.fieldOrigin && document.querySelector(host.dataset.fieldOrigin)) || host;
  const atOf = (host) => (host.dataset.fieldAt || '0.5 0.5').split(/\s+/).map(Number);
  const unitOf = (host) => {
    const k = parseFloat(host.dataset.fieldUnit || '0.5');
    const min = parseFloat(host.dataset.fieldUnitMin || '40');
    return (or) => Math.max(min, or.width * k);
  };
  const place = (host) => {
    const hr = host.getBoundingClientRect(), or = originOf(host).getBoundingClientRect();
    if (!hr.width || !or.width) return;
    const [ax, ay] = atOf(host);
    host.style.setProperty('--fx', `${or.left + or.width * ax - hr.left}px`);
    host.style.setProperty('--fy', `${or.top + or.height * ay - hr.top}px`);
    host.style.setProperty('--fu', `${unitOf(host)(or)}px`);
  };
  if (fields.length && 'ResizeObserver' in window && 'IntersectionObserver' in window) {
    // measure a field only once it nears the viewport (below-the-fold sections skip layout until then)
    const ro = new ResizeObserver((entries) => entries.forEach((e) => { const h = e.target.closest('[data-field]') || fields.find((f) => originOf(f) === e.target); if (h) place(h); }));
    const near = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      near.unobserve(e.target);
      place(e.target); ro.observe(e.target); ro.observe(originOf(e.target));
    }), { rootMargin: '400px' });
    fields.forEach((host) => near.observe(host));
  }
  const live = [];
  const idle = (fn) => {
    const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  };
  let fieldModule = null;
  const startFields = () => {
    if (!fields.length || motion.tier === 0 || !('WebGL2RenderingContext' in window) || !self) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        // pages with a per-entry field (dossiers, the field index) also load the signatures; the home never does
        fieldModule = fieldModule || Promise.all([import(new URL('assets/field/field-gl.js', self.src).href),
          fields.some((f) => !/^(studio|reference)$/.test(f.dataset.field)) && import(new URL('assets/field/field-signatures.js', self.src).href)]).then(([m]) => m);
        fieldModule.then((m) => {
          const c = m.mountField(entry.target, { tier: motion.tier, still: motion.still, origin: originOf(entry.target), at: atOf(entry.target), unit: unitOf(entry.target) });
          if (c) { live.push(c); (window.zsFields = window.zsFields || new Map()).set(entry.target, c); entry.target.dispatchEvent(new CustomEvent('zs:field-ready')); }
        }).catch(() => { /* static frame stays */ });
      });
    }, { rootMargin: '200px' });
    fields.filter((f) => f.dataset.fieldLive !== 'off').forEach((f) => io.observe(f));
  };
  let fieldsStarted = false;
  const maybeStart = () => { if (!fieldsStarted && !motion.still) { fieldsStarted = true; idle(startFields); } };
  maybeStart();
  motion.listeners.add((still) => { live.forEach((c) => c.setStill(still)); if (!still) maybeStart(); });

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // N10 floating-on-scroll morph: one DOM, one class, boolean-flip guard.
  const nav = document.querySelector('[data-nav]');
  if (nav) {
    const THRESHOLD = 80;
    let floating = false;
    let ticking = false;
    const update = () => {
      const next = window.scrollY > THRESHOLD;
      if (next !== floating) {
        floating = next;
        nav.classList.toggle('is-floating', floating);
      }
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });
    update();

    const menu = nav.querySelector('[data-menu]');
    const close = () => { nav.classList.remove('is-open'); menu?.setAttribute('aria-expanded', 'false'); };
    menu?.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  // Reveal once.
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.45 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-revealed'));
  }

  // Cross-document view transitions: the symbol you leave through becomes the next page's hero symbol.
  window.addEventListener('pageswap', (event) => {
    const url = event.activation?.entry?.url;
    if (!event.viewTransition || !url) return;
    const target = url.split('#')[0];
    const link = [...document.querySelectorAll('a[href]')].find((a) => a.href.split('#')[0] === target && a.querySelector('.glyph'));
    const symbol = link?.querySelector('.glyph');
    if (!symbol) return;
    symbol.style.viewTransitionName = 'zs-symbol';
    event.viewTransition.finished.finally(() => { symbol.style.viewTransitionName = ''; });
  });
})();
