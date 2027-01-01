/* PatchHive: six patches its generator wrote for a sample rig. The cables are in the page; this shows one set at a time. */
(() => {
  'use strict';
  const { $, $$, tour } = window.Stage;
  const runs = $$('.run'), sheets = $$('[data-sheet]'), rack = $('.rack'), mods = $$('.mod');
  tour($('.try'), {
    items: sheets.map((s) => ({ name: s.dataset.name, note: s.dataset.note })), seconds: 6, noun: 'patch',
    show: (i) => {
      runs.forEach((r, n) => r.toggleAttribute('hidden', n !== i)); sheets.forEach((s, n) => { s.hidden = n !== i; });
      const used = new Set($$('b', sheets[i]).map((b) => b.textContent.toUpperCase()));
      mods.forEach((m) => m.classList.toggle('is-used', used.has($('.name', m).textContent)));
      rack.classList.remove('is-patching'); void rack.getBoundingClientRect(); rack.classList.add('is-patching');
    },
  });
})();
