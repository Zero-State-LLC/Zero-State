# Intent — The reference field: a generative identity, motion system and interactive proof

## Problem

The owner's /goal (relayed 2026-12-04 by the coordinating session) asks for zer0state.com to become a
site that demonstrates what Zero State can build, carried through to a review-ready pull request.

Baseline on production `a286480` (measured 2026-12-04, see `docs/redesign/baseline.md`):

- Home, Lighthouse mobile: performance 47 (LCP 5.2 s, TBT 2.4 s). three.js (691 KB) loads and builds
  three WebGL scenes on every device, including phones, before anything is idle.
- The hero's "field" is a CSS perspective grid, a stock tech motif with no tie to the brand line.
- Ambient motion (orbit idle turn, 3D ring turn) runs without a pause control (WCAG 2.2.2).
- `local-intelligence.html` explains the architecture in prose only; a buyer cannot see a request
  move through it.
- The portfolio is one uniform row per entry; every product page opens on the same glyph-on-orbit hero.
- `CUTTING_EDGE_2026_CSS_IMPLEMENTATION.md` describes a `styles.css` that does not exist, and two
  copies of a PROPOSED Kubrick spec sit at the root beside the adopted `design.md`.

## Proposed outcome

1. **The reference field** — one deterministic computational system built from "The world moves.
   The reference remains.": contour lines of a slowly evolving field whose isolines are exact
   circles at a fixed origin, split on the mark's 45° axis. Distortion grows with distance from
   the origin; the pointer can push the world but never the origin. One module computes it
   (`assets/field/field-core.js`), shared by the WebGL2 renderer and a Node generator that writes
   the static SVG fallbacks, so the brand reads the same with animation, JS or WebGL off.
2. **Signatures** — each portfolio entry gets its own field parameters (its own visual language
   inside the parent brand), rendered on its page and in the portfolio showcase.
3. **Home hero** — the field replaces the perspective grid; the origin sits on the mark's zero.
   Headline always readable, no intro, no scroll hijack, a pause control.
4. **Motion system** — tokens for durations, easing, distance, stagger and quality tiers; motion
   classed as functional / narrative / ambient / expressive; one global pause preference; designed
   static compositions for reduced motion.
5. **Performance** — three.js and the 3D marks load only on capable, fine-pointer devices after idle,
   or on touch when the visitor reaches for the mark. Targets: mobile Lighthouse ≥ 90, LCP ≤ 2.5 s.
6. **Local intelligence demo** — an interactive, clearly labelled illustrative walkthrough of one
   request (documents, private inference, retrieval and citations, data boundary, optional cloud,
   human approval, audit log, failure). Synthetic data; it connects to nothing.
7. **Portfolio** — an exploratory field index plus the existing accessible catalogue, groups kept
   distinct.
8. **Docs** — `design.md` matches the build; stale and duplicate specs move to `docs/archive/`.

Out of scope: copy rewrites beyond labels the new components need, new portfolio entries, pricing or
claim changes, the static mark files, the highway passage spec, legal pages' text, hosting changes.

## Affected users / systems

Site visitors on every page; `index.html`, `home.css`, `home.js`, `site.css`, `site.js`, `pages.css`,
`tokens.css`, `local-intelligence.html`, `work.html`, product/skill/client/community pages (one
decorative field band each), new `assets/field/`, `scripts/field/`, `scripts/validate-site.js`
(new checks only), `design.md`, `README.md`, `docs/`.

## Constraints / non-goals

- Site/brand scope only. No invented products, claims, metrics, endorsements or release states.
- **Identity motion changes need explicit brand review** (AGENTS.md): the field, the motion
  toggle, and gating the 3D marks on touch devices are all identity-motion changes. The PR is the
  review; it is not set to auto-merge.
- The static mark files and the method glyph's passage (4800 ms, linear, one pass) are unchanged.
- No new runtime dependency; no third-party request added. WebGL2 with a static SVG fallback.
- `npm test` assertions are only added to, never relaxed.
- No deploy: merge to `main` deploys Pages and needs the owner's yes and a code-owner review.

## Open questions

1. Brand review: does the owner accept the field as the hero environment and the per-product
   signatures? (Owner decides on the PR.)
2. 3D marks on phones: static by default, 3D on first touch of the mark. Accept? (Owner.)
3. Archive `design-kubrick.md`, `kubrick-design.md` and `CUTTING_EDGE_2026_CSS_IMPLEMENTATION.md`
   to `docs/archive/`? Done in this PR, reversible from git; the owner can ask to restore them.

## Verified / assumed claims

| Claim | Label | Basis |
|---|---|---|
| Production is `a286480` and main passes `npm test` | `OBSERVED` | Pages run 46078439390; local run 2026-12-04 |
| Home mobile Lighthouse 47, desktop 94, a11y 96 | `OBSERVED` | Lighthouse 12.3.0, Chrome, 2026-12-04 |
| three.js parse is the main TBT cost on mobile | `INFERRED` | Lighthouse bootup-time and long tasks; confirmed after the change by re-measuring |
| The local-intelligence walkthrough reflects the owner-approved deck | `OBSERVED` | Every step restates `index.html` deck slides 4, 6, 7, 9 |
| Field rendering holds ~60 fps on capable hardware | `NOT_COMPUTABLE` until measured | measured in `docs/redesign/scorecard.md` |

## Author / date

- Author: Claude (Opus 5.5) session started by the coordinating session, from the owner's /goal
- Date: 2026-12-04
