/* BlackDog: eight hand-written programs from its signal tests, worked out sample by sample and drawn on a scope. Not model output. */
(() => {
  'use strict';
  const { $, still, loop, fit, tabs, tour, onMotion } = window.Stage;
  const PROGRAMS = [
    { id: 'gain', name: 'Half volume', src: 'process = *(gain);', bad: '', note: 'A volume slider set to half, so the output is half the height.' },
    { id: 'delay', name: 'One-sample delay', src: 'process = @(1);', bad: '', note: 'The same wave, one sample later.' },
    { id: 'feedback', name: 'Feedback', src: 'process = + ~ *(0.5);', bad: '', note: 'Half of each output is fed back in, and it stays in bounds.' },
    { id: 'clip', name: 'Too loud', src: 'process = *(4);', bad: 'clipping', note: 'It compiles. The peaks go past full scale.' },
    { id: 'dc', name: 'Stuck', src: 'process = 0.2;', bad: 'dc', note: 'It compiles. The output never moves.' },
    { id: 'silence', name: 'Silence', src: 'process = 0;', bad: 'silence', note: 'It compiles. Nothing comes out.' },
    { id: 'nan', name: 'Zero over zero', src: 'process = _ / _;', bad: 'nan', note: 'It compiles. Some samples are not numbers at all.' },
    { id: 'inf', name: 'Overflow', src: 'process = *(1.0e39);', bad: 'inf', note: 'It compiles. The samples are too large to store.' },
  ];
  const RUN = {
    gain: (x) => x.map((v) => v * 0.5), delay: (x) => x.map((v, i) => (i ? x[i - 1] : 0)), feedback: (x) => { let p = 0; return x.map((v) => (p = v + 0.5 * p)); },
    clip: (x) => x.map((v) => v * 4), dc: (x) => x.map(() => 0.2), silence: (x) => x.map(() => 0), nan: (x) => x.map((v) => v / v), inf: (x) => x.map((v) => v * Infinity),
  };
  const FEED = { sine: Array.from({ length: 256 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / 48000)), impulse: Array.from({ length: 16 }, (_, i) => (i ? 0 : 1)) };
  const scope = $('.osc'), code = $('.osc__src code'), verdict = $('.osc__verdict');
  let p = PROGRAMS[0], feed = 'sine', x = FEED.sine, y = RUN.gain(x), head = 1;
  const draw = ({ c, w, h }) => {
    if (!w) return;
    const mid = h * 0.5, amp = h * 0.27, X = (i) => (x.length > 100 ? (i / (x.length - 1)) * w : ((i + 1.2) / (x.length + 1.4)) * w), Y = (v) => mid - v * amp, hue = p.bad ? '#ff7d6b' : '#7cf29a';
    c.clearRect(0, 0, w, h); c.lineWidth = 1; c.strokeStyle = 'rgba(160,220,180,0.09)'; c.beginPath();
    const q = h / 8; for (let gx = (w / 2) % q; gx < w; gx += q) { c.moveTo(gx, 0); c.lineTo(gx, h); } for (let gy = 0; gy <= h; gy += q) { c.moveTo(0, gy); c.lineTo(w, gy); } c.stroke();
    c.strokeStyle = 'rgba(160,220,180,0.2)'; c.beginPath(); c.moveTo(0, mid); c.lineTo(w, mid); c.stroke();
    c.setLineDash([7, 7]); c.strokeStyle = 'rgba(243,233,210,0.42)'; c.beginPath(); c.moveTo(0, Y(1)); c.lineTo(w, Y(1)); c.moveTo(0, Y(-1)); c.lineTo(w, Y(-1)); c.stroke(); c.setLineDash([]);
    const upto = head * (x.length - 1);
    const trace = (d, lim) => { c.beginPath(); let pen = false; d.forEach((v, i) => { if (i > lim || !Number.isFinite(v)) { pen = false; return; } c[pen ? 'lineTo' : 'moveTo'](X(i), Y(v)); pen = true; }); c.stroke(); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (feed === 'sine') {
      c.strokeStyle = 'rgba(243,233,210,0.34)'; c.lineWidth = 2; trace(x, 999);
      c.strokeStyle = hue; c.globalAlpha = 0.28; c.lineWidth = 2; trace(y, 999); c.globalAlpha = 1;
      c.shadowColor = hue; c.shadowBlur = 22; c.lineWidth = 4; trace(y, upto); c.shadowBlur = 0;
    } else {
      const stems = (d, col, r, off, lim) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = r * 0.7; d.forEach((v, i) => { if (i > lim || !Number.isFinite(v)) return; c.beginPath(); c.moveTo(X(i) + off, mid); c.lineTo(X(i) + off, Y(v)); c.stroke(); c.beginPath(); c.arc(X(i) + off, Y(v), r, 0, 7); c.fill(); }); };
      stems(x, 'rgba(243,233,210,0.4)', 4, -9, 99); c.globalAlpha = 0.3; stems(y, hue, 6, 0, 99); c.globalAlpha = 1; c.shadowColor = hue; c.shadowBlur = 20; stems(y, hue, 6, 0, upto); c.shadowBlur = 0;
    }
    /* samples with no value to draw */
    const lost = y.map((v, i) => (Number.isFinite(v) ? -1 : i)).filter((i) => i >= 0);
    if (lost.length) {
      const step = w / x.length, a = Math.max(0, X(lost[0]) - step / 2), b = Math.min(w, X(lost[lost.length - 1]) + step / 2), wide = Math.max(b - a, 10);
      c.save(); c.beginPath(); c.rect(a, Y(1), wide, Y(-1) - Y(1)); c.clip(); c.strokeStyle = 'rgba(255,125,107,0.55)'; c.lineWidth = 2; c.beginPath(); for (let k = a - h; k < a + wide; k += 14) { c.moveTo(k, Y(-1)); c.lineTo(k + h, Y(-1) - h); } c.stroke(); c.restore();
      c.font = '600 14px ui-monospace, monospace'; const text = p.id === 'inf' ? 'too large to store' : lost.length === 1 ? 'sample 1 is not a number' : 'not a number', tw = c.measureText(text).width, tx = Math.min(Math.max(a + wide / 2 - tw / 2, 24), w - tw - 24), ty = Y(-1) + 26; c.fillStyle = '#ffb1a5'; c.fillText(text, tx, ty);
    }
    if (feed === 'sine' && !still()) { const i = Math.round(upto), v = y[i]; if (Number.isFinite(v)) { c.fillStyle = '#fff'; c.shadowColor = hue; c.shadowBlur = 26; c.beginPath(); c.arc(X(i), Y(v), 5, 0, 7); c.fill(); c.shadowBlur = 0; } }
  };
  const s = fit($('canvas', scope), draw); $('.osc__still', scope).remove();
  const show = () => {
    x = FEED[feed]; y = RUN[p.id](x); head = still() ? 1 : 0; code.textContent = p.src;
    verdict.dataset.verdict = p.bad ? 'fail' : 'pass'; $('b', verdict).textContent = p.bad ? 'Caught' : 'Pass'; $('span', verdict).textContent = p.bad || 'signal checks'; draw(s);
  };
  loop(scope, (dt) => { head += dt / 2.6; if (head > 1.25) head = 0; const keep = head; head = Math.min(1, head); draw(s); head = keep; });
  tabs($('.feedin .views'), (k) => { feed = k; show(); });
  tour($('.try'), { items: PROGRAMS, seconds: 5, noun: 'program', show: (i, it) => { p = it; show(); } });
  onMotion(() => { if (still()) { head = 1; draw(s); } });
})();
