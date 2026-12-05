# Open decisions after the redesign went live (2026-12-05)

Research for the owner's open decisions, with what was measured on https://zer0state.com and the primary sources behind each option. Each section ends with a recommendation and what it takes. Nothing here has been changed on the site; every item is the owner's call (Cloudflare and repository settings, analytics, legal copy, governance).

## 1. Google Analytics 4: keep, change, or drop

**Facts.**
- `site.js` loads GA4 (`G-VLZZK7RHW2`) on the production host only (added in #91; disclosed in `privacy.html` §2.3 and §12). Since #99 the tag loads after the page has loaded and the browser is idle.
- Measured on production (Lighthouse mobile profile, load average 8–13): `gtag.js` is 180 KB and costs 190–260 ms of script time. On Local intelligence its two long tasks after load (~160 ms and ~100 ms) account for about 210 ms of the page's blocking time.
- Cloudflare already injects its own Web Analytics beacon at the edge (seen in every production trace). It is cookieless and aggregate-only, and `privacy.html` §2.3 already discloses it.
- GA4 sets a first-party cookie (`_ga`). In the EU and UK, storing analytics cookies needs prior consent under the ePrivacy Directive art. 5(3) and the UK's PECR; GA4 in a standard setup does not meet the narrow national exemptions. Google also requires Consent Mode v2 signals for EEA, UK and Swiss users if Google's ad or audience features are used. ([cookieconfirm](https://cookieconfirm.com/guides/google-analytics-gdpr/), [cookiechimp](https://cookiechimp.com/blog/do-analytics-cookies-require-consent), [iubenda](https://www.iubenda.com/en/blog/what-is-google-consent-mode/)). The site shows no consent prompt. This is a legal question for the owner (and counsel), not a technical one.

**Options.**

| Option | Speed | Data | Consent question |
|---|---|---|---|
| A. Keep as now (after load, idle) | ~210 ms blocking on the heaviest page | every visit that stays past the first moment | open for EU/UK visitors |
| B. Load on first interaction (scroll, tap, key) | removes the lab cost | loses visits that leave without interacting, which skews bounce and engagement rates ([marketingtracer](https://www.marketingtracer.com/seo/analytics-without-core-web-vitals-impact), [mercantise](https://mercantise.com/blog/delaying-analytics-scripts-is-a-data-bug)) | still open |
| C. Drop GA4, keep Cloudflare Web Analytics | removes the 180 KB tag entirely | page views, referrers, countries and Core Web Vitals, but no GA4 events, audiences or Search Console linking | goes away (cookieless) |
| D. Move GA4 server-side via Cloudflare Zaraz | no `gtag.js` in the browser | client-side measures such as engagement time are limited; there are reports of GA4 rejecting hits from Cloudflare's servers ([Cloudflare Zaraz FAQ](https://developers.cloudflare.com/zaraz/faq/), [Cloudflare community](https://community.cloudflare.com/t/zaraz-stats-and-google-analytics-4-ga4/372020), [Google support thread](https://support.google.com/analytics/thread/428793353)) | still a cookie and still open |
| E. A or B plus a consent banner and Consent Mode v2 | adds a consent script and a banner | measured only for visitors who accept (modelled for the rest) | addressed |

**Recommendation.** If GA4 isn't used for decisions today, take **C**: it removes the slowest third-party script and the consent question in one step, and Cloudflare Web Analytics keeps counting visits. If GA4 is used, keep **A** (B trades accuracy for a lab score) and decide **E** with counsel for EU/UK visitors. **What it takes:** for C, remove the GA4 block from `site.js` and update `privacy.html` §2.3 and §12 (an agent can prepare the PR; the privacy wording is the owner's).

**Decision (2026-12-05).** The owner chose **C**: drop GA4, keep Cloudflare Web Analytics. Done in #107; the privacy wording is the owner's to approve there.

## 2. Cloudflare's 4-hour browser cache on scripts and styles

**Facts.**
- Cloudflare's default Browser Cache TTL is 4 hours on every plan. It overrides an origin's `Cache-Control` when the origin's is shorter. Setting it to **Respect Existing Headers** makes Cloudflare pass the origin's headers through ([Cloudflare: Edge and Browser Cache TTL](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/), [Set Browser Cache TTL](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/set-browser-ttl/)).
- Measured on production: pages (HTML) carry `max-age=600`, GitHub Pages' 10 minutes, passed through. Scripts, stylesheets and images carry `max-age=14400`.
- So for up to 4 hours after a deploy, a returning visitor can get **new HTML with old scripts and styles**. The site's scripts guard most mismatches (optional calls), but it's a real risk on every release, and it makes "is the fix live?" hard to answer.

**Options.** (a) Set Browser Cache TTL to *Respect Existing Headers*: assets follow GitHub Pages' 10 minutes, at the cost of a few more revalidation requests (304s), negligible at this site's size. (b) Keep long caching and give asset URLs a version (`site.js?v=…` or hashed names). That needs a build step, or a convention that `npm test` enforces.

**Recommendation.** **(a) now**, in the Cloudflare dashboard: *Caching → Configuration → Browser Cache TTL → Respect Existing Headers*. Consider (b) only if the site later gains a build step.

**Decision (2026-12-05).** The owner chose **(a)**. Browser Cache TTL for zer0state.com is now *Respect Existing Headers* (set in the dashboard at the owner's request). Checked live the same day: `site.js`, `home.css`, `field-gl.js` and `ask.js` carry `max-age=600`, as the pages do.

## 3. Cloudflare's managed robots.txt (AI content signals)

**Facts.**
- With **Bot Preference Sync** on and *Training* set to *Disallow*, Cloudflare prepends a managed block to the site's own `robots.txt`. The block has a Content Signals policy, `Content-signal: search=yes, ai-train=no, use=reference`, and `Disallow` rules for AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended, Bytespider, Amazonbot, meta-externalagent) ([Cloudflare: robots.txt setting](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)). The docs say the same *Disallow* setting also blocks AI training crawlers at the edge.
- Lighthouse fails its `robots.txt` audit on any unknown directive, so production's SEO score reads 92 instead of 100 ([Chrome: robots.txt is not valid](https://developer.chrome.com/docs/lighthouse/seo/invalid-robots-txt)). Google's crawler supports only listed fields and ignores the rest, so Google search is unaffected ([Google: How Google interprets the robots.txt specification](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)). Others report the same Lighthouse result from the same Cloudflare feature ([kalinowski.io](https://www.kalinowski.io/blog/after-the-a-record-fast-accessible-watched/), [zarrah.app](https://zarrah.app/blog/cloudflare-managed-robots-txt-broke-lighthouse)).
- `robots.txt` is voluntary: crawlers can ignore it. Only edge blocking enforces anything.

**Options.** (a) Keep as is: AI training opted out, Lighthouse SEO 92, which is cosmetic. (b) Turn off Bot Preference Sync and add the same `Disallow` lines to the repo's own `robots.txt`: Lighthouse 100 and the same voluntary signal, without the `Content-signal` line. Check in the dashboard that edge blocking stays on, because the docs describe it alongside Bot Preference Sync. (c) Allow AI training: no managed block at all.

**Recommendation.** This is a brand and stance question first: whether an AI studio wants its pages used to train models. If the opt-out matters, (a) is fine; the 92 is cosmetic. If a clean Lighthouse score matters too, (b) gives both, provided edge blocking stays on. Either way, AI *search* (answers citing the site) isn't blocked by these rules; that's worth keeping, since visibility there helps a studio selling AI work.

## 4. How agent pull requests get merged

**Facts.**
- Agent PRs are opened from the owner's GitHub account, so the owner is their author. GitHub doesn't let authors approve their own PRs, and `main` requires an approving code-owner review, so only a Partner Agents member can approve.
- Repository auto-merge is off, so the standing grant's "merge … using GitHub auto-merge" can't happen as written.
- The owner can bypass the review rule (bypass list). An agent using that bypass needs, per `AGENTS.md`, the owner's yes for each PR; the session's own permission settings now allow the command.

**Options.** (a) Keep it per PR: the owner says "merge" each time (today's practice). (b) Amend the standing grant: agents may squash-merge their **own** PRs with the owner's bypass once every required check is green, and never PRs that touch identity, legal copy or deploy settings without a yes. (c) Give agents their own GitHub identity (a machine user or GitHub App), so the owner reviews and approves as code owner, then turn auto-merge on. This is the cleanest review trail, at the cost of setting up an identity and its token.

**Recommendation.** **(c)** if reviews should mean something; **(b)** if speed matters more and CI plus the tests are the gate. Both need the owner to edit `AGENTS.md`'s standing grant (and, for (c), repository settings).

**Decision (2026-12-05).** The owner chose **(b)**: the standing grant now lets agents squash-merge their own green PRs with the owner's bypass, except identity motion, legal copy, deploy and infrastructure files and `AGENTS.md` itself (#106).

## 5. Smaller items

- **`privacy.html` §12** (listed as open in the hand-off) is already up to date: it now names GA4 and says GA4 doesn't treat Do Not Track as an opt-out. What remains is the EU/UK consent question in §1.
- **Two PR templates differing only by case.** `.github/pull_request_template.md` (Summary / Related issue / Testing performed) is the one GitHub's docs name and the one this repo's PRs follow. `.github/PULL_REQUEST_TEMPLATE.md` is an older generic template. On case-insensitive disks (macOS, Windows) the two collide on checkout, so every clone shows one of them as modified ([GitHub: creating a pull request template](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository)). **Recommendation:** delete the uppercase one (it stays in git history). **Done** in #105.
- **Evidence art consistency** needs the owner's source material. Generating replacement art would fabricate evidence, so it stays parked until the owner supplies a consistent series or chooses to lead with the field signatures and keep key art secondary.
