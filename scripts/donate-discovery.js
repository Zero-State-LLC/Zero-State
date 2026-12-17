// Generates the committed `donate.json` at the site root: x402 discovery for agents.
//
// Why a committed file instead of a live route: zer0state.com is deployed with GitHub's
// deploy-pages (see .github/workflows/pages.yml), not Cloudflare Pages, so there is no
// Functions runtime on this origin to answer /donate.json. The paid route itself lives on the
// zs-ask Worker. Publishing the offer as a same-origin file means an agent can discover the
// terms at https://zer0state.com/donate.json without us holding Cloudflare zone access, and the
// `endpoint` then points at the Worker that actually accepts payment.
//
// Drift is the real risk with a published copy of a server's own offer, so this file is generated
// from the Worker's own config through the Worker's own code path (paymentOffer), never hand
// written, and test/x402.test.mjs fails CI if the committed copy and a fresh render disagree.
//
//   node scripts/donate-discovery.js          # rewrite donate.json
//   node scripts/donate-discovery.js --check  # exit 1 if donate.json is stale

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { donateConfig, paymentOffer, X402_VERSION } from "../workers/ask/src/x402.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "donate.json");
const WRLARGLER = join(ROOT, "workers/ask/wrangler.jsonc");

// Where the Worker that accepts the payment actually answers (workers.dev until the origin has a
// route of its own; workers/ask/README.md "Donate route (x402)" tracks the same value).
const WORKER_ORIGIN = "https://zs-ask.zer0state-noema.workers.dev";
const PUBLIC_ENDPOINT = `${WORKER_ORIGIN}/donate`;

// wrangler.jsonc is JSONC, and the vars we need are all flat strings, so read them directly rather
// than pulling a JSON5 dependency into the site build for four keys.
function varFrom(jsonc, key) {
  const match = jsonc.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)"`));
  return match ? match[1] : undefined;
}

export function render() {
  const jsonc = readFileSync(WRLARGLER, "utf8");
  const env = {
    X402_NETWORK: varFrom(jsonc, "X402_NETWORK"),
    X402_PAY_TO: varFrom(jsonc, "X402_PAY_TO"),
    X402_AMOUNTS_ATOMIC: varFrom(jsonc, "X402_AMOUNTS_ATOMIC"),
    X402_MAX_TIMEOUT_SECONDS: varFrom(jsonc, "X402_MAX_TIMEOUT_SECONDS"),
  };
  const config = donateConfig(env);
  if (config === null) {
    throw new Error(`donate.json: workers/ask/wrangler.jsonc carries an unusable x402 config: ${JSON.stringify(env)}`);
  }
  const offer = paymentOffer(config, PUBLIC_ENDPOINT);
  return `${JSON.stringify(
    {
      x402Version: X402_VERSION,
      endpoint: PUBLIC_ENDPOINT,
      method: "POST",
      resource: offer.resource,
      accepts: offer.accepts,
      // What the route would return in the PAYMENT-REQUIRED header when a request arrives unpaid.
      headers: { challenge: "PAYMENT-REQUIRED", payment: "PAYMENT-SIGNATURE", receipt: "PAYMENT-RESPONSE" },
      discovery: "https://zer0state.com/donate.json",
      note: "A donation buys nothing: no quota, no priority, no moderation waiver, no write access.",
    },
    null,
    2,
  )}\n`;
}

// Run directly (`node scripts/donate-discovery.js`) but stay importable from the test suite.
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  const current = render();
  const committed = (() => {
    try {
      return readFileSync(OUT, "utf8");
    } catch {
      return "";
    }
  })();
  if (process.argv.includes("--check")) {
    if (committed !== current) {
      console.error("donate.json is stale. Run: node scripts/donate-discovery.js");
      process.exit(1);
    }
    console.log("donate.json matches workers/ask/wrangler.jsonc");
  } else if (committed !== current) {
    writeFileSync(OUT, current);
    console.log(`wrote donate.json (${current.length} bytes)`);
  } else {
    console.log("donate.json already current");
  }
}
