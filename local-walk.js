// Zero State · Local intelligence — the illustrative walkthrough of one request.
// Synthetic data only. It runs in the browser and makes no network request. Without JS the steps stay a
// plain ordered list; with JS they become a stepper over the diagram, with choices and a sample audit log.
// Every statement restates the owner-approved client deck (index.html #deck slides 4, 6, 7 and 9).
(() => {
  const root = document.querySelector('[data-walk]');
  if (!root) return;
  const svg = root.querySelector('.walk__map');
  const packet = svg.querySelector('.wm__packet');
  const narration = root.querySelector('[data-walk-narration]');
  const logList = root.querySelector('[data-walk-log]');
  const nOut = root.querySelector('[data-walk-n]');
  const prev = root.querySelector('[data-walk-prev]');
  const next = root.querySelector('[data-walk-next]');
  const motionStill = () => document.documentElement.dataset.motion === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = { at: 0, cloud: 'off', fail: 'none', approved: false };
  const Q = '“Which loan files this week are missing a signed income form?”';
  const PASSAGES = [
    ['File 2417', 'income form, page 3', 'not signed'],
    ['File 2420', 'income form, page 1', 'signed'],
    ['File 2432', 'income form', 'not in the file']
  ];

  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const passages = () => `<ul class="walk__docs">${PASSAGES.map(([f, where, what]) => `<li><span>${f}</span> ${esc(where)} · <em>${esc(what)}</em></li>`).join('')}</ul>`;

  // One step = what lights up, where the packet travels, what the panel says, what the log records.
  function step(i) {
    const cloud = state.cloud === 'on', fail = state.fail;
    const stopped = cloud && fail === 'guard';
    switch (i) {
      case 0: return { lit: ['person'], path: ['wm-ask'], title: 'Ask',
        html: `<p>Someone in your office asks a question in plain words: <q>${Q.slice(1, -1)}</q></p><p>It arrives on your network, not in a personal cloud account.</p>`,
        log: 'Question received from a signed-in person' };
      case 1: return { lit: ['records', 'reader'], path: ['wm-docs'], title: 'Find',
        html: `<p>The private reader searches your own records (email, files, books) on your machines and pulls the passages that answer it:</p>${passages()}`,
        log: '3 passages found in your records' };
      case 2: return fail === 'machine'
        ? { lit: ['model'], warn: ['model'], flag: ['model', 'STANDBY MODEL · WORK QUEUED'], path: ['wm-read'], title: 'Read · the AI machine is down',
          html: '<p>The AI machine is down. A standby model takes over, and work queues instead of failing.</p><p>No document leaves the building while it does.</p>',
          log: 'Primary model offline → standby model; work queued, then read locally' }
        : { lit: ['model'], path: ['wm-read'], title: 'Read',
          html: '<p>A private model on hardware you own reads those passages. No document leaves the building.</p>',
          log: 'Passages read on your own model' };
      case 3:
        if (!cloud) return { lit: ['model'], path: [], title: 'Plan · fully local',
          html: '<p>Fully local: the reply is planned on your own model, with no cloud at all. Nothing crosses the boundary.</p>',
          log: 'No cloud call (fully local)' };
        if (fail === 'internet') return { lit: ['guard'], warn: ['cloud'], flag: ['guard', 'QUEUED · NO FALLBACK'], path: ['wm-guard'], title: 'Plan · the internet drops',
          html: '<p>The internet drops. The planning call waits in a queue and resumes when the line is back.</p><p>Nothing falls back to another cloud service.</p>',
          log: 'Frontier model unreachable → call queued; no fallback service used' };
        if (fail === 'guard') return { lit: ['guard'], warn: ['guard'], cut: true, flag: ['guard', 'STOPPED · NOTHING SENT'], path: ['wm-guard'], title: 'Plan · a safety check fails',
          html: '<p>The leak guard finds something it cannot remove safely, so the system stops rather than send anything out.</p><p>The person who asked is told why. Nothing was sent.</p>',
          log: 'Leak guard blocked the call; nothing sent' };
        return { lit: ['guard', 'cloud'], path: ['wm-guard', 'wm-cloud'], title: 'Plan · with a frontier model',
          html: `<p>The leak guard checks the call first. The frontier model you chose sees a summary only, never a document, a client name or an account number:</p><p class="walk__summary"><span>Sent</span> 2 of 3 files lack a signed income form. <span class="walk__redact">[file numbers and names removed]</span></p>`,
          log: 'Leak guard: names and file numbers removed; summary sent to the frontier model' };
      case 4: return stopped
        ? { lit: ['person'], warn: ['guard'], cut: true, flag: ['guard', 'STOPPED · NOTHING SENT'], path: [], title: 'Draft · stopped',
          html: '<p>No draft was made from the blocked call. The person sees that the safety check stopped it, and why.</p>', log: 'Draft withheld after the blocked call' }
        : { lit: ['person'], path: ['wm-draft'], title: 'Draft',
          html: '<p>A draft answer comes back to the person who asked, and every figure cites its document and page:</p><blockquote class="walk__draft"><p>Two files are missing a signed income form: File 2417 <cite>(income form, page 3)</cite> and File 2432 <cite>(no income form in the file)</cite>.</p></blockquote>',
          log: 'Draft created with 2 citations' };
      case 5: return stopped
        ? { lit: ['person'], warn: ['guard'], cut: true, path: [], title: 'Approve · nothing to approve', html: '<p>Nothing was drafted, so nothing waits for approval, and nothing leaves.</p>', log: 'No approval needed; nothing left the building' }
        : { lit: ['person'], path: [], title: 'Approve', approve: true,
          html: `<p>Every draft waits for a person. Nothing leaves without someone signing off.</p>${state.approved ? '<p class="walk__ok">Approved by you.</p>' : '<button class="button" type="button" data-walk-approve>Approve the draft</button>'}`,
          log: state.approved ? 'Draft approved by a person' : null };
      default: return { lit: ['log'], path: ['wm-log'], title: 'Log',
        html: '<p>Every question, draft and approval is logged on your machines, for review. The log for this walkthrough is below.</p>',
        log: 'Log kept on your machines' };
    }
  }

  // Packet travel along the step's paths (transform/opacity only; jumps when motion is paused).
  let anim = 0;
  function travel(ids) {
    cancelAnimationFrame(anim);
    const paths = ids.map((id) => svg.getElementById(id)).filter(Boolean);
    packet.classList.toggle('is-idle', !paths.length);
    if (!paths.length) return;
    const total = paths.reduce((a, p) => a + p.getTotalLength(), 0);
    const place = (d) => {
      let rest = d;
      for (const p of paths) {
        const L = p.getTotalLength();
        if (rest <= L) { const pt = p.getPointAtLength(rest); packet.setAttribute('cx', pt.x); packet.setAttribute('cy', pt.y); return; }
        rest -= L;
      }
    };
    if (motionStill()) { place(total); return; }
    const dur = 360 + total * 1.6, t0 = performance.now();
    const tick = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      place(total * (1 - Math.pow(1 - k, 3)));
      if (k < 1) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }

  function render(focusNarration) {
    const s = step(state.at);
    nOut.textContent = String(state.at + 1);
    narration.innerHTML = `<h3>${esc(s.title)}</h3>${s.html}`;
    svg.querySelectorAll('[data-node]').forEach((n) => {
      n.classList.toggle('is-lit', s.lit.includes(n.dataset.node));
      n.classList.toggle('is-warn', (s.warn || []).includes(n.dataset.node));
    });
    svg.querySelectorAll('.wm__links path').forEach((p) => p.classList.toggle('is-on', s.path.includes(p.id)));
    // failure: a flag on the node it happened to, and a severed outbound link when nothing may leave
    root.classList.toggle('walk--cut', !!s.cut);
    const flag = svg.querySelector('.wm__flag');
    if (s.flag) {
      const node = svg.querySelector(`[data-node="${s.flag[0]}"]`);
      const box = node.getBBox();
      const m = node.transform.baseVal.consolidate()?.matrix;
      const x = box.x + box.width / 2 + (m ? m.e : 0), y = box.y + (m ? m.f : 0) - 30;
      const t = flag.querySelector('text');
      t.textContent = s.flag[1];
      const w = t.getComputedTextLength() + 16;
      flag.querySelector('rect').setAttribute('width', w);
      flag.setAttribute('transform', `translate(${Math.max(4, Math.min(x - w / 2, parseFloat(svg.getAttribute('viewBox').split(' ')[2]) - w - 4))} ${Math.max(4, y)})`);
      flag.classList.add('is-on');
    } else flag.classList.remove('is-on');
    root.classList.toggle('walk--cloud', state.cloud === 'on');
    travel(s.path);
    // log: every step up to here, in order
    const entries = [];
    for (let i = 0; i <= state.at; i++) { const e = step(i).log; if (e) entries.push([i, e]); }
    logList.innerHTML = entries.map(([i, e]) => `<li><span class="walk__t">Step ${i + 1}</span> ${esc(e)}</li>`).join('');
    prev.disabled = state.at === 0;
    const waiting = s.approve && !state.approved;
    next.disabled = state.at === 6 || waiting;
    next.innerHTML = state.at === 6 ? 'End of walkthrough' : (waiting ? 'Waiting for approval' : 'Next step <span aria-hidden="true">→</span>');
    const approve = narration.querySelector('[data-walk-approve]');
    approve?.addEventListener('click', () => { state.approved = true; render(); next.focus(); });
    if (focusNarration) narration.focus();
  }

  // Phones get their own diagram: the same nodes stacked tall, so labels stay readable at 360 px.
  const TALL = {
    viewBox: '0 0 360 680',
    move: { person: [-20, -90], reader: [0, -90], records: [-170, -70], model: [-140, 40], log: [-310, 50], guard: [-270, 350], cloud: [-390, 466] },
    d: { 'wm-ask': 'M98 110H228', 'wm-docs': 'M98 228L232 126', 'wm-read': 'M250 132V218', 'wm-guard': 'M250 262V450', 'wm-cloud': 'M250 520V562', 'wm-draft': 'M232 230C200 180 160 112 100 112', 'wm-log': 'M228 250L98 350' },
    frame: 'M20 76V20h56M284 20h56v56M340 414v56h-56M76 470H20v-56',
    boundary: 'M76 470H226M274 470H284',
    cut: 'M240 531l20 20M260 531l-20 20',
    zone: [34, 44], out: [34, 500], outAnchor: 'start'
  };
  const wide = {
    viewBox: svg.getAttribute('viewBox'),
    d: Object.fromEntries([...svg.querySelectorAll('.wm__links path')].map((p) => [p.id, p.getAttribute('d')])),
    frame: svg.querySelector('.wm__frame path').getAttribute('d'),
    boundary: svg.querySelector('.wm__boundary').getAttribute('d'),
    cut: svg.querySelector('.wm__cut path').getAttribute('d'),
    zone: [58, 64], out: [700, 64], outAnchor: 'end'
  };
  const narrow = matchMedia('(max-width: 39.99rem)');
  const layout = () => {
    const L = narrow.matches ? TALL : wide;
    svg.setAttribute('viewBox', L.viewBox);
    svg.querySelectorAll('[data-node]').forEach((n) => {
      const m = narrow.matches ? TALL.move[n.dataset.node] : null;
      if (m) n.setAttribute('transform', `translate(${m[0]} ${m[1]})`); else n.removeAttribute('transform');
    });
    for (const [id, d] of Object.entries(L.d)) svg.getElementById(id)?.setAttribute('d', d);
    svg.querySelector('.wm__frame path').setAttribute('d', L.frame);
    svg.querySelector('.wm__boundary').setAttribute('d', L.boundary);
    const [zone, out] = svg.querySelectorAll('.wm__zone');
    zone.setAttribute('x', L.zone[0]); zone.setAttribute('y', L.zone[1]);
    out.setAttribute('x', L.out[0]); out.setAttribute('y', L.out[1]); out.setAttribute('text-anchor', L.outAnchor);
    svg.querySelector('.wm__cut path').setAttribute('d', L.cut);
    svg.classList.toggle('walk__map--tall', narrow.matches);
  };
  layout();
  narrow.addEventListener('change', () => { layout(); render(); });

  // enhance: hide the static list, show the stepper
  root.classList.add('walk--live');
  root.querySelector('[data-walk-steps]').hidden = true;
  root.querySelector('[data-walk-live]').hidden = false;
  root.querySelector('[data-walk-controls]').hidden = false;
  root.querySelector('[data-walk-logbox]').hidden = false;
  narration.tabIndex = -1;
  // On phones the step buttons are docked over the bottom of the screen: after each step the visitor
  // takes, the diagram scrolls so the step's active node sits in the middle of the visible part.
  const reveal = () => {
    if (!narrow.matches) return;
    const lits = svg.querySelectorAll('.wm__node.is-lit');
    const lit = svg.querySelector('.wm__node.is-warn') || lits[lits.length - 1];
    if (!lit) return;
    // like a camera on the request: centre the active node between the nav (96 px) and the dock
    const r = lit.getBoundingClientRect(), dock = root.querySelector('[data-walk-live]').getBoundingClientRect().top;
    const delta = Math.round((r.top + r.bottom) / 2 - (96 + dock) / 2);
    if (Math.abs(delta) > 24) window.scrollBy({ top: delta, behavior: motionStill() ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => { state.at = Math.max(0, state.at - 1); render(); reveal(); });
  next.addEventListener('click', () => { state.at = Math.min(6, state.at + 1); render(); reveal(); });
  root.querySelectorAll('input[name="walk-cloud"]').forEach((r) => r.addEventListener('change', () => { state.cloud = r.value; state.approved = false; render(); }));
  root.querySelectorAll('input[name="walk-fail"]').forEach((r) => r.addEventListener('change', () => { state.fail = r.value; state.approved = false; render(); }));
  render();
})();
