// Unit tests for the x402 donate route (workers/ask/src/x402.mjs). Run:
// node --test workers/ask/test/x402.test.mjs (also run by scripts/validate-site.js, so the Pawl
// gate runs them). These are local-mode tests: no facilitator is called and nothing settles on
// chain. The one exception is the suite that stubs fetch, which checks the Worker's reading of a
// facilitator answer it was handed, not a settlement.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { render as renderDiscovery } from '../../../scripts/donate-discovery.js';
import {
  claimPayment,
  decodePaymentHeader,
  donateConfig,
  donateRoute,
  encodePaymentHeader,
  finishPayment,
  paymentMatchesConfig,
  paymentRequired,
  x402Enabled,
} from '../src/x402.mjs';

// zer0state.com's own wallet and Base mainnet USDC, both verified against the property's donate
// page. A test that hardcodes them fails if either address is ever edited on only one side.
const PAY_TO = '0xA1165841a3A492C22Cc979E56D0b02FF7508E9D0';
const USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const AMOUNTS = ['1000000', '5000000', '20000000'];
const PAYER = '0x857b06519E91e3A54538791bDbb0E22373e36b66';

function env(overrides = {}) {
  return {
    ALLOWED_ORIGINS: 'https://zer0state.com,http://localhost:8080',
    X402_ENABLED: 'true',
    X402_NETWORK: 'base',
    X402_PAY_TO: PAY_TO,
    X402_AMOUNTS_ATOMIC: AMOUNTS.join(','),
    X402_VERIFY_MODE: 'local',
    // Pinned so the fail-closed test names a URL this suite controls rather than
    // whatever the shipped default happens to be today.
    X402_FACILITATOR_URL: 'https://facilitator.test',
    ...overrides,
  };
}

// The same claim/finish logic the AskBudget Durable Object runs (budget-do.js calls these exact
// functions), over a Map instead of the DO's SQLite, so replay is tested and not mocked away.
function ledger() {
  const rows = new Map();
  const store = {
    payment: (key) => rows.get(key) ?? null,
    insertPayment: (key, status, body, expires) => rows.set(key, { status, status_code: null, body, expires }),
    finishPayment: (key, status, body) => rows.set(key, { status, status_code: body?.status ?? 200, body, expires: 0 }),
    deletePayment: (key) => rows.delete(key),
    prunePayments: (now) => {
      for (const [key, row] of rows) if (row.expires > 0 && row.expires <= now) rows.delete(key);
    },
  };
  const stub = {
    async claimPayment({ key, windowMs }) {
      return claimPayment(store, { key, now: Date.now(), windowMs });
    },
    async finishPayment(request) {
      finishPayment(store, request);
    },
  };
  return { rows, budget: { idFromName: (name) => name, get: () => stub } };
}

function context() {
  const jobs = [];
  return { jobs, waitUntil: (promise) => jobs.push(Promise.resolve(promise)) };
}

async function settleJobs(ctx) {
  await Promise.all(ctx.jobs);
  ctx.jobs.length = 0;
}

// A signed payment the way an x402 v2 client sends one: the accepted terms echoed back, the
// EIP-3009 authorization under payload.
function signedPayment({ amount = '5000000', network = 'eip155:8453', asset = USDC_BASE, to = PAY_TO, value, seconds = 0 } = {}) {
  const now = Math.floor(Date.now() / 1000) + seconds;
  return {
    x402Version: 2,
    accepted: { scheme: 'exact', network, amount, asset, payTo: to, maxTimeoutSeconds: 60, extra: { name: 'USD Coin', version: '2' } },
    payload: {
      // The signature is the replay key, so it varies with the amount: two donations of two
      // different sizes are two different transfers, not one replay.
      signature: `0x${amount}${'ab'.repeat(63)}`,
      authorization: { from: PAYER, to, value: value ?? amount, validAfter: String(now - 30), validBefore: String(now + 300), nonce: `0x${'cd'.repeat(32)}` },
    },
  };
}

function encode(value) {
  return encodePaymentHeader(value);
}

function decode(header) {
  return JSON.parse(Buffer.from(header, 'base64').toString('utf8'));
}

function post({ path = '/donate', headers = {}, method = 'POST', body = null, overrides = {} } = {}) {
  const { budget } = ledger();
  const e = env(overrides);
  const ctx = context();
  const request = new Request(`https://zs-ask.zer0state-noema.workers.dev${path}`, { method, headers, body });
  return { result: donateRoute(request, { ...e, BUDGET: budget }, ctx), env: e, ctx, budget };
}

// --- (a) unpaid -> 402 with a decodable, correctly-encoded challenge --------------------------

test('an unpaid POST /donate returns 402 with the x402 v2 challenge header', async () => {
  const { result } = post();
  const response = await result;
  assert.equal(response.status, 402);
  const header = response.headers.get('PAYMENT-REQUIRED');
  assert.ok(header, 'the challenge must be in PAYMENT-REQUIRED, the v2 header name');
  assert.equal(response.headers.get('X-PAYMENT-REQUIRED'), null, 'the v1 name is not what v2 clients read');
  // Base64 of UTF-8 JSON, and it survives a round trip through the exact bytes we sent.
  assert.match(header, /^[A-Za-z0-9+/]+={0,2}$/);
  const challenge = decode(header);
  assert.equal(challenge.x402Version, 2);
  assert.equal(challenge.error, 'PAYMENT-SIGNATURE header is required');
  assert.equal(challenge.resource.url, 'https://zs-ask.zer0state-noema.workers.dev/donate');
  assert.equal(challenge.resource.mimeType, 'application/json');
  assert.deepEqual(encodePaymentHeader(challenge), header);
});

test('the challenge names Base, this property\'s USDC, its address and the three amounts', async () => {
  const { result } = post();
  const challenge = decode((await result).headers.get('PAYMENT-REQUIRED'));
  assert.equal(challenge.accepts.length, 3);
  for (const [i, terms] of challenge.accepts.entries()) {
    assert.equal(terms.scheme, 'exact');
    assert.equal(terms.network, 'eip155:8453');
    assert.equal(terms.asset, USDC_BASE);
    assert.equal(terms.payTo, PAY_TO);
    assert.equal(terms.amount, AMOUNTS[i]);
    assert.equal(terms.maxTimeoutSeconds, 60);
    // The exact scheme signs the EIP-3009 authorization under the token's own EIP-712 domain.
    assert.deepEqual(terms.extra, { name: 'USD Coin', version: '2' });
  }
  assert.deepEqual(challenge.accepts.map((t) => t.amount), ['1000000', '5000000', '20000000']);
});

test('the 402 is not cached and tells a browser which payment headers it may read', async () => {
  const { result } = post({ headers: { Origin: 'https://zer0state.com' } });
  const response = await result;
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://zer0state.com');
  const exposed = response.headers.get('Access-Control-Expose-Headers');
  assert.match(exposed, /PAYMENT-REQUIRED/);
  assert.match(exposed, /PAYMENT-RESPONSE/);
  assert.match(response.headers.get('Access-Control-Allow-Headers'), /PAYMENT-SIGNATURE/);
  assert.equal(response.headers.get('Retry-After'), '60');
});

test('GET /donate.json publishes the same offer without the challenge error', async () => {
  const { result } = post({ path: '/donate.json', method: 'GET' });
  const response = await result;
  assert.equal(response.status, 200);
  const offer = await response.json();
  assert.equal(offer.error, undefined);
  assert.equal(offer.x402Version, 2);
  assert.equal(offer.network, undefined);
  assert.deepEqual(offer.accepts.map((t) => t.amount), AMOUNTS);
  assert.equal(offer.accepts[0].network, 'eip155:8453');
});

// --- (b) valid payment -> 2xx -------------------------------------------------------------------

test('a valid payment for the offered terms returns 200 with a decodable receipt', async () => {
  const { result } = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment()) } });
  const response = await result;
  assert.equal(response.status, 200, 'local mode must still answer 2xx for a well-formed payment');
  const body = await response.json();
  assert.equal(body.status, 'received');
  assert.equal(body.amount, '5000000');
  assert.equal(body.network, 'eip155:8453');
  assert.equal(body.token, 'USDC');
  assert.equal(body.mode, 'local');
  // Local mode never passes itself off as settled on chain.
  assert.equal(body.settlement, 'local-mode-not-on-chain');
  const receipt = decode(response.headers.get('PAYMENT-RESPONSE'));
  assert.equal(receipt.success, true);
  assert.equal(receipt.network, 'eip155:8453');
  assert.equal(receipt.payer, PAYER);
  assert.match(receipt.transaction, /^0x[0-9a-f]{64}$/);
});

test('each offered amount pays the route, and under-paying the offer does not', async () => {
  for (const amount of AMOUNTS) {
    const { result } = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment({ amount })) } });
    assert.equal((await result).status, 200, `${amount} is an offered amount`);
  }
  const { result } = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment({ amount: '5000000', value: '1000000' })) } });
  assert.equal((await result).status, 400, 'signed less than the accepted amount is not this offer');
});

// --- (c) flag off preserves today's behaviour ----------------------------------------------

test('the flag defaults off, and off it is not a route at all', async () => {
  assert.equal(x402Enabled({}), false);
  assert.equal(x402Enabled(env()), true);
  for (const [path, method] of [['/donate', 'POST'], ['/donate', 'GET'], ['/donate.json', 'GET'], ['/', 'POST']]) {
    const { result } = post({ path, method, overrides: { X402_ENABLED: 'false' } });
    assert.equal(await result, null, `${method} ${path} must fall through to the ask flow`);
  }
});

test('a deploy with no x402 vars at all behaves as it did before the route existed', async () => {
  const bare = { ALLOWED_ORIGINS: 'https://zer0state.com', BUDGET: ledger().budget };
  const request = new Request('https://zs-ask.zer0state-noema.workers.dev/donate', { method: 'POST' });
  assert.equal(await donateRoute(request, bare, context()), null);
});

test('the index wires the route in front of the ask flow, not behind it', () => {
  const src = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
  const routed = src.indexOf('await donateRoute(request, env, ctx)');
  const originCheck = src.indexOf("env.ALLOWED_ORIGINS.split(',').includes(origin)");
  assert.ok(routed > 0, 'index.js must call donateRoute');
  assert.ok(originCheck > routed, 'the donate route answers before the ask flow rejects origins');
  assert.match(src, /if \(donate\) return donate;/);
});

// --- (d) malformed payment -> 400/402 without leaking internals -------------------------------

test('a malformed payment header is a 400 that names no internals', async () => {
  for (const value of ['not base64 at all!!', encode('a string'), encode([1, 2]), encode({ x402Version: 1 }), encode({ x402Version: 2 })]) {
    const { result } = post({ headers: { 'PAYMENT-SIGNATURE': value } });
    const response = await result;
    assert.equal(response.status, 400, JSON.stringify(value).slice(0, 40));
    const body = await response.json();
    assert.match(body.code, /^payment_/);
    assert.ok(!/atob|TypeError|undefined is not| workers\/|node:/.test(JSON.stringify(body)), 'the body leaked internals');
  }
});

test('a missing or blank payment header is the 402 challenge, not a 400', async () => {
  for (const headers of [{}, { 'PAYMENT-SIGNATURE': '   ' }]) {
    const { result } = post({ headers });
    const response = await result;
    assert.equal(response.status, 402);
    assert.equal((await response.json()).code, 'payment_required');
    assert.ok(response.headers.get('PAYMENT-REQUIRED'));
  }
});

test('payment for another network, token or wallet is refused as not this offer', async () => {
  for (const bad of [{ network: 'eip155:84532' }, { asset: '0x036CbD53842c5426634e7929541eC2318f3dCF7e' }, { to: '0x45fA1B05177bF1479c6d71f4720235BD7C479240' }]) {
    const { result } = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment(bad)) } });
    const response = await result;
    assert.equal(response.status, 400, JSON.stringify(bad));
    assert.equal((await response.json()).code, 'payment_not_this_offer');
    assert.ok(response.headers.get('PAYMENT-REQUIRED'), 'the client gets a fresh offer to pay against');
  }
});

test('an expired authorization is refused, and the only other method is 405', async () => {
  const expired = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment({ seconds: -3600 })) } });
  assert.equal((await expired.result).status, 400);
  const get = post({ method: 'GET' });
  assert.equal((await get.result).status, 405);
  assert.match((await get.result).headers.get('Allow'), /POST/);
});

test('decodePaymentHeader and paymentMatchesConfig agree on what a real client sends', async () => {
  const decoded = await decodePaymentHeader(encode(signedPayment()));
  assert.equal(decoded.ok, true);
  const config = donateConfig(env());
  assert.equal(paymentMatchesConfig(decoded.payload, config, Math.floor(Date.now() / 1000)), true);
  assert.equal(paymentMatchesConfig(decoded.payload, config, Math.floor(Date.now() / 1000) + 3600), false);
});

// --- (e) replay, fail-closed, and nothing existing regressed ---------------------------------

test('a replayed settled payment replays the answer and is not credited twice', async () => {
  const { rows, budget } = ledger();
  const e = env();
  const ctx = context();
  const call = () => donateRoute(
    new Request('https://zs-ask.zer0state-noema.workers.dev/donate', { method: 'POST', headers: { 'PAYMENT-SIGNATURE': encode(signedPayment()) } }),
    { ...e, BUDGET: budget },
    ctx,
  );
  const first = await call();
  assert.equal(first.status, 200);
  await settleJobs(ctx);
  assert.equal(rows.size, 1);

  const replay = await call();
  assert.equal(replay.status, 200, 'a replayed payment stays a success');
  assert.equal(replay.headers.get('X-Donate-Replay'), 'settled');
  const body = await replay.json();
  assert.equal(body.replay, true);
  assert.equal(body.transaction, decode(first.headers.get('PAYMENT-RESPONSE')).transaction);
  assert.equal(rows.size, 1, 'replay must not add a second credit');

  // A different transfer from the same payer is a different donation.
  const other = signedPayment({ amount: '1000000' });
  const second = await donateRoute(
    new Request('https://zs-ask.zer0state-noema.workers.dev/donate', { method: 'POST', headers: { 'PAYMENT-SIGNATURE': encode(other) } }),
    { ...e, BUDGET: budget },
    ctx,
  );
  assert.equal(second.status, 200);
  await settleJobs(ctx);
  assert.equal(rows.size, 2);
});

test('a payment already mid-settlement is refused rather than queued', () => {
  const rows = new Map([['k', { status: 'in_flight', status_code: null, body: null, expires: Date.now() + 1000 }]]);
  const store = { payment: (k) => rows.get(k) ?? null, insertPayment: () => {}, finishPayment: () => {}, deletePayment: () => {}, prunePayments: () => {} };
  assert.equal(claimPayment(store, { key: 'k', now: Date.now(), windowMs: 1000 }).action, 'in_flight');
  assert.equal(claimPayment(store, { key: 'new', now: Date.now(), windowMs: 1000 }).action, 'new');
});

test('an unreachable facilitator fails closed: 503, nothing served free, no double credit', async () => {
  const real = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), method: init.method });
    if (String(url).endsWith('/verify')) return new Response(JSON.stringify({ isValid: true, payer: PAYER }), { status: 200, headers: { 'content-type': 'application/json' } });
    throw new TypeError('facilitator down');
  };
  try {
    const { rows, budget } = ledger();
    const ctx = context();
    const e = env({ X402_VERIFY_MODE: 'facilitator' });
    const response = await donateRoute(
      new Request('https://zs-ask.zer0state-noema.workers.dev/donate', { method: 'POST', headers: { 'PAYMENT-SIGNATURE': encode(signedPayment()) } }),
      { ...e, BUDGET: budget },
      ctx,
    );
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.code, 'payment_unavailable');
    assert.equal(body.transaction, undefined, 'a 503 must not read as a received donation');
    assert.ok(response.headers.get('Retry-After'));
    assert.deepEqual(calls.map((c) => c.url), ['https://facilitator.test/verify', 'https://facilitator.test/settle']);
    // The claim is released, so the same payment can settle once the facilitator is back.
    await settleJobs(ctx);
    assert.equal(rows.size, 0);
  } finally {
    globalThis.fetch = real;
  }
});

test('a facilitator that verifies but refuses the payment returns 402 with the receipt', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const body = String(url).endsWith('/verify')
      ? { isValid: false, invalidReason: 'insufficient_balance', payer: PAYER }
      : { success: false, errorReason: 'insufficient_balance', transaction: '', network: 'eip155:8453', payer: PAYER };
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const { rows, budget } = ledger();
    const ctx = context();
    const response = await donateRoute(
      new Request('https://zs-ask.zer0state-noema.workers.dev/donate', { method: 'POST', headers: { 'PAYMENT-SIGNATURE': encode(signedPayment()) } }),
      { ...env({ X402_VERIFY_MODE: 'facilitator' }), BUDGET: budget },
      ctx,
    );
    assert.equal(response.status, 402);
    const receipt = decode(response.headers.get('PAYMENT-RESPONSE'));
    assert.equal(receipt.success, false);
    assert.equal(receipt.errorReason, 'insufficient_balance');
    await settleJobs(ctx);
    assert.equal(rows.size, 0, 'a refused payment is not kept as settled');
  } finally {
    globalThis.fetch = real;
  }
});

test('a bad config fails closed instead of guessing a network or an address', () => {
  assert.equal(donateConfig(env({ X402_PAY_TO: 'not-an-address' })), null);
  assert.equal(donateConfig(env({ X402_PAY_TO: undefined })), null);
  assert.equal(donateConfig(env({ X402_NETWORK: 'base-goerli' })), null);
  assert.equal(donateConfig(env({ X402_AMOUNTS_ATOMIC: '' })), null);
  assert.equal(donateConfig(env({ X402_AMOUNTS_ATOMIC: '5,5' })), null);
  assert.equal(donateConfig(env({ X402_AMOUNTS_ATOMIC: '0' })), null);
  assert.equal(donateConfig(env({ X402_VERIFY_MODE: 'vibes' })), null);
  const config = donateConfig(env());
  assert.equal(config.caip2, 'eip155:8453');
  assert.equal(config.asset, USDC_BASE);
  const sep = donateConfig(env({ X402_NETWORK: 'base-sepolia' }));
  assert.equal(sep.caip2, 'eip155:84532');
  assert.deepEqual(paymentRequired(config, 'https://x/donate').accepts[0].extra, { name: 'USD Coin', version: '2' });
  assert.deepEqual(sep.accepts ?? {}, {});
  assert.deepEqual(paymentRequired(sep, 'https://x/donate').accepts[0].extra, { name: 'USDC', version: '2' });
});

test('the shipped wrangler vars say on, Base mainnet, and this property\'s wallet', () => {
  const raw = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  const vars = Object.fromEntries([...raw.matchAll(/"([A-Z0-9_]+)": "([^"]*)"/g)].map((m) => [m[1], m[2]]));
  assert.equal(vars.X402_ENABLED, 'true', 'agent payments are on; flip the var and redeploy to stop them');
  assert.equal(vars.X402_NETWORK, 'base');
  assert.equal(vars.X402_PAY_TO, PAY_TO);
  assert.equal(vars.X402_AMOUNTS_ATOMIC, AMOUNTS.join(','));
  assert.equal(vars.X402_VERIFY_MODE, 'facilitator');
  // No secrets in vars. A payTo address is 40 hex characters by nature and is safe to commit, so
  // it is excluded by name; anything else that long is a key that landed where it should not.
  const { X402_PAY_TO: payToVar, ...rest } = vars;
  assert.equal(payToVar, PAY_TO);
  assert.ok(!/[0-9a-f]{40,}/i.test(JSON.stringify(rest)), 'a var other than X402_PAY_TO looks like a key');
  assert.ok(!/SECRET|API_KEY|PRIVATE_KEY|MNEMONIC/i.test(Object.keys(vars).join(' ')), 'a secret-shaped var name is set as a var, not a secret');
  // A Worker with no address to be paid at, or no price list, has no config at all: it fails closed
  // rather than defaulting to some wallet or some price, so a mis-deployed var cannot quietly change
  // what a donation means. Only the network has a default.
  assert.equal(donateConfig({}), null);
  assert.equal(donateConfig({ X402_PAY_TO: PAY_TO }), null, 'no amount list is not the same as a free one');
  const bare = donateConfig({ X402_PAY_TO: PAY_TO, X402_AMOUNTS_ATOMIC: AMOUNTS.join(',') });
  assert.equal(bare.caip2, 'eip155:8453', 'base is the default network');
  assert.equal(bare.asset, USDC_BASE);
  assert.equal(donateConfig(env()).facilitatorUrl, 'https://facilitator.test');
  assert.equal(bare.facilitatorUrl, 'https://facilitator.payai.network');
});

test('an unusable config on a live request is a 503, never a free pass', async () => {
  const { result } = post({ headers: { 'PAYMENT-SIGNATURE': encode(signedPayment()) }, overrides: { X402_PAY_TO: 'nope' } });
  const response = await result;
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'payment_unavailable');
});

test('the ask flow still answers without the donate route touching it', async () => {
  const { result } = post({ path: '/', method: 'POST' });
  assert.equal(await result, null, 'the widget posts to / and must reach the ask flow untouched');
  const health = post({ path: '/', method: 'GET' });
  assert.equal(await health.result, null);
});

test('the donate page tells agents the endpoint this code actually serves', () => {
  const html = readFileSync(new URL('../../../donate.html', import.meta.url), 'utf8');
  const agents = html.slice(html.indexOf('id="agents"'));
  assert.match(agents, /POST https:\/\/zs-ask\.zer0state-noema\.workers\.dev\/donate/);
  assert.match(agents, /PAYMENT-REQUIRED/);
  assert.match(agents, /PAYMENT-SIGNATURE/);
  assert.match(agents, /PAYMENT-RESPONSE/);
  assert.match(agents, /8453/);
  assert.match(agents, new RegExp(USDC_BASE));
  assert.match(agents, new RegExp(PAY_TO));
  for (const atoms of AMOUNTS) assert.match(agents, new RegExp(`\\b${atoms}\\b`));
});

// The published donate.json is a copy of this server's own offer, so it can rot silently and an
// agent would be quoting terms the Worker no longer serves. It is generated by
// scripts/donate-discovery.js; this test turns "regenerate it" into a CI failure instead of a slow
// surprise for the first agent that reads it.
test('the committed donate.json matches the offer this config would serve', () => {
  const published = readFileSync(new URL('../../../donate.json', import.meta.url), 'utf8');
  assert.equal(published, renderDiscovery(), 'donate.json is stale: run node scripts/donate-discovery.js');
  const doc = JSON.parse(published);
  assert.equal(doc.x402Version, 2);
  assert.equal(doc.method, 'POST');
  assert.equal(doc.discovery, 'https://zer0state.com/donate.json');
  assert.equal(doc.headers.challenge, 'PAYMENT-REQUIRED');
  assert.equal(doc.headers.payment, 'PAYMENT-SIGNATURE');
  assert.equal(doc.headers.receipt, 'PAYMENT-RESPONSE');
  assert.deepEqual(doc.accepts.map((a) => a.amount), AMOUNTS);
  for (const term of doc.accepts) {
    assert.equal(term.network, 'eip155:8453', 'published discovery must name the mainnet network');
    assert.equal(term.asset, USDC_BASE);
    assert.equal(term.payTo, PAY_TO);
    assert.deepEqual(term.extra, { name: 'USD Coin', version: '2' },
      'mainnet USDC signs over the "USD Coin" domain; testnet uses "USDC"');
  }
});
