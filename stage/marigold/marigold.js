/* Marigold Market: look at real screens, or sort a small shelf made with the game's own goods. */
(() => {
  'use strict';
  const { $, $$, tabs, still } = window.Stage;
  const PATH = '../stage/marigold/';
  const shots = $$('.phone__world img[data-shot]'), board = $('.shelves'), start = $('[data-start]'), name = $('.try__name'), note = $('.try__note'), fills = $$('.try__bar span');
  const GOODS = { spool: 'ribbon', towels: 'folded cloth', scissors: 'scissors', pin: 'pincushion', yarn: 'yarn', buttons: 'button jar' };
  /* four shelves of three; 0 is an empty place. Every round can always be finished: there are three free places to move through. */
  const ROUNDS = [
    [['yarn', 'pin', 0], ['buttons', 'yarn', 'pin'], ['pin', 0, 'buttons'], ['buttons', 'yarn', 0]],
    [['towels', 'spool', 'scissors'], [0, 'scissors', 'towels'], ['spool', 'towels', 0], ['scissors', 0, 'spool']],
  ];
  let round = -1, shelf = [], held = null, cleared = 0, drag = null, moved = false, busy = false, clearing = 0;

  const set = tabs($('.views'), (key) => { board.hidden = true; shots.forEach((i) => i.classList.toggle('is-on', i.dataset.shot === key)); });
  const say = (title, text) => { $('b', name).textContent = `${cleared}/3`; $('span', name).textContent = title; note.textContent = text; fills.forEach((f, i) => f.style.setProperty('--fill', i < cleared ? '100%' : '0%')); };

  const slots = Array.from({ length: 12 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'slot'; b.dataset.i = i; return b; });
  for (let r = 0; r < 4; r++) { const row = document.createElement('div'); row.className = 'shelf'; row.append(...slots.slice(r * 3, r * 3 + 3)); board.append(row); }
  const where = (i) => `shelf ${(i / 3 | 0) + 1}, place ${i % 3 + 1}`;
  const draw = () => slots.forEach((b, i) => {
    const g = shelf[i], img = b.firstElementChild;
    if (!g) b.replaceChildren(); else if (!img || img.dataset.g !== g) { const n = new Image(); n.src = `${PATH}item-${g}.webp`; n.alt = ''; n.draggable = false; n.dataset.g = g; b.replaceChildren(n); }
    b.classList.toggle('is-held', held === i); b.classList.toggle('is-open', held !== null && !g);
    b.setAttribute('aria-label', `${g ? GOODS[g] : 'empty'}, ${where(i)}`); b.setAttribute('aria-pressed', String(held === i));
  });
  const place = (from, to) => {
    if (shelf[to] || from === to) { held = null; draw(); return; }
    shelf[to] = shelf[from]; shelf[from] = 0; held = null; draw();
    const row = to - to % 3, three = shelf.slice(row, row + 3);
    if (!three[0] || three.some((g) => g !== three[0])) return;
    busy = true; cleared += 1; slots.slice(row, row + 3).forEach((b) => b.classList.add('is-cleared'));
    say(cleared === 3 ? 'Spotless.' : 'Cleared', cleared === 3 ? 'Three shelves, no clock. Press play for another.' : `Three of ${GOODS[three[0]]}. ${3 - cleared} to go.`);
    clearing = setTimeout(() => { for (let k = row; k < row + 3; k++) { shelf[k] = 0; slots[k].classList.remove('is-cleared'); } busy = false; draw(); }, still() ? 0 : 480);
  };
  const open = () => {
    clearTimeout(clearing); slots.forEach((b) => b.classList.remove('is-cleared'));
    round = (round + 1) % ROUNDS.length; shelf = ROUNDS[round].flat(); held = null; cleared = 0; busy = false;
    shots.forEach((i) => i.classList.toggle('is-on', i.dataset.shot === 'play')); set('play'); board.hidden = false; draw();
    say('Sort a shelf', 'Drag goods, or tap one and then an empty place.');
    if (matchMedia('(max-width: 47.99rem)').matches) $('.phones').scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
  };
  start.addEventListener('click', open);

  /* tap or keyboard: pick one up, then choose an empty place */
  board.addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || busy) return; if (moved) { moved = false; return; }
    const i = +b.dataset.i;
    if (held === null) { if (shelf[i]) { held = i; draw(); } } else if (shelf[i]) { held = held === i ? null : i; draw(); } else place(held, i);
  });
  /* drag */
  board.addEventListener('pointerdown', (e) => { const b = e.target.closest('.slot'); moved = false; if (!b || busy || !shelf[b.dataset.i] || e.button) return; drag = { b, i: +b.dataset.i, x: e.clientX, y: e.clientY, img: b.firstElementChild, id: e.pointerId }; });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) { moved = true; held = drag.i; draw(); drag.img.classList.add('is-dragged'); }
    drag.img.style.translate = `${dx}px ${dy}px`;
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!moved) return;
    d.img.classList.remove('is-dragged'); d.img.style.translate = '';
    const box = $('.shelves').getBoundingClientRect(), at = slots.map((b) => b.getBoundingClientRect()).map((r) => Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2));
    let best = null; at.forEach((v, i) => { if (!shelf[i] && v < box.width * 0.3 && (best === null || v < at[best])) best = i; });
    if (e.type === 'pointerup' && best !== null) place(d.i, best); else { held = null; draw(); }
    setTimeout(() => { moved = false; }, 0);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  say('Sort a shelf', 'Put three of a kind side by side and they clear.');
})();
