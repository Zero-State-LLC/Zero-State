/* Noema: one full turn of the live map, recorded. The clip loads only when the visitor presses play, drags or moves the dial. */
(() => {
  'use strict';
  const { $, still, seen, onMotion } = window.Stage;
  const turn = $('.turn'), play = $('[data-turn]'), icon = $('path', play), dial = $('.turn__dial input'), note = $('.try__note'), hero = $('.stage');
  let v = null, ready = false, playing = false, want = 0, onScreen = true;

  const label = () => { play.setAttribute('aria-label', playing ? 'Pause the turn' : 'Turn the station'); icon.setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'); };
  const seek = () => { if (!ready || v.seeking) return; const t = (((want % 360) + 360) % 360) / 360 * v.duration; if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t; };
  /* once loaded, do whatever the visitor asked for last: play, or hold the chosen angle */
  const load = () => {
    if (v) return;
    note.textContent = 'Loading the turn…';
    v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.src = '../stage/noema/turn.mp4';
    v.addEventListener('canplaythrough', () => { if (ready) return; ready = true; turn.append(v); turn.classList.add('is-ready'); note.textContent = 'Drag to look around.'; seek(); if (playing) set(true); }, { once: true });
    v.addEventListener('error', () => { note.textContent = 'The turn could not load. The live world is at noema.guru.'; v = null; playing = false; label(); }, { once: true });
    v.addEventListener('seeked', seek);
    v.load();
  };
  const set = (on) => { playing = on; label(); if (!ready) return; if (!on) v.pause(); else if (onScreen) v.play().catch((e) => { if (e.name !== 'AbortError') { playing = false; label(); } }); };
  play.addEventListener('click', () => { if (playing) { set(false); want = +dial.value; return; } set(true); load(); });

  const show = (deg) => { want = deg; dial.value = String(Math.round(((deg % 360) + 360) % 360)); load(); seek(); };
  dial.addEventListener('input', () => { set(false); show(+dial.value); });

  /* drag anywhere on the picture; a vertical swipe still scrolls the page */
  let drag = null;
  turn.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, from: ready ? v.currentTime / v.duration * 360 : want }; turn.setPointerCapture(e.pointerId); turn.classList.add('is-held'); if (playing) set(false); });
  turn.addEventListener('pointermove', (e) => { if (drag) show(drag.from + (e.clientX - drag.x) / turn.clientWidth * 300); });
  const end = () => { drag = null; turn.classList.remove('is-held'); };
  turn.addEventListener('pointerup', end); turn.addEventListener('pointercancel', end);

  const follow = () => { if (playing && ready) dial.value = String(Math.round(v.currentTime / v.duration * 359)); };
  setInterval(follow, 120);
  seen(hero, (on) => { onScreen = on; if (!ready || !playing) return; if (on) set(true); else v.pause(); });
  onMotion(() => { if (still() && playing) set(false); });
})();
