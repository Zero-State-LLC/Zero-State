/* Surveillance Survivor: a page toy over the title art. Four beams sweep the street; cross without filling the meter. Not the game. */
(() => {
  'use strict';
  const { $, still, loop, fit, onMotion } = window.Stage;
  const art = $('.street'), walk = $('.cross'), range = $('input', walk), meter = $('.meter', walk), fill = $('i', meter), note = $('.cross__note', walk), again = $('.cross__again', walk);
  /* each camera: its place in the 1600x800 picture, then the stretch of street it sweeps, its speed and its phase */
  const CAMS = [[372, 244, 0.1, 0.33, 0.62, 0], [903, 436, 0.3, 0.56, 0.8, 2.1], [1140, 382, 0.52, 0.78, 0.7, 4], [1392, 200, 0.7, 0.95, 0.56, 1.2]];
  const SAY = { start: 'Cross the street without being seen. Drag, or use the arrow keys.', seen: 'You are on camera. Keep moving.', clear: 'Out of sight. Exposure is falling.', held: 'Motion is paused, so the cameras are holding still.' };
  let t = 0, at = 0, exposure = 0, seen = false, state = 'start', said = '';
  const say = (text) => { if (text !== said) { said = text; note.textContent = text; } };
  const aim = (c) => (c[2] + c[3]) / 2 + Math.sin(t * c[4] + c[5]) * (c[3] - c[2]) / 2;
  const reach = () => (s.w < 700 ? 0.075 : 0.045);
  const spotted = () => CAMS.some((c) => Math.abs(aim(c) - at) < reach());

  const draw = ({ c, w, h }) => {
    if (!w) return;
    c.clearRect(0, 0, w, h);
    const k = Math.max(w / 1600, h / 800), ox = (w - 1600 * k) * 0.5, oy = (h - 800 * k) * 0.485;
    const box = walk.getBoundingClientRect(), r = range.getBoundingClientRect(), left = r.left - box.left + walk.offsetLeft + 14, run = r.width - 28, y = r.top - box.top + walk.offsetTop + r.height / 2;
    const R = reach() * run;
    c.globalCompositeOperation = 'lighter';
    for (const m of CAMS) {
      const x0 = ox + m[0] * k, y0 = oy + m[1] * k, a = aim(m), x = left + a * run, hot = Math.abs(a - at) < reach(), rgb = hot ? '255,86,70' : '30,196,255';
      const g = c.createLinearGradient(x0, y0, x, y); g.addColorStop(0, `rgba(${rgb},0.5)`); g.addColorStop(0.25, `rgba(${rgb},0.13)`); g.addColorStop(1, `rgba(${rgb},0.3)`);
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x - R, y); c.lineTo(x + R, y); c.closePath(); c.fill();
      const p = c.createRadialGradient(0, 0, 0, 0, 0, R); p.addColorStop(0, `rgba(${rgb},0.75)`); p.addColorStop(0.7, `rgba(${rgb},0.4)`); p.addColorStop(1, `rgba(${rgb},0)`);
      c.save(); c.translate(x, y); c.scale(1.15, 0.26); c.fillStyle = p; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.restore();
      c.fillStyle = `rgba(${rgb},0.95)`; c.beginPath(); c.arc(x0, y0, 3, 0, 7); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    /* you */
    const x = left + at * run, lit = seen ? '#ffd9d3' : '#eef4f5', step = still() ? 0 : Math.sin(at * 160) * 4;
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.ellipse(x, y + 1, 15, 4, 0, 0, 7); c.fill();
    c.strokeStyle = lit; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 2, y - 16); c.lineTo(x - 4 - step, y - 1); c.moveTo(x + 2, y - 16); c.lineTo(x + 4 + step, y - 1); c.stroke();
    c.fillStyle = lit; c.beginPath(); c.moveTo(x - 9, y - 14); c.lineTo(x - 6, y - 36); c.quadraticCurveTo(x, y - 41, x + 6, y - 36); c.lineTo(x + 9, y - 14); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, y - 46, 6, 0, 7); c.fill(); c.fillRect(x - 11, y - 51, 22, 3); c.fillRect(x - 6, y - 58, 12, 8);
  };
  const s = fit($('.beams'), draw);
  const gauge = () => { const v = Math.round(exposure); meter.setAttribute('aria-valuenow', String(v)); fill.style.width = exposure + '%'; meter.classList.toggle('is-high', exposure > 60); };
  const reset = () => { at = 0; exposure = 0; seen = false; state = 'start'; range.value = '0'; again.hidden = true; say(SAY.start); gauge(); draw(s); };
  const settle = () => {
    if (exposure >= 100) { state = 'caught'; say('Spotted. The whole block has your picture.'); } else if (at >= 0.985) { state = 'out'; say(`Extraction. You got out with Exposure at ${Math.round(exposure)}%.`); } else return;
    again.hidden = false;
  };
  loop($('.stage'), (dt) => {
    t += dt; seen = false;
    if (state === 'go') {
      const to = range.value / 100, d = to - at; at += Math.sign(d) * Math.min(Math.abs(d), dt * 0.15);
      seen = spotted(); exposure = Math.max(0, Math.min(100, exposure + dt * (seen ? 62 : -8)));
      say(seen ? SAY.seen : SAY.clear); gauge(); settle();
    }
    draw(s);
  });
  range.addEventListener('input', () => {
    if (state === 'start') state = 'go';
    if (state !== 'go' || !still()) return;
    at = range.value / 100; seen = spotted(); exposure = Math.max(0, Math.min(100, exposure + (seen ? 6 : -1))); say(SAY.held); gauge(); settle(); draw(s);
  });
  again.addEventListener('click', () => { reset(); range.focus(); });
  onMotion(() => draw(s)); if (!art.complete) art.addEventListener('load', () => draw(s), { once: true });
})();
