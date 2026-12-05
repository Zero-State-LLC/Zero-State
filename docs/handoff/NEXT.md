# Next

The current hand-off: latest review verdict and the next work order. Whoever finishes a slice or a review overwrites this file. Read it at the start of a session.

## 2026-12-05 · Dynamism without live data (branch `feat/field-dynamism`, stacked on #98)

**State.** A pull request stacked on #98 (its base is `feat/redesign-reference-field`). Not merged, not deployed.

**Merging #98 is waiting on GitHub, not on work.** The owner said in chat (2026-12-05) to merge #98. `main` requires an approving code-owner review; the owner's account is the PR's author, so it cannot approve it, and an agent may not use the owner's admin bypass. Repository auto-merge is switched off (a repository setting, the owner's). So #98 merges when the owner merges it on GitHub (their account may bypass the review rule there) or a Partner Agents code owner approves it. After #98 is squash-merged, rebase this branch onto `main` (`git rebase --onto main feat/redesign-reference-field feat/field-dynamism`) and retarget its PR to `main`.

**What it adds.** Strike the world (a tap or click on the home hero sends a ripple through the field; the reference never feels it; phones' first touch of the field); the Work spotlight (tiles take the live field in turn, with a clock, until the visitor points); the Local intelligence steps draw themselves on scroll; the per-entry signatures load only where they are drawn (home JS 62.8 of 64 KB after the ripple: 63.86); light catalogue images (Work 1,818 → 615 KiB; Slosh's index art a still). Also fixed, from the automated review on #98: a tile revisited within the cross-fade lost its live field.

**Checks (2026-12-05, machine load 10–180).** `npm test`; field tests 7/7; axe clean on 7 pages × 2 widths; layout sweep 160 renders clean; pause stops all motion; walkthrough makes no requests; Lighthouse home mobile median 99, desktop 100, Work mobile median 100 before the image change and within noise of it after (A/B), HexWire 97.

**For the owner.** Whether a struck ripple suits the brand (it never touches the reference); the spotlight on phones; Slosh's still in the index (the dossier keeps the animation).

## 2026-12-04 · The reference field (branch `feat/redesign-reference-field`)

**State.** Review-ready pull request, not merged, not deployed. Merging to `main` deploys GitHub Pages, needs a code-owner approval, and this PR changes identity motion, so it also needs the owner's brand review (AGENTS.md). Auto-merge is deliberately off.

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
