/* Pawl: four changes to a sample project and what Pawl 0.5.0 printed for each. The output is recorded, not run here. */
(() => {
  'use strict';
  const { $, $$, tour } = window.Stage;
  const cases = $$('.case'), term = $('.term'), turn = $('.wheel__turn'); let tooth = 0, first = true;
  tour($('.try'), {
    items: cases.map((c) => ({ name: c.dataset.name, note: c.dataset.note })), seconds: 7, noun: 'change',
    show: (i) => {
      cases.forEach((c, n) => { c.hidden = n !== i; }); const pass = cases[i].dataset.verdict === 'pass';
      term.dataset.verdict = cases[i].dataset.verdict;
      if (pass) tooth += 1;
      turn.style.rotate = `${tooth * 360 / 14}deg`;
      term.classList.remove('is-caught'); if (!pass && !first) { void term.offsetWidth; term.classList.add('is-caught'); }
      first = false;
    },
  });
})();
