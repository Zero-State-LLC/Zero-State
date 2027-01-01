# Next

The current hand-off: latest review verdict and the next work order. Whoever finishes a slice or a review overwrites this file. Read it at the start of a session.

## 2027-01-01 · Product stages for all twelve products (#123, #124, #125)

**State.** The owner accepted `intent/2027-01-01-product-stages.md` ("Build all twelve"). On 2027-01-01 the owner said to merge them in order: #123 (shared layout, HexWire, Slosh) as `b4a4754`, #124 (Marigold Market, Noema, Pawl, J-Chain) as `e95288a`, then #125 (Waykin, PatchHive, PsyFi, Surveillance Survivor, Hollersports, BlackDog), which carries this note. GitHub Pages publishes each merge. A merge does not deploy the Ask worker, so its answers come from the old `workers/ask/knowledge.md` until the owner deploys it.

**How a stage is made.** `design.md`, section Product stage. Shared code is `stage/stage.css` and `stage/stage.js`; each product has its own folder under `stage/`. `node scripts/stage-pages.js` checks them and is part of `npm test`. Where each picture came from is in `assets/PROVENANCE.md`.

**Checks (2027-01-01, Chromium).** `npm test` passes for each branch in a clean LF checkout (a Windows CRLF checkout fails on line endings, on `main` too). All twelve pages at 320, 390, 834, 1440 and 2560 px: no sideways scrolling, main button on the first screen, no target under 24 px. axe clean at 390 and 1440 px. Pages read without JavaScript and hold still under reduced motion. Largest picture on a throttled phone profile (1.6 Mbps, 150 ms, 4x CPU, gzip, local server): 1.2 to 2.0 s. Not done: Lighthouse, a physical phone, Safari, Firefox, production.

**Review.** Codex found six playback and round bugs after #123 merged; all six were reproduced in a browser and fixed, five in #124 (covering #123's pages too) and PsyFi's in #125. The browser tests for them are not in the repo.

**For the owner.** Waykin has no sound: its audio rights are not cleared. PsyFi's recipe names that refer to substances are left out. Slosh shows clips, not its shader.

## 2026-12-05 · Live: the reference field (#98) and dynamism without live data (#99)

**State.** Both merged by the owner and deployed by GitHub Pages: #98 as `9a7cadf`, #99 as `e882304`; CI, `pawl` and Pages green on `main` each time. Checked on https://zer0state.com the same day: the hero's live field, drift, status rail, map field, closing bookend, the struck ripple (clicked live), `field-signatures.js`, the 720 w catalogue images and the deferred analytics tag are all served.

**Production, measured cleanly 2026-12-05 11:13–11:17 (load average 8–13).** Lighthouse mobile profile against https://zer0state.com: home median **97** (96/97/98; LCP 2.3 s, TBT 70 ms), home desktop **100**, Work median **93** (87/93/96; TBT 220 ms), Local intelligence median **89** (72/89/96; TBT 290 ms), HexWire **97**, About **98**; accessibility 100 everywhere; CLS ≤ 0.002; SEO 92 (Cloudflare's managed `robots.txt`). GA4's tag now starts after the page has loaded (requested at 0.4–1.0 s, 190–260 ms of script time). Earlier runs that day (load 37–310) are not results. Real-user field data (INP, LCP, CLS at p75) is still to come.

**Production differs from the repo** because Cloudflare sits in front of GitHub Pages and, at the edge, injects its Web Analytics beacon and email obfuscation, and serves a managed `robots.txt` (AI content signals; Lighthouse calls it invalid, so SEO reads 92 there, 100 locally). These are Cloudflare dashboard settings, the owner's. Until 2026-12-05 Cloudflare also set `cache-control: max-age=14400` on scripts and styles, so returning visitors could run the previous scripts for up to 4 hours after a deploy. Its Browser Cache TTL is now *Respect Existing Headers*, so they carry GitHub Pages' `max-age=600` like the pages (checked live the same day on `site.js`, `home.css`, `field-gl.js` and `ask.js`).

**Ask Worker redeployed 2026-12-05** (`npx wrangler@4 deploy` from `workers/ask`; version `c57d25b3`, rollback `76946864`), so its bundled `knowledge.md` matches the site without GA4. Health check `ok`; asked about analytics, it answers that the site uses Cloudflare Web Analytics and not Google Analytics.

**Mobile QA (2026-12-05, owner's request).** #109 (live as `5ec72eb`, checked on production at 375 px): the hero monolith 178 → 240 px on phones and 455 → 528 px at 1440, the nav mark 20 → 24 px, the home's method and enclosure marks in 3D on touch once the visitor scrolls near them (nothing loads before), 24 px tap targets in the footer, back links and hero email. A second pass, #110 (live as `38fa51a`, checked on production at 375 px: button in the site font, diagram labels at 10.3 and 10.7 px, three footer rows): `.button` now takes the site font (the solid "Take the two-minute tour" `<button>` rendered in the browser's 13 px Arial at every width), the diagrams' labels read at about 10 px on phones instead of 7–8 px (trace rail, enclosure flat and 3D, the walkthrough's OPTIONAL note), the footer keeps one row per kind (pages, elsewhere, legal) on phones, wrapped bullet lines hang under their text, and the method mark sits in from the edge on narrow screens so its passage line is no longer cut off at the left.

**Pages deploy of `38fa51a` (2026-12-05).** The merge-triggered run failed on GitHub's side ("Found 0 artifact(s)" just after a good upload). Re-running the failed job made it worse: the re-run uploads a second `github-pages` artifact into the same run, and deploy-pages refuses two. A fresh `gh workflow run pages.yml --ref main` then hit "Deployment failed, try again later" while githubstatus.com showed Pages operational; the same dispatch five minutes later deployed (run 47571979016). If a Pages deploy fails, dispatch a new run; never re-run the failed one.

**Production after GA4's removal (2026-12-05, load average 19–29, so indicative only):** Lighthouse mobile medians: home 95 (86/98/95), Local intelligence **98** (85/98/98; was 89 with GA4), Work 78 (78/92/49, too noisy to compare); accessibility 100 and CLS 0 throughout; SEO 92. Re-run Work at low load.

**Open decisions, researched (2026-12-05):** `docs/decisions/2026-12-05-open-decisions.md`: Google Analytics 4 (keep, change or drop; EU/UK consent), Cloudflare's 4-hour browser cache on scripts and styles (stale assets after deploys), Cloudflare's managed `robots.txt`, how agent PRs get merged, and three smaller items. Each has the facts, options and a recommendation; all are the owner's calls. Decided and done: GA4 dropped (#107; production `site.js` loads no Google tag), Browser Cache TTL set to *Respect Existing Headers*, agent PRs merged under the amended standing grant (#106), the duplicate PR template deleted (#105). Still open: the managed `robots.txt`.

**Next work order.**
1. Done for the lab (above). Next: real-user data (INP, LCP, CLS at p75) once analytics provides it; keep lab and field numbers separate. Local intelligence (median 89, TBT 290 ms; runs 72/89/96) is the weakest page on production. A local CPU profile (4x throttle) shows its own JS is light (local-walk.js 116 ms, mostly the travel animation; site.js 24 ms), while production long tasks attributed to site.js swung from 72 to 1,613 ms between runs of the same page: likely layout forced at an unlucky point of production's load order (fonts, CSS and Cloudflare's injected scripts arrive differently there). Traced (perf/local-layout): the biggest long task on production is the page's first style and layout pass (Layout 177–324 ms, style 55–171 ms at 4x CPU), which Lighthouse attributed to site.js because site.js read `scrollY` at startup and so forced that pass inside its own task. The read is gone (the nav floats via an IntersectionObserver), but an interleaved A/B (five runs each, load ~7) shows the layout itself is inherent to the page: median blocking 232 ms before, 228 ms after. The next two long tasks on production were GA4's own code after load (~160 ms and ~100 ms; about 210 ms of the blocking time); GA4 is gone since #107; an indicative re-run gives a median of 98 (see above). Further gains need a lighter page (fewer DOM/SVG nodes in the walkthrough).
2. Done (perf/drift-cpu): `assets/field/drift.js` steps at 30 fps, samples the field ten times a second and skips unchanged style writes. Profiler A/B on a 4x-throttled phone, three runs each at load ~8: 190/221/256 → 123/93/122 ms of main-thread time per 8 s (median −45%; the field maths −70%); Lighthouse home mobile median 99, TBT 30 ms.
3. The owner's Cloudflare setting: whether to keep the managed `robots.txt` (SEO 92 in Lighthouse; the recommendation is to keep it). The 4-hour browser cache is done (Respect Existing Headers, 2026-12-05).
4. The home's boot-path JS is at 63.42 of its 64 KB budget (after #109); free bytes before adding home features.
5. Done (fix/roost-a11y): `roost.html` passes axe at 1440 and 390 px. Its grid now plays from the keyboard (each cell is a labelled button: suspect, value, mark), the bright red is 5.0:1 (`#e0574a`), the panel headings follow the `h1`, and cells keep at least 26 px so the grid scrolls in its wrap on phones.
6. Evidence art consistency needs the owner's source material. Done: the duplicate PR template (#105); `privacy.html` §12 needed no change (decisions doc §5).

## 2026-12-05 · Dynamism without live data (branch `feat/field-dynamism`, PR #99)

**State.** #98 (the reference field) was merged by the owner on 2026-12-05 as `9a7cadf`; CI, `pawl` and GitHub Pages succeeded on `main`, and production (https://zer0state.com) serves it: checked the same day, the hero's live field, drift, status rail, map field and closing bookend are on the page. #99 is rebased onto `main` and targets it; not merged, not deployed. Merging needs an approving code-owner review (the owner's account authored it, so the owner merges it on GitHub or a Partner Agents code owner approves); repository auto-merge is off.

**Production, measured 2026-12-05 after #98 deployed** (Lighthouse mobile profile against https://zer0state.com; machine load average 37–165, so treat as indicative): home mobile 56 and 65 (a third run errored), desktop 81, Work median 94, Local intelligence 92, HexWire 93, About 98; accessibility 100 everywhere; CLS 0 except HexWire 0.069. Production differs from the repo because of what runs there: GA4's `gtag.js` (180 KB, ~640 ms of main-thread time on the throttled phone; loaded by `site.js` on the production host only, added in #91) and, injected by Cloudflare at the edge, its Web Analytics beacon, email obfuscation and a managed `robots.txt`. #99 now loads `gtag.js` only after the page has loaded and the browser is idle. Cloudflare's managed `robots.txt` (AI content signals) makes Lighthouse report "robots.txt is not valid" (SEO 92); that is a Cloudflare dashboard setting for the owner, not the repo.

**What it adds.** Strike the world (a tap or click on the home hero sends a ripple through the field; the reference never feels it; phones' first touch of the field); the Work spotlight (tiles take the live field in turn, with a clock, until the visitor points); the Local intelligence steps draw themselves on scroll; the per-entry signatures load only where they are drawn (home JS 62.8 of 64 KB after the ripple: 63.86); light catalogue images (Work 1,818 → 615 KiB; Slosh's index art a still). Also fixed, from the automated review on #98: a tile revisited within the cross-fade lost its live field.

**Checks (2026-12-05, machine load 10–180).** `npm test`; field tests 7/7; axe clean on 7 pages × 2 widths; layout sweep 160 renders clean; pause stops all motion; walkthrough makes no requests; Lighthouse home mobile median 99, desktop 100, Work mobile median 100 before the image change and within noise of it after (A/B), HexWire 97.

**For the owner.** Whether a struck ripple suits the brand (it never touches the reference); the spotlight on phones; Slosh's still in the index (the dossier keeps the animation).

## 2026-12-04 · The reference field (branch `feat/redesign-reference-field`)

**State.** Merged by the owner on 2026-12-05 (`9a7cadf`) and deployed by GitHub Pages. Merging to `main` deploys GitHub Pages, needs a code-owner approval, and this PR changes identity motion, so it also needs the owner's brand review (AGENTS.md). Auto-merge is deliberately off.

**PR.** https://github.com/Zero-State-LLC/Zero-State/pull/98 (ready for review; `build` and `pawl` green).

**Start / end.** Started from `main` at `a2864800275cdecface35d2d8185c8d3699c0cc8` (what production served). The PR head is the end SHA (this file is committed in it).

**Score.** Independent reviews 6.9 → 7.4 (same reviewer), then fresh reviewers 7.4 → 7.9 → 7.6 → 7.7 → 8.4 → 8.0 (rounds 6–8 put the spread at about ±0.4: a branch around 8), against a 9.5 target; the round-8 defects are fixed and not yet re-scored. Details and the latest round: `docs/redesign/scorecard.md`.

**Owner's dynamism benchmark.** openrouter.ai (2026-12-04): a hero that never stops, live-feeling numbers, a working interface in each section — matched here with true material only (`design.md` § Dynamism benchmark).

**Owner decisions already made (in chat, 2026-12-04).** Colour-code the portfolio groups (done, `design.md` § Theme). Iterate further before review, then keep iterating (done: full-stop hero, method chapter and its phone flow, drift, numbers, status rail, request trace, docked walkthrough, tile art, closing bookend, the map's own field, About pull, dossier reading lines). OpenRouter as the dynamism benchmark.

**What the owner decides on the PR.**
1. Brand review: the field as the hero (full-bleed, its origin on the full stop of “The reference remains.”; it replaces the perspective grid and the orbit rings), the method chapter (its last beat widens the reference about its fixed origin, an echo of the closing; the origin never moves), the map's field following the readout, the closing bookend, and the per-entry signatures.
2. 3D marks on phones: static by default, 3D on first touch of the mark (was: always 3D).
3. The archived specs in `docs/archive/` (restore any you want back).
4. Whether the supported-by wall's mismatched partner logos can be given one treatment (each partner's brand rules decide).
5. The new social card (`assets/og-image.png`: headline, mark and field). The previous card is in git history.

**Verdicts.** `docs/redesign/scorecard.md` holds the evidence-backed scores, the independent reviews and what still falls short of 9.5.

**Next work order (after the owner's decision).**
1. If approved: merge, let Pages deploy, then re-run Lighthouse against https://zer0state.com and record field data (INP, LCP, CLS at p75) from analytics separately from lab numbers.
2. Evidence art: the dossier key art varies in style and quality (owner-supplied concept art). A consistent art-direction pass needs the owner's source material; do not generate replacements.
3. `.github/PULL_REQUEST_TEMPLATE.md` vs `.github/pull_request_template.md`: two tracked files differing only by case; pick one (repo housekeeping).
4. `privacy.html` §12 still says no first-party analytics (legal copy; owner).
5. `roost.html` (the standalone game page, untouched by this branch) fails three axe rules: a 3.4:1 red label (`#new-case`), a heading-order skip in `#clues-panel`, and a scrollable grid without focusable content on phones. Fix in its own change.
6. A live data source for dynamism (release events or build status from the repositories) is the remaining lever against the OpenRouter benchmark; it needs the owner's choice of what to publish.
7. The home's boot-path JS is at 63.97 of its 64 KB budget (34 bytes spare). The next home feature should first free bytes: the cleanest is to move the per-entry `SIGNATURES` out of `assets/field/field-core.js` into a module only dossiers and the field index load.
