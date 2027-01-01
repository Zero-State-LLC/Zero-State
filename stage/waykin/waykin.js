/* Waykin: Lira's session art from the iPhone app. Seven poses, three forms; the page takes its ground from each picture's own edge. */
(() => {
  'use strict';
  const { $, still, tabs, tour, seen } = window.Stage;
  const POSES = [
  { id: 'guide', name: 'Guide', note: 'Head up, the path running on ahead.', alt: 'standing tall, a gold thread curling away beside it' },
  { id: 'hunter', name: 'Hunter', note: 'Low and quick. Pressure, without punishment.', alt: 'low to the ground and moving fast' },
  { id: 'rival', name: 'Rival', note: 'Reared up and ready to test you.', alt: 'reared up on its hind legs' },
  { id: 'sanctuary', name: 'Sanctuary', note: 'Settled. Nothing here is asking you to hurry.', alt: 'lying down, calm, its head raised' },
  { id: 'bond', name: 'Bond', note: 'Face to face. Bond is what grows.', alt: 'facing you, an amber ember glowing in its chest' },
  { id: 'dormant', name: 'Dormant', note: 'Curled around its ember, waiting.', alt: 'curled up asleep around its ember' },
  { id: 'manifesting', name: 'Manifesting', note: 'Taking shape out of the mist.', alt: 'half formed, dissolving into mist' },
  ];
  /* picture: ink, then the ground at the top, middle and bottom of its left edge (text on it reads at 7:1 or better) */
  const GROUND = {
  'guide-dawn': ['dark', '#a1abb1', '#9ca9ae', '#9dacaf'],
  'hunter-dawn': ['dark', '#a4aeb4', '#9eabb0', '#a8b5ba'],
  'rival-dawn': ['dark', '#9ca3a6', '#97a2a6', '#a6b4b7'],
  'sanctuary-dawn': ['dark', '#a3a19c', '#ab9f90', '#a89f91'],
  'bond-dawn': ['dark', '#a4afb4', '#9facb1', '#a6b3b8'],
  'dormant-dawn': ['dark', '#a1adb2', '#9da9ae', '#a5b2b7'],
  'manifesting-dawn': ['dark', '#a3adb3', '#9daaaf', '#a7b3b5'],
  'guide-veil': ['dark', '#a2acb2', '#9ca9ae', '#9dadb3'],
  'hunter-veil': ['dark', '#99a3aa', '#91a2aa', '#9eacb3'],
  'rival-veil': ['light', '#0b1828', '#243446', '#3d5266'],
  'sanctuary-veil': ['light', '#13172a', '#434f71', '#434e6f'],
  'bond-veil': ['light', '#252944', '#465063', '#495159'],
  'dormant-veil': ['light', '#0e1022', '#212643', '#384165'],
  'manifesting-veil': ['light', '#121c2d', '#304357', '#3d515f'],
  'guide-rupture': ['dark', '#a2acb2', '#9ba6ab', '#9aa6aa'],
  'hunter-rupture': ['light', '#3f2323', '#614951', '#4b3842'],
  'rival-rupture': ['light', '#402c27', '#573227', '#4f2c20'],
  'sanctuary-rupture': ['light', '#393027', '#5e4d3d', '#554d43'],
  'bond-rupture': ['dark', '#b09e8e', '#ad9d8c', '#b3a081'],
  'dormant-rupture': ['light', '#1d1414', '#673729', '#171619'],
  'manifesting-rupture': ['light', '#1d1418', '#5c3123', '#5f4c46'],
  };
  const stage = $('.stage'), lira = $('.lira');
  let form = 'veil', pose = 3, on = $('img', lira), turn = 0;
  const show = () => {
    const p = POSES[pose], key = `${p.id}-${form}`, src = `../stage/waykin/${key}.webp`, mine = ++turn;
    const land = (img) => {
      if (mine !== turn) return;
      const [ink, a, b, c] = GROUND[key]; stage.dataset.ink = ink;
      stage.style.setProperty('--g1', a); stage.style.setProperty('--g2', b); stage.style.setProperty('--g3', c);
      if (img === on) return;
      const old = on; on = img; lira.append(img); void img.offsetWidth; img.classList.add('is-on'); old.classList.remove('is-on');
      setTimeout(() => old.remove(), still() ? 0 : 900);
    };
    if (on.getAttribute('src') === src) { land(on); return; }
    const img = new Image(900, 900); img.alt = `Lira, a long-necked spectral companion, ${p.alt}`; img.src = src;
    img.decode().then(() => land(img), () => {});
  };
  tabs($('.forms .views'), (k) => { form = k; show(); });
  tour($('.try'), { items: POSES, seconds: 4.5, noun: 'pose', start: 3, show: (i) => { pose = i; show(); } });
  const walk = $('.route'); seen(walk, (v) => { if (v) walk.classList.add('is-seen'); }, { threshold: 0.35 });
})();
