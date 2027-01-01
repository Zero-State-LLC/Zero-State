/* Hollersports: change an input, watch its SHA-256 change, change it back. Worked out in the browser; nothing is sent. */
(() => {
  'use strict';
  const { $, $$, tabs } = window.Stage;
  const lab = $('.lab'); if (!window.crypto || !crypto.subtle) { $('.lab__in', lab).remove(); return; }
  const pick = { calibration: 'discard', dataset: 'A', sport: 'basketball' }, tiles = $$('.tiles li', lab), log = $('.lab__log ol', lab), say = $('.lab__say', lab);
  let last = $('.lab__hash code', lab).textContent, run = 1, queue = Promise.resolve(); const runs = [[last, 1]];
  const name = (k) => $(`[data-key="${k}"] [aria-pressed="true"]`, lab).textContent;
  const work = async (line, label) => {
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(line)));
    const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')); const now = hex.join(''); if (now === last) return;
    let moved = 0;
    tiles.forEach((t, i) => { const was = t.textContent !== hex[i]; if (was) moved += 1; t.textContent = hex[i]; t.style.setProperty('--v', (bytes[i] / 255).toFixed(3)); t.classList.remove('is-new'); if (was) { void t.offsetWidth; t.classList.add('is-new'); } });
    $('.lab__input code', lab).textContent = line; $('.lab__hash code', lab).textContent = now; last = now; run += 1;
    const same = runs.find((r) => r[0] === now); runs.push([now, run]);
    say.textContent = same ? `Run ${run}. Same inputs as run ${same[1]}, same fingerprint.` : `Run ${run}. New inputs: ${moved} of 32 parts changed.`;
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'), c = document.createElement('code');
    b.textContent = `Run ${run}`; s.textContent = label; c.textContent = now.slice(0, 10); li.append(b, s, c);
    if (same) { li.className = 'is-same'; const em = document.createElement('em'); em.textContent = `same as run ${same[1]}`; li.append(em); }
    log.prepend(li); while (log.children.length > 4) log.lastChild.remove();
  };
  $$('.views', lab).forEach((g) => tabs(g, (v) => { pick[g.dataset.key] = v; const line = JSON.stringify(pick), label = ['sport', 'dataset', 'calibration'].map(name).join(', '); queue = queue.then(() => work(line, label)); }));
})();
