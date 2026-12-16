// Ask Zero State - x402 v2 donate route. Pure logic, no Cloudflare imports, so it is unit-testable
// with plain Node (workers/ask/test/x402.test.mjs), the same way budget.mjs, scope.mjs and
// visitor.mjs are. index.js wires donateRoute() in front of the ask flow.
//
// Three headers, each Base64-encoded JSON, exactly as the x402 v2 HTTP transport
// (x402-foundation/x402 specs/transports-v2/http.md) and the Cloudflare x402 docs define them:
//   PAYMENT-REQUIRED  server -> client, on the 402: what the resource costs
//   PAYMENT-SIGNATURE client -> server, on the retry: the signed payment
//   PAYMENT-RESPONSE  server -> client, on the outcome: settlement receipt
// The older v1 spellings (X-PAYMENT on the request, X-PAYMENT-RESPONSE on the answer) are still
// accepted on the way in, because many clients still send them, and are named in the CORS lists.
//
// Prices, the network, the asset and the receiving address come from wrangler vars, never from
// client input. A facilitator outage fails closed: nothing is served free.

export const X402_VERSION = 2;

// The v2 header names, plus the v1 spellings accepted on the request.
export const HEADER_REQUIRED = 'PAYMENT-REQUIRED';
export const HEADER_SIGNATURE = 'PAYMENT-SIGNATURE';
export const HEADER_RESPONSE = 'PAYMENT-RESPONSE';
const LEGACY_SIGNATURE_HEADERS = ['X-PAYMENT'];

const ROUTE = 'POST /donate';
const MAX_PAYMENT_BYTES = 16_384;
const FACILITATOR_TIMEOUT_MS = 8_000;
const RETRY_AFTER_SECONDS = '60';

// USDC per network (verified contracts), keyed by the X402_NETWORK var. `domain` is the EIP-712
// domain of that token contract, which the exact scheme's EIP-3009 signature is hashed under: the
// Base mainnet token signs as "USD Coin" version "2", Circle's testnet token as "USDC" version "2".
const NETWORKS = {
  base: {
    caip2: 'eip155:8453',
    usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    domain: { name: 'USD Coin', version: '2' },
  },
  'base-sepolia': {
    caip2: 'eip155:84532',
    usdc: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    domain: { name: 'USDC', version: '2' },
  },
};

const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const HEX_DATA = /^0x[0-9a-fA-F]+$/;
const ATOMIC = /^[0-9]+$/;

const DESCRIPTION = 'Fund zer0state.com with USDC on Base. A donation buys nothing.';
const UNAVAILABLE = 'Donations are unavailable right now. Please try again in a minute.';

// Same order of refusal as the ask flow: a short JSON body, a code, and nothing about internals.
const CHALLENGE = 'This route needs an x402 payment. Read the PAYMENT-REQUIRED header.';
const MALFORMED = 'The payment header could not be read as an x402 payment.';
const IN_FLIGHT = 'That payment is already being settled. Please try again in a minute.';

// The flag defaults off, so a deploy with no vars set behaves exactly as it does today: /donate is
// not a route and falls through to the ask flow.
export function x402Enabled(env) {
  return env.X402_ENABLED === 'true';
}

// null when the config is missing or unknown: the caller fails closed and never guesses a network,
// an asset or an address. Amounts are a comma-separated list of atomic USDC units (6 decimals).
export function donateConfig(env) {
  const known = NETWORKS[env.X402_NETWORK ?? 'base'];
  const payTo = env.X402_PAY_TO;
  if (known === undefined || typeof payTo !== 'string' || !ADDRESS.test(payTo)) return null;
  const amounts = String(env.X402_AMOUNTS_ATOMIC ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '');
  if (!amounts.length || !amounts.every((a) => ATOMIC.test(a) && BigInt(a) > 0n)) return null;
  if (new Set(amounts).size !== amounts.length) return null;
  const timeout = Number(env.X402_MAX_TIMEOUT_SECONDS ?? '60');
  if (!Number.isInteger(timeout) || timeout < 1 || timeout > 3600) return null;
  const mode = env.X402_VERIFY_MODE ?? 'facilitator';
  if (mode !== 'facilitator' && mode !== 'local') return null;
  const ttlHours = Number(env.X402_REPLAY_WINDOW_HOURS ?? '720');
  if (!Number.isInteger(ttlHours) || ttlHours < 1) return null;
  return {
    payTo,
    network: env.X402_NETWORK ?? 'base',
    caip2: known.caip2,
    asset: known.usdc,
    domain: known.domain,
    amounts,
    maxTimeoutSeconds: timeout,
    facilitatorUrl: String(env.X402_FACILITATOR_URL ?? 'https://facilitator.payai.network').replace(/\/+$/, ''),
    verifyMode: mode,
    replayWindowMs: ttlHours * 3_600_000,
  };
}

// One `accepts` entry per offered amount, so a client picks a price instead of negotiating one.
export function acceptedTerms(config, amount) {
  return {
    scheme: 'exact',
    network: config.caip2,
    amount,
    asset: config.asset,
    payTo: config.payTo,
    maxTimeoutSeconds: config.maxTimeoutSeconds,
    extra: { name: config.domain.name, version: config.domain.version },
  };
}

// The PaymentRequired object the 402 carries. `error` explains why the challenge arrived; the body
// of a 402 carries no protocol information, so everything a client needs is in the header.
export function paymentRequired(config, resourceUrl, error = 'PAYMENT-SIGNATURE header is required') {
  return {
    x402Version: X402_VERSION,
    error,
    resource: { url: resourceUrl, description: DESCRIPTION, mimeType: 'application/json' },
    accepts: config.amounts.map((amount) => acceptedTerms(config, amount)),
  };
}

// The same requirements without `error`, for the discovery path: what this route would ask for.
export function paymentOffer(config, resourceUrl) {
  const { error, ...rest } = paymentRequired(config, resourceUrl);
  return rest;
}

// Base64 of UTF-8 JSON. btoa atob alone would mangle any non-Latin-1 byte in a description.
export function encodePaymentHeader(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function decodePaymentHeader(header) {
  if (typeof header !== 'string' || header.length === 0 || header.length > MAX_PAYMENT_BYTES * 2) {
    return { ok: false, reason: 'payment_too_large' };
  }
  let json;
  try {
    const binary = atob(header.trim());
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    if (bytes.byteLength > MAX_PAYMENT_BYTES) return { ok: false, reason: 'payment_too_large' };
    json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, reason: 'payment_not_base64_json' };
  }
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, reason: 'payment_not_base64_json' };
  }
  if (!isRecord(parsed)) return { ok: false, reason: 'payment_not_base64_json' };
  if (parsed.x402Version !== X402_VERSION) return { ok: false, reason: 'payment_version_unsupported' };
  if (!isRecord(parsed.accepted)) return { ok: false, reason: 'payment_missing_accepted' };
  if (!isRecord(parsed.payload)) return { ok: false, reason: 'payment_missing_payload' };
  const signature = parsed.payload.signature;
  if (typeof signature !== 'string' || !HEX_DATA.test(signature) || signature.length < 130) {
    return { ok: false, reason: 'payment_bad_signature' };
  }
  const authorization = parsed.payload.authorization;
  if (!isRecord(authorization)) return { ok: false, reason: 'payment_missing_authorization' };
  const { from, to, value, validAfter, validBefore, nonce } = authorization;
  if (typeof from !== 'string' || !ADDRESS.test(from)) return { ok: false, reason: 'payment_bad_from' };
  if (typeof to !== 'string' || !ADDRESS.test(to)) return { ok: false, reason: 'payment_bad_to' };
  if (typeof value !== 'string' || !ATOMIC.test(value)) return { ok: false, reason: 'payment_bad_value' };
  if (typeof validAfter !== 'string' || !ATOMIC.test(validAfter)) return { ok: false, reason: 'payment_bad_valid_after' };
  if (typeof validBefore !== 'string' || !ATOMIC.test(validBefore)) return { ok: false, reason: 'payment_bad_valid_before' };
  if (typeof nonce !== 'string' || !HEX_DATA.test(nonce)) return { ok: false, reason: 'payment_bad_nonce' };
  return { ok: true, payload: parsed };
}

// The client's accepted terms must be one of the offers this Worker made, and the signed
// authorization must move at least that amount of the right token to this property's address.
// Anything else is a client that paid for something else, not a payment to refuse silently.
export function paymentMatchesConfig(payload, config, nowSeconds) {
  const accepted = payload.accepted;
  if (accepted.scheme !== 'exact') return false;
  if (accepted.network !== config.caip2) return false;
  if (accepted.asset.toLowerCase() !== config.asset.toLowerCase()) return false;
  if (accepted.payTo.toLowerCase() !== config.payTo.toLowerCase()) return false;
  if (!config.amounts.includes(accepted.amount)) return false;
  const authorization = payload.payload.authorization;
  if (authorization.to.toLowerCase() !== config.payTo.toLowerCase()) return false;
  if (BigInt(authorization.value) < BigInt(accepted.amount)) return false;
  const validAfter = Number(authorization.validAfter);
  const validBefore = Number(authorization.validBefore);
  if (!Number.isFinite(validBefore) || validBefore <= nowSeconds) return false;
  if (!Number.isFinite(validAfter) || validAfter > nowSeconds + config.maxTimeoutSeconds) return false;
  return true;
}

// The replay key: the signed transfer itself, so the same settled payment cannot be credited twice
// whoever sends it. 32 hex characters, which can never equal the Durable Object's '*site*' row.
export async function paymentKey(payload) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`zs-donate:${payload.payload.signature.toLowerCase()}`));
  return [...new Uint8Array(digest).slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Replay ledger, in the Durable Object's own tables (budget-do.js). Same shape as admit() in
// budget.mjs: one synchronous check-and-insert, so two copies of the same payment cannot both
// settle. claim is 'new' (proceed), 'replay' (a settled payment: return the stored answer) or
// 'in_flight' (a copy is mid-settlement: refuse, do not wait and do not double-charge).
export function claimPayment(store, { key, now, windowMs }) {
  store.prunePayments(now);
  const prior = store.payment(key);
  if (prior) return { action: prior.status === 'settled' ? 'replay' : 'in_flight', ...prior };
  store.insertPayment(key, 'in_flight', null, now + windowMs);
  return { action: 'new' };
}

export function finishPayment(store, { key, status, body }) {
  if (status === 'settled') store.finishPayment(key, 'settled', body);
  else store.deletePayment(key);   // failed or never settled: a retry must be able to try again
}

// One facilitator call with a fixed budget. Any transport failure, timeout, non-2xx or non-JSON
// answer is 'unavailable', and the caller fails closed. A verified-but-refused payment is
// 'rejected': a real answer about that payment, not an outage.
async function facilitatorCall(url, config, payload, fetchImpl) {
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ x402Version: X402_VERSION, paymentPayload: payload, paymentRequirements: payload.accepted }),
      signal: AbortSignal.timeout(FACILITATOR_TIMEOUT_MS),
    });
    if (!response.ok) return { kind: 'unavailable' };
    const body = await response.json();
    if (!isRecord(body)) return { kind: 'unavailable' };
    return { kind: 'ok', body };
  } catch {
    return { kind: 'unavailable' };
  }
}

export function verifyPayment(config, payload, fetchImpl = globalThis.fetch) {
  return facilitatorCall(`${config.facilitatorUrl}/verify`, config, payload, fetchImpl);
}

export function settlePayment(config, payload, fetchImpl = globalThis.fetch) {
  return facilitatorCall(`${config.facilitatorUrl}/settle`, config, payload, fetchImpl);
}

// The SettlementResponse the PAYMENT-RESPONSE header carries, in the shape the spec fixes:
// { success, transaction, network, payer } plus errorReason when it failed.
export function settlementFrom(body, config, payer) {
  return {
    success: body.success === true,
    transaction: typeof body.transaction === 'string' ? body.transaction : '',
    network: typeof body.network === 'string' ? body.network : config.caip2,
    payer: typeof body.payer === 'string' ? body.payer : payer,
    ...(typeof body.errorReason === 'string' ? { errorReason: body.errorReason } : {}),
  };
}

// Verify, then settle, in the spec's order. null means the facilitator could not be reached at all,
// which the caller answers 503 - never free.
export async function facilitatorSettle(config, payload, log = () => {}) {
  const verify = await verifyPayment(config, payload);
  if (verify.kind === 'unavailable') {
    log('x402 facilitator verify unavailable');
    return null;
  }
  const payer = typeof verify.body.payer === 'string' ? verify.body.payer : payload.payload.authorization.from;
  if (verify.body.isValid !== true) {
    return {
      success: false,
      transaction: '',
      network: config.caip2,
      payer,
      errorReason: typeof verify.body.invalidReason === 'string' ? verify.body.invalidReason : 'payment_invalid',
    };
  }
  const settle = await settlePayment(config, payload);
  if (settle.kind === 'unavailable') {
    log('x402 facilitator settle unavailable');
    return null;
  }
  return settlementFrom(settle.body, config, payer);
}

// Local mode checks only what the Worker can check on its own: the accepted terms match an offer and
// the authorization is well-formed and in window (both checked by the caller). No funds move and no
// chain is asked. The transaction field is a stand-in and the body says mode "local", so nothing
// here can be read as proof of an on-chain settlement.
export async function localSettlement(config, payload) {
  return {
    success: true,
    transaction: `0x${await hexOf(`${payload.payload.signature}:x402-local`)}`,
    network: config.caip2,
    payer: payload.payload.authorization.from,
  };
}

// The donate surface, in front of the ask flow. Returns null when this is not the donate route or
// the flag is off, so the request continues exactly as it does today.
export async function donateRoute(request, env, ctx, deps = {}) {
  if (!x402Enabled(env)) return null;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const isDonate = path === '/donate';
  const isOffer = path === '/donate.json';
  if (!isDonate && !isOffer) return null;

  const config = donateConfig(env);
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS ?? '').split(',').includes(origin);
  // Browsers cannot read a payment header unless the response names it, and cannot send one unless
  // the preflight allows it. Neither header is CORS-safelisted.
  const cors = {
    ...(allowed ? { 'Access-Control-Allow-Origin': origin } : {}),
    ...(allowed ? { 'Access-Control-Allow-Methods': 'POST, OPTIONS' } : {}),
    ...(allowed ? { 'Access-Control-Allow-Headers': `Content-Type, ${HEADER_SIGNATURE}, X-PAYMENT` } : {}),
    ...(allowed ? { 'Access-Control-Expose-Headers': `${HEADER_REQUIRED}, ${HEADER_RESPONSE}, X-PAYMENT-RESPONSE` } : {}),
    ...(allowed ? { 'Access-Control-Max-Age': '86400' } : {}),
    Vary: 'Origin',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const resourceUrl = `${url.origin}/donate`;
  const json = (status, body, headers = {}) => Response.json(body, { status, headers: { ...cors, ...headers } });

  if (request.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: cors });
  if (config === null) return unavailable(json, cors, 'donate x402 config invalid or missing');

  if (isOffer) {
    if (request.method !== 'GET') return json(405, { error: 'method not allowed' }, { Allow: 'GET, OPTIONS' });
    return json(200, { x402Version: X402_VERSION, endpoint: resourceUrl, method: 'POST', ...paymentOffer(config, resourceUrl) });
  }
  if (request.method !== 'POST') return json(405, { error: 'method not allowed' }, { Allow: 'POST, OPTIONS' });

  const raw = headerValue(request, HEADER_SIGNATURE) ?? LEGACY_SIGNATURE_HEADERS.map((h) => headerValue(request, h)).find((v) => v !== undefined);
  const required = encodePaymentHeader(paymentRequired(config, resourceUrl));
  if (raw === undefined) return json(402, { error: CHALLENGE, code: 'payment_required' }, { [HEADER_REQUIRED]: required, 'Retry-After': RETRY_AFTER_SECONDS });

  const decoded = await decodePaymentHeader(raw);
  if (!decoded.ok) return json(400, { error: MALFORMED, code: decoded.reason });
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!paymentMatchesConfig(decoded.payload, config, nowSeconds)) {
    return json(400, { error: MALFORMED, code: 'payment_not_this_offer' }, { [HEADER_REQUIRED]: required, 'Retry-After': RETRY_AFTER_SECONDS });
  }
  if (request.method === 'POST' && !ctx?.waitUntil) return unavailable(json, cors, 'donate ledger unavailable');

  const payload = decoded.payload;
  const key = await paymentKey(payload);
  // The same AskBudget Durable Object that gates model calls owns this, so replay protection is one
  // ledger and not a second one. No model runs, so a donation never spends the ask budget.
  let ledger;
  try {
    ledger = env.BUDGET.get(env.BUDGET.idFromName('global'));
    const claim = await ledger.claimPayment({ key, now: Date.now(), windowMs: config.replayWindowMs });
    if (claim.action === 'replay') {
      const body = claim.body ?? {};
      const headers = { 'X-Donate-Replay': 'settled' };
      if (typeof body.receipt === 'string') headers[HEADER_RESPONSE] = body.receipt;
      return json(claim.status_code ?? 200, { ...body.body, replay: true }, headers);
    }
    if (claim.action === 'in_flight') return json(409, { error: IN_FLIGHT, code: 'payment_in_flight' }, { 'Retry-After': RETRY_AFTER_SECONDS });
  } catch (err) {
    return unavailable(json, cors, `donate ledger failed: ${String(err)}`);
  }

  const log = (message) => console.error(`${message} route=${ROUTE} mode=${config.verifyMode}`);
  const settle = config.verifyMode === 'local' ? await localSettlement(config, payload) : await facilitatorSettle(config, payload, log);
  if (settle === null) {
    ctx.waitUntil(ledger.finishPayment({ key, status: 'failed', body: null }).catch(() => {}));
    return unavailable(json, cors, 'x402 facilitator unavailable');
  }
  const receipt = encodePaymentHeader(settlementFrom(settle, config, settle.payer));
  if (!settle.success) {
    ctx.waitUntil(ledger.finishPayment({ key, status: 'failed', body: null }).catch(() => {}));
    return json(402, { error: `The payment was not accepted (${settle.errorReason ?? 'rejected'}).`, code: settle.errorReason ?? 'payment_failed' }, { [HEADER_REQUIRED]: required, [HEADER_RESPONSE]: receipt, 'Retry-After': RETRY_AFTER_SECONDS });
  }

  const body = {
    status: 'received',
    network: settle.network,
    amount: payload.accepted.amount,
    token: 'USDC',
    transaction: settle.transaction,
    mode: config.verifyMode,
    ...(config.verifyMode === 'local' ? { settlement: 'local-mode-not-on-chain' } : {}),
  };
  ctx.waitUntil(ledger.finishPayment({ key, status: 'settled', body: { status: 200, body, receipt } }).catch((err) => log(`donate ledger finish failed: ${String(err)}`)));
  return json(200, body, { [HEADER_RESPONSE]: receipt });
}

function headerValue(request, name) {
  const value = request.headers.get(name);
  return value === null || value.trim() === '' ? undefined : value;
}

function unavailable(json, cors, log) {
  console.error(`donate payment unavailable ${log}`);
  return json(503, { error: UNAVAILABLE, code: 'payment_unavailable' }, { 'Retry-After': RETRY_AFTER_SECONDS });
}

async function hexOf(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
