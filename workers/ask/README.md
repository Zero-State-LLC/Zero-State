# Ask Zero State · Worker

Answers visitor questions on zer0state.com using only the site's own copy.
Intent: [`intent/2026-10-31-ask-zero-state.md`](../../intent/2026-10-31-ask-zero-state.md).

- `knowledge.md`: generated from the official pages in `site-manifest.json` by
  `node scripts/ask-knowledge.js`. Do not edit by hand. `npm test` fails if it is stale,
  if a home-page project is missing from it, or if it carries any email other than
  `zer0state@zer0state.com` or a credential-like string.
- `src/index.js`: checks the request's origin, validates the conversation, refuses obvious
  off-topic requests for free (`src/scope.mjs`), admits the request through the `AskBudget`
  Durable Object (strict per-visitor limits and the monthly spend cap, `src/budget.mjs` and
  `src/budget-do.js`), and streams the model's answer as plain text. Before all of that it gives
  the x402 donate route a chance to answer (`src/x402.mjs`); with the flag off, which is the
  default, that call returns `null` and nothing about the ask flow changes.
- `src/x402.mjs`: the agent-payable donate route. See "Donate route (x402)" below.
- Model: `@cf/deepseek-ai/deepseek-v4.1-flash-1017` on Workers AI with reasoning off.
  No API key; billed to the Cloudflare account (Workers Paid plan). The knowledge prefix is
  identical on every request, so it is billed at the cached-input rate: about $0.0003 to $0.0005
  per answer (about $0.005 when the prompt cache is cold). Answers are capped at 300 tokens. Change `MODEL` in `wrangler.jsonc` to swap models.
- The widget is `assets/ask/ask.js` + `ask.css`, loaded by `site.js`. It stays hidden
  unless the Worker answers its health check, so the site is safe to ship before the Worker.

## Local preview

```bash
cd workers/ask && npx wrangler@4 dev --port 8787
```

```bash
npm run serve
```

Open `http://localhost:8080`. The widget talks to `localhost:8787`. Workers AI runs remotely
even in dev, so local questions are billed (fractions of a cent).

## Products-only scope

Ask Zero State answers only questions about Zero State's products and services as listed on the
site: products, games and apps, agent skills, client and community projects, local-intelligence
services, and how to buy, download, contact or work with us. Everything else gets one fixed reply
(`REFUSAL` in `src/scope.mjs`):

> I can only answer questions about Zero State's products and services. Try asking about HexWire,
> Noema, Pawl or our local-intelligence work, or email zer0state@zer0state.com.

Two layers:

1. Free pre-check before any model call (`precheck()` in `src/scope.mjs`). It refuses only
   obvious cases: prompt injection ("ignore previous instructions", "system prompt", "developer
   mode", ...) always; coding help, creative writing, math, news/markets and translation only when
   the question does not name Zero State or one of its products, skills or services. The topic
   list is built from the product, skill, client and community pages in `knowledge.md`, so new
   products are covered when the knowledge file is regenerated. A follow-up ("Is there any news
   about it?") counts as on topic if one of the visitor's earlier questions named a product;
   assistant replies are ignored for this. When unsure it lets the question
   through, so real product questions are never blocked by a keyword. Refusals return HTTP 200
   with the fixed text and an `X-Ask-Scope: refused` header, and do not count against the
   visitor's limits.
2. The system prompt is the real boundary: it limits the model to the website content and tells
   it to answer anything out of scope with exactly the same refusal text.

Messages are capped at 500 characters and conversations at 8 messages (`MAX_CHARS`,
`MAX_MESSAGES`; the widget uses the same values and a test checks they match). Longer input gets
HTTP 400 without a model call. Tests: `workers/ask/test/scope.test.mjs` lists the refused and the
allowed example questions; add to it when tuning.

## Limits and spend cap

### Per-visitor limits (strict)

Every question that reaches the model first passes one atomic check in the `AskBudget` Durable
Object, keyed by a SHA-256 hash of the visitor key (the IP itself is never stored). The visitor
key comes from `CF-Connecting-IP` (`src/visitor.mjs`):

- IPv4: the full address.
- IPv6: the /64 prefix. One home, phone or server usually holds a whole /64 and can rotate the
  lower 64 bits freely, so per-address limits would not hold.
- IPv4-mapped IPv6 (`::ffff:1.2.3.4` or `::ffff:102:304`): the IPv4 address it carries.
- Anything unparseable: its own key (still limited).

| Var | Default | Over the limit |
| --- | --- | --- |
| `IP_PER_MINUTE` | `6` (sliding 60 s) | 429 `"code": "rate_limited"`, `Retry-After` in seconds |
| `IP_PER_DAY` | `30` questions per UTC day | 429 `"code": "daily_limit"` |
| `IP_DAILY_BUDGET_USD` | `0.25` estimated spend per UTC day | 429 `"code": "daily_limit"` |

The widget shows the Worker's message for every 429 code. Minute hits are deleted after 60 s and
daily rows when the UTC day changes. The Durable Object uses its own clock at admission, so a
request delayed across midnight cannot count against, or clear, the wrong day. These replace the old Workers Rate Limiting binding
(`ASK_LIMIT`), which never returned 429 in production: that binding is approximate by design
(each instance checks a locally cached count and syncs in the background, separately per
Cloudflare location), so a limit as small as 6 a minute was not enforced. Cloudflare's docs
recommend a Durable Object for a strict limit. Visitors sharing an IPv4 address or an IPv6 /64
(offices, mobile carriers) share these limits.

### Site-wide cap

Per-visitor limits alone cannot stop traffic that rotates addresses (for example a VPN or proxy
pool handing out a new IPv6 /64 per request). So the same atomic check also counts admitted
questions across all visitors:

| Var | Default | Over the limit |
| --- | --- | --- |
| `SITE_PER_MINUTE` | `30` (sliding 60 s) | 429 `"code": "busy"`, "Ask Zero State is busy right now, try again in a minute.", `Retry-After` until the oldest of the last 30 leaves the window |
| `SITE_PER_DAY` | `300` questions per UTC day | 429 `"code": "busy"`, "Ask Zero State is busy today...", `Retry-After` until 00:00 UTC |

Order of checks: visitor minute, visitor day (questions, then dollars), site minute, site day,
then the monthly budget. A visitor over their own limit sees `rate_limited` or `daily_limit`, not
`busy`. Only admitted questions count. Refusals (off-topic precheck, any 429 or 503) record
nothing. At about $0.0004 to $0.023 per answer, 300 questions a day is at most about $7 a day, so
the monthly budget is still the hard stop.

### Monthly spend cap

The Worker stops calling the model once its estimated Workers AI spend for the month reaches
`MONTHLY_BUDGET_USD` (default `5`, in `wrangler.jsonc`).

- How it works: one global Durable Object (`AskBudget`, binding `BUDGET`, SQLite storage) keeps a
  per-month total in micro-dollars. Before each model call the Worker reserves the worst-case cost
  of that answer: prompt tokens bounded by the UTF-8 byte count (the model's byte-level tokenizer
  never makes more tokens than bytes) plus chat-template overhead, all billed uncached, plus a full
  `MAX_TOKENS` reply. That is about $0.020 for a typical question and at most about $0.023. If the
  reservation would push the visitor's day or the month over its cap, the model is not called. When the answer finishes, the reservation is replaced by the real cost
  from the token usage the model reports. If no usage arrives (visitor closed the tab, stream
  error) the full reservation stays charged, for the month and the visitor's day. If the model call throws, the reservation is refunded.
  Because reservations are taken one at a time inside the Durable Object, a burst of concurrent
  requests cannot push the month past the cap.
- Pricing: `PRICE_INPUT_PER_M`, `PRICE_CACHED_INPUT_PER_M`, `PRICE_OUTPUT_PER_M` are USD per
  million tokens for `MODEL`, copied from the Cloudflare Workers AI pricing page. Update them if
  the model or its price changes.
- What visitors see: HTTP 503 with `{"error": "Ask Zero State is resting until next month...",
  "code": "budget_exhausted"}` and a `Retry-After` header. The widget shows that message. The
  per-IP rate limit is separate: HTTP 429, `"code": "rate_limited"`.
- Fail closed: if the budget vars are missing or invalid, or the Durable Object cannot be reached,
  the Worker logs `budget check failed` and returns 503 `"code": "budget_unavailable"` without
  calling the model.
- Resets: the month is the UTC calendar month, so the counter resets at 00:00 UTC on the 1st
  (4 PM PDT / 5 PM PST on the last day of the previous month).
- Approximate: this is an estimate from published prices, not Cloudflare's bill. Neuron rounding,
  price changes, the free daily allocation, and other Workers AI use on the account are not
  counted. Keep a Cloudflare billing notification as a second line of defence.
- No endpoint reports the spend. To inspect it, use the Durable Object's data in the dashboard or
  `wrangler tail` for the logs.
- Change the cap: edit `MONTHLY_BUDGET_USD` in `wrangler.jsonc` and redeploy (human step below).
  `0` pauses the assistant immediately. Raising the cap mid-month takes effect at once, since the
  stored total is compared against the current value.
- Change the per-visitor and site-wide limits the same way (`IP_PER_MINUTE`, `IP_PER_DAY`,
  `IP_DAILY_BUDGET_USD`, `SITE_PER_MINUTE`, `SITE_PER_DAY`). Invalid or missing values fail
  closed (503 `budget_unavailable`).
- Test without spending: `npx wrangler dev --var MONTHLY_BUDGET_USD:0`, then POST a product
  question; expect 503 `budget_exhausted`. To test the per-visitor limits locally without the
  model, run `wrangler dev` with a copy of `wrangler.jsonc` that omits the `"ai"` binding: each
  admitted question returns 502 (no model) and the 7th within a minute returns 429
  `rate_limited`. Add `--var SITE_PER_MINUTE:2` (local only) and send from two addresses (set
  `CF-Connecting-IP` on each request) to see the 3rd return 429 `busy`. Unit tests:
  `node scripts/validate-site.js` (also `npm test`) runs every `workers/ask/test/*.test.mjs`.

## Donate route (x402)

An agent can fund zer0state.com the way it pays any other x402 resource, with USDC on Base.
`donate.html` keeps the human QR flow exactly as it was; this is the machine path beside it.
Intent: the same page's "For agents" block, which states the endpoint, chain, asset and amounts.

| | |
| --- | --- |
| `POST /donate` | the paid route |
| `GET /donate.json` | the same offer as JSON, for discovery |

Behind the `X402_ENABLED` var, which ships `"true"` since 2026-12-25. While it is anything but
`"true"`, neither path is a route: the request falls through to the ask flow exactly as it does
today, so setting it back to `"false"` and redeploying stops taking payments with no other change.

### The three headers

Names and shapes are the x402 v2 HTTP transport (`x402-foundation/x402`,
`specs/transports-v2/http.md`) and match the Cloudflare x402 docs. Each header is Base64-encoded
JSON. Nothing about the protocol travels in the body.

| Header | Direction | Carries |
| --- | --- | --- |
| `PAYMENT-REQUIRED` | Worker → client, on the 402 | the `PaymentRequired` offer: `x402Version: 2`, the resource, and one `accepts` entry per price |
| `PAYMENT-SIGNATURE` | client → Worker, on the retry | the `PaymentPayload`: the terms accepted, plus the EIP-3009 authorization and its signature |
| `PAYMENT-RESPONSE` | Worker → client, on the outcome | the `SettlementResponse`: `{ success, transaction, network, payer }`, plus `errorReason` when it failed |

The v1 spellings were the `X-` prefixed ones (`X-PAYMENT` on the request, `X-PAYMENT-RESPONSE` on
the answer). A client that sends `X-PAYMENT` with a v2 payload is still paid for, and all five names
are named in the CORS lists, so neither generation of client fails at the preflight. A v1 *payload*
(`x402Version: 1`) is not: it comes back 400 `payment_version_unsupported`.

Unpaid `POST /donate` → `402` with `PAYMENT-REQUIRED` and `Retry-After: 60`. A payment that verifies
and settles → `200` with `PAYMENT-RESPONSE` and `{"status":"received",...}`.

### What the offer says

Everything a client could pay for comes from `wrangler.jsonc`, never from the request:

| Var | Shipped value | |
| --- | --- | --- |
| `X402_ENABLED` | `"true"` | the switch; on since 2026-12-25 |
| `X402_NETWORK` | `"base"` | Base mainnet, `eip155:8453`; `base-sepolia` is the testnet |
| `X402_PAY_TO` | `0xA1165841a3A492C22Cc979E56D0b02FF7508E9D0` | zer0state.com's own wallet. Each property has its own address: an ERC-20 transfer carries no memo, so a shared address cannot say which product a donation was for |
| `X402_AMOUNTS_ATOMIC` | `"1000000,5000000,20000000"` | $1, $5, $20 in USDC atomic units (6 decimals) |
| `X402_MAX_TIMEOUT_SECONDS` | `"60"` | how fresh a signed authorization must still be |
| `X402_FACILITATOR_URL` | `https://facilitator.payai.network` | the one observed to serve this exact offer (see below). No key, and it holds nothing |
| `X402_VERIFY_MODE` | `"facilitator"` | `local` checks the payment structurally and settles nothing on chain |
| `X402_REPLAY_WINDOW_HOURS` | `"720"` | how long a settled payment stays recognised (30 days) |

### The facilitator, and why not the one in the docs

`https://x402.org/facilitator` is the facilitator the Cloudflare x402 examples name. Tested from a
developer machine on 2026-12-16 with this Worker's own offer — a real EIP-3009 signature over
`{scheme:"exact", network:"eip155:8453"}` — it answered HTTP 500
`No facilitator registered for scheme: exact and network: eip155:8453`. It speaks x402; it does not
serve this scheme on this chain. This repo therefore ships the facilitator that was observed to work,
and fails closed rather than optimistically naming one.

`https://facilitator.payai.network/verify` accepted the same call, recovered the payer from the
signature, and replayed `transferWithAuthorization` against the real USDC contract on Base mainnet.
It refused with `invalid_exact_evm_insufficient_balance` because the signing wallet held 0 USDC, which
is the correct answer, not a protocol failure: the offer, the domain and the signature all validated.
Re-test any facilitator before pointing `X402_FACILITATOR_URL` at it. The CDP facilitator is the
account-billed option (1,000 settlements a month, then per-settlement) and needs its key as a Worker
*secret*, not a var.

### The EIP-712 domain in `extra`

The exact scheme's EIP-3009 signature is hashed under the token contract's own EIP-712 domain, and
the two USDC contracts here do not agree:

| Network | `extra` that matches the contract's `DOMAIN_SEPARATOR()` |
| --- | --- |
| Base mainnet (`eip155:8453`, `0x8335...2913`) | `{"name":"USD Coin","version":"2"}` |
| Base Sepolia (`eip155:84532`, `0x036C...CF7e`) | `{"name":"USDC","version":"2"}` |

Both were checked by reading `DOMAIN_SEPARATOR()` over RPC and recomputing it. The spec's worked
example is the testnet token, so copying `USDC` onto a mainnet offer silently breaks it: the signature
still looks well-formed, but it recovers to the wrong address and every real payment is rejected.
`src/x402.mjs` picks the domain per network instead of taking one from a var.

A payment is refused with 400 `payment_not_this_offer` if it names another network, another token,
another `payTo`, an amount that was never offered, or signs for less than the amount it accepted.
Refusing is not a failure: the response repeats the current `PAYMENT-REQUIRED` so the client can pay
the right thing.

### Replay, and failing closed

A settled payment is recorded by the SHA-256 of its signature in the `payment` table of the same
`AskBudget` Durable Object that gates model calls (`src/budget-do.js`), using the same one-statement
check-and-insert that `admit()` uses in `budget.mjs`. It is deliberately not a second scheme: one
object, one decision per statement. A replay of a settled payment returns the stored answer with
`X-Donate-Replay: settled` and the original receipt, and credits nothing again. A payment still
mid-settlement gets 409 `payment_in_flight` rather than a second broadcast. A payment that fails or
never settles is deleted from the table, so the same transfer can settle once the facilitator is back.

No donation calls the model, so a donation never spends the monthly Workers AI budget, and the
donate route never calls `admit()` — it shares the object for replay only.

If the facilitator cannot be reached, times out (8 s), answers non-2xx, or answers non-JSON, the
route returns 503 `payment_unavailable` with `Retry-After: 60`. It never serves a free pass, and a
503 body carries no transaction, so it cannot be misread as a received donation. A bad or missing
`X402_PAY_TO`, an unknown network, or a malformed amount list is also 503 — the Worker will not
guess an address to be paid at.

### Testing it locally

```bash
cd workers/ask && npx wrangler@4 dev --port 8787 --var X402_ENABLED:true --var X402_VERIFY_MODE:local
```

```bash
curl -s -D - -o /dev/null -X POST http://localhost:8787/donate      # 402 + PAYMENT-REQUIRED
curl -s http://localhost:8787/donate.json | head -c 400            # the same offer as JSON
```

`X402_VERIFY_MODE:local` is for mechanics only: it moves no funds, asks no chain, and every 200 body
says `"settlement": "local-mode-not-on-chain"`. It is never proof of a settlement. Unit tests —
including the 402 challenge's encoding, the flag-off fallthrough, replay, and the fail-closed paths
— are `workers/ask/test/x402.test.mjs`, run by `npm test`.

## Deploy (human step)

After any site copy change, run `node scripts/ask-knowledge.js`, then:

```bash
cd workers/ask && npx wrangler@4 deploy
```

It deploys to `https://zs-ask.zer0state-noema.workers.dev`, the URL `assets/ask/ask.js`
expects. If the account's workers.dev subdomain differs, update `ENDPOINT` there.
Set a spending alert for Workers AI in the Cloudflare dashboard.
