/* PsyFi: six fields recorded from the product's own renderer. A field's clip loads when it is shown; paused or reduced motion shows its still. */
(() => {
  'use strict';
  const { $, $$, still, seen, tour, onMotion } = window.Stage;
  const FIELDS = [
    { id: 'stillness', name: 'Luminous Stillness Field', note: 'Void mode. A bright ring around a quiet middle.', c: '#f1c8ee' },
    { id: 'floral', name: 'Floral Geometric Lattice', note: 'Attractor mode. Petals folding toward one point.', c: '#7be3cc' },
    { id: 'golden', name: 'Golden Ornamental Clarity', note: 'Attractor mode. Amber pouring into a single line.', c: '#ffbd62' },
    { id: 'cosmic', name: 'Physics-Edge Cosmic Geometry', note: 'Power mode. Fine lattices sliding over each other.', c: '#58dfe8' },
    { id: 'violet', name: 'Violet Tracer Lattice', note: 'Attractor mode. Long violet trails, slow to fade.', c: '#e29bf0' },
    { id: 'glow', name: 'Warm Empathic Glow Field', note: 'Open mode. Soft rose light with no edge.', c: '#ffa9a8' },
  ];
  const view = $('.field-view'), PATH = '../stage/psyfi/'; let now = null, img = $('img', view), vid = null, onScreen = true;
  const play = () => { if (vid && onScreen && !still()) vid.play().catch(() => {}); };
  const film = () => {
    if (still() || vid) { play(); return; }
    const f = now, v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.src = PATH + f.id + '.mp4'; vid = v;
    v.addEventListener('playing', () => { if (vid === v) v.classList.add('is-on'); }, { once: true });
    view.append(v); play();
  };
  const drop = (el, ms) => setTimeout(() => el.remove(), still() ? 0 : ms);
  /* every picture and clip in the frame: a quick visitor can leave several behind, and the newest field clears them all */
  const layers = () => $$('img, video', view), clips = () => $$('video', view);
  const show = (i, f) => {
    if (now === f) return; const first = !now; now = f;
    document.body.style.setProperty('--p-signal', f.c); document.body.style.setProperty('--color-accent', f.c);
    if (first) return;
    vid = null;
    const next = new Image(1440, 892); next.alt = `A PsyFi field. ${f.name}: ${f.note}`; next.className = 'is-coming'; next.src = PATH + 'still-' + f.id + '.webp'; img = next;
    next.decode().catch(() => {}).then(() => { if (img !== next) return; const old = layers().filter((x) => x !== vid); if (vid) vid.before(next); else view.append(next); void next.offsetWidth; next.classList.remove('is-coming'); old.forEach((x) => drop(x, 1000)); setTimeout(() => { if (img === next) film(); }, still() ? 0 : 950); });
  };
  tour($('.try'), { items: FIELDS, seconds: 7, noun: 'field', show });
  seen($('.stage'), (v) => { onScreen = v; if (!vid && v && !still()) film(); else if (v) play(); else clips().forEach((x) => x.pause()); });
  onMotion(() => { if (still()) { clips().forEach((x) => x.remove()); vid = null; } else film(); });

  const wipe = $('.wipe'), range = $('input', wipe), set = () => wipe.style.setProperty('--at', range.value + '%');
  range.addEventListener('input', set); set();
})();
