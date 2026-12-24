// Zero State · hybrid Contact modal & contact.html hub (lazy-loaded on click or on contact.html).
const EMAIL = 'zer0state@zer0state.com';
const TOPICS = [
  {
    id: 'local-ai',
    label: 'Local AI deployment',
    hint: 'Private AI on hardware you own — start with a two-week document audit or walkthrough.',
    subject: 'Local intelligence deployment',
  },
  {
    id: 'studio',
    label: 'Partnerships & studio',
    hint: 'Product collaborations, technical builds, press, or working with Zero State.',
    subject: 'Zero State — partnership & studio inquiry',
  },
  {
    id: 'support',
    label: 'App support',
    hint: 'Include the app name, device model, and iOS version for the fastest reply.',
    subject: 'Zero State — app support',
  },
];

const mailtoFor = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

async function copyEmail() {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(EMAIL); return true; } catch { /* fall through */ }
  }
  const ta = document.createElement('textarea');
  ta.value = EMAIL;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

function triggerAsk() {
  const openNow = () => {
    const btn = document.querySelector('.zsa-launcher');
    if (btn) { btn.click(); return true; }
    return false;
  };
  if (openNow()) return;
  document.dispatchEvent(new CustomEvent('zs:load-ask'));
  let tries = 0;
  const id = setInterval(() => {
    if (openNow() || ++tries > 20) clearInterval(id);
  }, 100);
}

function renderComposer(host, opts = {}) {
  let current = TOPICS[0];
  host.classList.add('zsc-composer');
  host.innerHTML = `
    <div class="zsc-topics" role="group" aria-label="Choose a topic"></div>
    <p class="zsc-hint"></p>
    <div class="zsc-actions">
      <button type="button" class="button button--solid zsc-copy">Copy ${EMAIL}</button>
      <a class="button zsc-mail" href="${mailtoFor(current.subject)}">Open email <span aria-hidden="true">→</span></a>
    </div>
    <p class="zsc-status sr-only" role="status" aria-live="polite"></p>
    <div class="zsc-bridge">
      <button type="button" class="zsc-ask">Quick question? <span>Ask Zero State →</span></button>
      ${opts.contactHref ? `<a class="text-link zsc-page" href="${opts.contactHref}">Support &amp; details <span aria-hidden="true">→</span></a>` : ''}
    </div>`;

  const topicsEl = host.querySelector('.zsc-topics');
  const hintEl = host.querySelector('.zsc-hint');
  const copyBtn = host.querySelector('.zsc-copy');
  const mailLink = host.querySelector('.zsc-mail');
  const statusEl = host.querySelector('.zsc-status');
  const askBtn = host.querySelector('.zsc-ask');

  const buttons = TOPICS.map((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zsc-topic';
    b.textContent = t.label;
    b.addEventListener('click', () => select(t));
    topicsEl.appendChild(b);
    return [t, b];
  });

  function select(topic) {
    current = topic;
    buttons.forEach(([t, b]) => {
      const on = t.id === topic.id;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-active', on);
    });
    hintEl.textContent = topic.hint;
    mailLink.href = mailtoFor(topic.subject);
  }
  select(TOPICS[0]);

  let resetTimer = 0;
  copyBtn.addEventListener('click', async () => {
    const ok = await copyEmail();
    clearTimeout(resetTimer);
    copyBtn.textContent = ok ? 'Copied zer0state@zer0state.com ✓' : EMAIL;
    statusEl.textContent = ok ? `Copied ${EMAIL} to clipboard.` : `Email address is ${EMAIL}.`;
    resetTimer = setTimeout(() => { copyBtn.textContent = `Copy ${EMAIL}`; }, 2400);
  });

  askBtn.addEventListener('click', () => {
    opts.onBeforeAsk?.();
    triggerAsk();
  });
}

let dialog = null;
let returnFocus = null;

export function openContact(trigger) {
  const contactHref = trigger?.getAttribute('href') || 'contact.html';
  if (typeof HTMLDialogElement !== 'function') {
    location.href = contactHref;
    return;
  }
  returnFocus = trigger || document.activeElement;
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'zsc-dialog';
    dialog.setAttribute('aria-labelledby', 'zsc-title');
    dialog.innerHTML = `
      <div class="zsc-shell">
        <header class="zsc-head">
          <div class="zsc-titles">
            <p class="zsc-eyebrow">Contact · Zero State</p>
            <h2 class="zsc-title" id="zsc-title">Start a conversation.</h2>
          </div>
          <button type="button" class="zsc-close" aria-label="Close contact dialog"><span aria-hidden="true">✕</span></button>
        </header>
        <div class="zsc-body"></div>
      </div>`;
    renderComposer(dialog.querySelector('.zsc-body'), {
      contactHref,
      onBeforeAsk: () => dialog.close(),
    });
    dialog.querySelector('.zsc-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { returnFocus?.focus?.(); });
    document.body.appendChild(dialog);
  } else {
    const pageLink = dialog.querySelector('.zsc-page');
    if (pageLink) pageLink.setAttribute('href', contactHref);
  }
  if (!dialog.open) dialog.showModal();
}

export function mountContactHub(root) {
  if (!root || root.dataset.contactMounted) return;
  root.dataset.contactMounted = '1';
  renderComposer(root);
}
