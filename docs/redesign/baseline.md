# Baseline and backlog — 2026-12-04

Starting point: `main` at `a2864800275cdecface35d2d8185c8d3699c0cc8`, which is what production serves (Pages run 46078439390, success, 2026-11-27). Open PRs at the start: #82 (GLM chat worker hardening, unrelated). No open issues.

## How it was measured

- Playwright 1.49 + Chrome stable: every public page at 390 × 844, 834 × 1112 and 1440 × 900 against https://zer0state.com (99 screenshots, console and network logged). Not committed (size); representative frames are in [`evidence/`](evidence/).
- Lighthouse 12.3.0, Chrome headless, default mobile profile (Moto G Power emulation, simulated slow 4G, 4× CPU) and the desktop preset.
- Code read: `index.html`, `home.css`, `home.js`, `site.*`, `pages.css`, `aperture-3d.js`, `marks-3d.js`, `scripts/validate-site.js`, `design.md`, every `intent/` file.

## Lab results (production, before)

| Page | Profile | Perf | A11y | BP | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Home | mobile | 47 | 96 | 100 | 92 | 5.2 s | 2,410 ms | 0 |
| Home | desktop | 94 | 96 | 100 | 92 | 1.0 s | 180 ms | 0 |

All 33 pages returned 200 (the 404 page 404) with no console errors. Third-party hosts: `www.googletagmanager.com`, `www.google-analytics.com`, `static.cloudflareinsights.com` (all disclosed in `privacy.html` §2.3) and the Ask worker. No horizontal overflow at the three widths.

## Findings and backlog (prioritised; status as of this PR)

| # | Area | Finding | Priority | Status |
|---|---|---|---|---|
| 1 | Performance | three.js (691 KB) and three WebGL scenes build on every device before idle; mobile TBT 2.4 s | P0 | Done: lazy, tiered, worker-rendered field |
| 2 | Storytelling | Local intelligence explains its architecture in prose only; a buyer cannot see a request move through it | P0 | Done: illustrative walkthrough |
| 3 | Art direction | The hero's "field" is a CSS perspective floor, a stock tech trope unrelated to the line it sits under | P1 | Done: the reference field |
| 4 | Accessibility | Ambient motion (orbit idle turn, 3D ring) with no pause control (WCAG 2.2.2) | P1 | Done: one pause preference, every page |
| 5 | Consistency | Every dossier opens on the same glyph-on-orbit hero; products have no visual language of their own | P1 | Done: per-entry signatures |
| 6 | Portfolio | One uniform row per entry; pill filters | P1 | Done: field index + numbered jump links |
| 7 | Deslop | Frosted-glass nav, drop shadows, 18 px rounded cards, glow filters, a flickering TV-static band with scanlines | P2 | Done |
| 8 | Accessibility | Wordmark `aria-label` omits its visible text (2.5.3); footer trademark line under contrast; nested complementary landmark | P2 | Done |
| 9 | Performance | Hero mark ships 1200 px to phones; dossier evidence art ships desktop size to phones | P2 | Done: AVIF derivatives |
| 10 | Docs | `CUTTING_EDGE_2026_CSS_IMPLEMENTATION.md` describes a `styles.css` that does not exist; two copies of a PROPOSED Kubrick spec beside the adopted `design.md` | P2 | Done: archived |
| 11 | Commercial | Business visitors can reach contact in one step from every page | — | Already true; kept |
| 12 | Brand | Supported-by wall: the Databricks logo sits on a white plate | P3 | Left: likely a brand-guideline requirement; owner to confirm |
| 13 | Repo | `.github/PULL_REQUEST_TEMPLATE.md` and `.github/pull_request_template.md` differ only by case, so case-insensitive checkouts always show one as modified | P3 | Not touched; follow-up |
| 14 | Privacy | `privacy.html` §12 still says the site runs no first-party analytics (noted in the 2026-11-08 intent) | P3 | Not touched (legal copy needs the owner) |
