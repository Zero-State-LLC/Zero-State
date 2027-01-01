/* Slosh: short clips recorded from the app's own water. One plays on the watch and fills the lettering; the palette follows it. */
(() => {
  'use strict';
  const { $, $$, still, seen, loop, tour, onMotion } = window.Stage;
  const PATH = '../stage/slosh/', root = document.body;
  /* id, name, line, then the page colours: paper ×3, rule ×2, panel, signal, focus */
  const MODES = [
    ['calm', 'Calm ocean', 'Deep and slow.', '040f1e 07192c 092037 314254 192637 081c31 acd6f5 bfe4ff'],
    ['rain', 'Rain shower', 'Endless quiet drops.', '070f17 0c1720 0f1e27 37434c 1d272f 0d1a23 bdd9e2 cfe9f2'],
    ['tidepool', 'Tide pool', 'Shallow over sand.', '0f1f27 193036 203d43 495250 29363a 1c363c eeedce fff3d0'],
    ['koi', 'Koi pond', 'Something moves below.', '071413 0b1d19 0e241e 3d4a40 202d28 0d211c d2e7c0 e8f7cf'],
    ['ice', 'Under ice', 'Frozen and cracked.', '0a141f 172431 22323f 424b55 242d38 1d2b38 e6f3f9 f2fbff'],
    ['aurora', 'Aurora', 'The sky, reflected.', '02070e 030911 030b13 283d48 132029 030a12 8dcfe6 9fe8ff'],
    ['midnight', 'Midnight glow', 'Lights up when stirred.', '03060f 050a17 060c1e 183f41 0d2026 060b1b 53ddd0 5bf5df'],
    ['deep', 'Deep drift', 'Snow falling in the dark.', '02060c 030a11 040d15 2b3941 151e24 030b13 9ac7d5 aedcea'],
    ['zerog', 'Zero gravity', 'No up, no down.', '040a17 081226 0c1931 36404f 1b2331 0a152b c2dbf5 d6ecff'],
    ['lagoon', 'Tropical lagoon', 'Bright and shallow.', '05272b 0b3839 0f4644 415953 213e3d 0d3f3e e8f2ce fff6d2'],
    ['molten', 'Molten', 'Slow and glowing.', '0e0709 1b0a09 250c08 483820 291e14 200b08 f1bf5e ffd46a'],
    ['mercury', 'Mercury', 'Heavy and metallic.', '0c1015 1a1f24 262a30 46494d 272a2f 20252a f3f4f5 ffffff'],
    ['storm', 'Storm swell', 'Grey and heaving.', '050d11 091519 0c1c1f 343e40 1a2427 0a181c b5cbc7 c8dad6'],
    ['surf', 'Breaking surf', 'Crashing and wild.', '041016 081b21 0c242a 38464a 1c292e 0a1f26 c8e5e3 ddf3f0'],
    ['nightstorm', 'Storm at night', 'Lightning on black water.', '02070d 030a11 040d14 28353d 131c23 040b12 8eb3c2 9fc6d6'],
  ].map(([id, name, note, c]) => ({ id, name, note, c: c.split(' ').map((h) => '#' + h) }));
  const VARS = ['--color-paper', '--color-paper-2', '--color-paper-3', '--color-rule', '--color-rule-2', '--p-panel', '--p-signal', '--color-focus'];

  const clip = (src) => { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = PATH + src + '.mp4'; return v; };
  const play = (v) => { if (!still()) v.play().catch(() => {}); };

  /* ---------- the watch: two layers, so one water fades into the next ---------- */
  const glass = $('.watch__glass'), poster = $('img', glass), hero = $('.stage');
  const word = $('.lettering canvas'), wc = word.getContext('2d'), glow = $('.glow'), gc = glow.getContext('2d');
  glow.width = 64; glow.height = 76;
  let mode = MODES[0], live = null, source = poster, veil = 0.3, onScreen = true;

  const cover = (c, s, w, h, y = 0.5) => { const sw = s.videoWidth || s.naturalWidth, sh = s.videoHeight || s.naturalHeight; if (!sw) return; const k = Math.max(w / sw, h / sh), cw = w / k, ch = h / k; c.drawImage(s, (sw - cw) / 2, (sh - ch) * y, cw, ch, 0, 0, w, h); };
  const paint = () => {
    const w = word.width, h = word.height; if (!w || !(source.videoWidth || source.naturalWidth)) return;
    cover(gc, source, 64, 76);
    wc.globalCompositeOperation = 'source-over'; wc.clearRect(0, 0, w, h);
    let f = h * 0.98; const set = () => { wc.font = `800 ${f}px Geist`; wc.letterSpacing = -f * 0.055 + 'px'; }; set();
    const k = wc.measureText('Slosh').width; if (k > w * 0.99) { f *= (w * 0.99) / k; set(); }
    wc.fillStyle = '#fff'; wc.fillText('Slosh', -f * 0.02, h * 0.84);
    wc.globalCompositeOperation = 'source-in'; wc.filter = 'brightness(1.35) saturate(1.1)'; cover(wc, source, w, h); wc.filter = 'none';
    wc.globalCompositeOperation = 'source-atop'; wc.globalAlpha = veil; wc.fillStyle = mode.c[7]; wc.fillRect(0, 0, w, h); wc.globalAlpha = 1;
  };
  /* dark water needs more of the signal colour over it for the word to read */
  const probe = document.createElement('canvas'); probe.width = probe.height = 16; const pc = probe.getContext('2d', { willReadFrequently: true });
  const weigh = () => { pc.drawImage(glow, 0, 0, 16, 16); const d = pc.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 16) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; const avg = s / (d.length / 16) / 255; veil = Math.max(0.26, Math.min(0.62, 0.66 - avg * 0.8)); };

  const use = (s) => { source = s; paint(); weigh(); paint(); };
  /* the watch's clip runs only on screen; if it cannot play, the still of the chosen water shows instead */
  const lost = (v) => { if (live !== v) { v.remove(); return; } live = null; $$('video', glass).forEach((x) => x.remove()); if (poster.complete) use(poster); };
  const run = (v) => { if (onScreen && !still()) v.play().catch((e) => { if (e.name !== 'AbortError') lost(v); }); };
  const show = (i, m) => {
    mode = m; m.c.forEach((v, n) => root.style.setProperty(VARS[n], v)); root.style.setProperty('--color-accent', m.c[6]);
    $$('.water').forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    poster.src = PATH + (i ? 'still-' + m.id : 'still') + '.webp';
    const old = live; live = null;
    const rest = () => { if (mode === m && !live) use(poster); };
    if (poster.complete) rest(); else poster.addEventListener('load', rest, { once: true });
    if (still()) { if (old) old.remove(); return; }
    const v = clip(m.id); v.className = 'is-coming'; glass.append(v); live = v;
    v.addEventListener('playing', () => { if (live !== v) return; v.className = ''; use(v); if (old) setTimeout(() => old.remove(), 450); }, { once: true });
    v.addEventListener('error', () => lost(v), { once: true });
    run(v);
    /* a fast visitor can leave several clips behind; keep only the one fading out and the one coming in */
    $$('video', glass).forEach((x) => { if (x !== v && x !== old) x.remove(); });
  };

  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); word.width = Math.round(word.clientWidth * d); word.height = Math.round(word.clientHeight * d); paint(); };
  const ctl = tour($('.try'), { items: MODES, show, seconds: 5, noun: 'water' });
  document.fonts.load('800 80px Geist').finally(() => { size(); root.classList.add('is-wet'); new ResizeObserver(size).observe(word); });
  let wait = 0; loop(hero, (dt) => { wait += dt; if (wait > 1 / 30 && source !== poster) { wait = 0; paint(); } });

  /* ---------- the fifteen tiles: a still, and the clip while you point at it ---------- */
  $$('.water').forEach((b, i) => {
    let v = null;
    const on = () => { if (still() || v) return; v = clip(MODES[i].id); v.className = 'is-coming'; v.addEventListener('playing', () => { if (v) v.className = ''; }, { once: true }); b.prepend(v); play(v); };
    const off = () => { if (v) { v.remove(); v = null; } };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') on(); }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) on(); });
    b.addEventListener('pointerleave', off); b.addEventListener('blur', off); b.addEventListener('click', () => ctl.go(i));
  });

  /* ---------- tilt, shake, tap: recorded with each motion applied ---------- */
  const acts = $$('[data-act]').map((box) => {
    const a = { box, v: null, on: false };
    seen(box, (x) => { a.on = x; if (x && !a.v && !still()) { a.v = clip('act-' + box.dataset.act); box.append(a.v); } wake(a); }, { rootMargin: '120px' });
    return a;
  });
  const wake = (a) => { if (!a.v) return; if (a.on && !still()) play(a.v); else a.v.pause(); };

  const all = () => { acts.forEach((a) => { if (a.on && !a.v && !still()) { a.v = clip('act-' + a.box.dataset.act); a.box.append(a.v); } wake(a); }); if (!live) { if (!still()) show(MODES.indexOf(mode), mode); } else if (onScreen && !still()) run(live); else live.pause(); };
  seen(hero, (v) => { onScreen = v; if (live) { if (v && !still()) run(live); else live.pause(); } });
  onMotion(all);
})();
