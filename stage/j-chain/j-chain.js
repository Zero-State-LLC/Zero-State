/* J-Chain: page through the four example posts already published on this site. */
(() => {
  'use strict';
  const { $, $$, tour } = window.Stage;
  const posts = $$('.post'), thumbs = $$('[data-thumb]');
  const ctl = tour($('.try'), {
    items: posts.map((p) => ({ name: p.dataset.name, note: p.dataset.note })), seconds: 6, noun: 'example',
    show: (i) => { posts.forEach((p, n) => { p.hidden = n !== i; }); thumbs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); },
  });
  thumbs.forEach((b, i) => b.addEventListener('click', () => ctl.go(i)));
})();
