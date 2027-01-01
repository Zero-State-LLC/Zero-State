/* Noema: one full turn of the live map, recorded. The clip loads only when the visitor presses play, drags or moves the dial. */
(() => {
  'use strict';
  const { $, still, seen, onMotion } = window.Stage;
  const turn = $('.turn'), play = $('[data-turn]'), icon = $('path', play), dial = $('.turn__dial input'), note = $('.try__note'), hero = $('.stage');
  let v = null, ready = false, playing = false, want = 0, pausedByScroll = false;

  const label = () => { play.setAttribute('aria-label', playing ? 'Pause the turn' : 'Turn the station'); icon.setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'); };
  const seek = () => { if (!ready || v.seeking) return; const t = (((want % 360) + 360) % 360) / 360 * v.duration; if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t; };
  const load = (then) => {
    if (v) { if (ready) then(); return; }
    note.textContent = 'Loading the turn…';
    v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.src = '../stage/noema/turn.mp4';
    v.addEventListener('canplaythrough', () => { if (ready) return; ready = true; turn.append(v); turn.classList.add('is-ready'); note.textContent = 'Drag to look around.'; then(); }, { once: true });
    v.addEventListener('error', () => { note.textContent = 'The turn could not load. The live world is at noema.guru.'; v = null; }, { once: true });
    v.addEventListener('seeked', seek);
    v.load();
  };
  const set = (on) => { playing = on; label(); if (!ready) return; if (on) v.play().catch(() => { playing = false; label(); }); else v.pause(); };
  play.addEventListener('click', () => { if (playing) { set(false); want = +dial.value; return; } playing = true; label(); load(() => { if (playing) set(true); }); });

  const show = (deg) => { want = deg; dial.value = String(Math.round(((deg % 360) + 360) % 360)); load(seek); seek(); };
  dial.addEventListener('input', () => { set(false); show(+dial.value); });

  /* drag anywhere on the picture; a vertical swipe still scrolls the page */
  let drag = null;
  turn.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, from: ready ? v.currentTime / v.duration * 360 : want }; turn.setPointerCapture(e.pointerId); turn.classList.add('is-held'); if (playing) set(false); });
  turn.addEventListener('pointermove', (e) => { if (drag) show(drag.from + (e.clientX - drag.x) / turn.clientWidth * 300); });
  const end = () => { drag = null; turn.classList.remove('is-held'); };
  turn.addEventListener('pointerup', end); turn.addEventListener('pointercancel', end);

  const follow = () => { if (playing && ready) dial.value = String(Math.round(v.currentTime / v.duration * 359)); };
  setInterval(follow, 120);
  seen(hero, (on) => { if (!v || !ready) return; if (!on && playing) { pausedByScroll = true; v.pause(); } else if (on && pausedByScroll) { pausedByScroll = false; if (playing) v.play().catch(() => {}); } });
  onMotion(() => { if (still() && playing) set(false); });
})();
