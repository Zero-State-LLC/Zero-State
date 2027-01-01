# Changelog

All notable changes to the Zero State public website are documented here.

## Unreleased

### Product stages: HexWire and Slosh (2027-01-01)

- Product pages move from the dossier to a product stage: the product's own title art, colours and a large real picture come first, with one thing to try. HexWire has a five-step tour of a real combat screen. Slosh plays its fifteen waters on a watch, recorded from the app's own water. Built with, Changelog and Roadmap are word for word as before.
- Marigold Market, Noema, Pawl and J-Chain follow. Marigold Market has a small shelf to sort, made from the game's own goods. Noema opens on the live station and turns it through 360°, recorded from its WATCH page. Pawl shows four changes to a sample project and what Pawl 0.5.0 printed for each. J-Chain pages through its four published examples and shows eight of its homepage cast.
- Waykin, PatchHive, PsyFi, Surveillance Survivor, Hollersports and BlackDog complete the set of twelve. Waykin shows Lira's seven poses in three forms and takes its colors from each picture. PatchHive draws six patches its own generator wrote for a sample rig. PsyFi opens on fields recorded from its own renderer, with a wipe between two of them. Surveillance Survivor puts sweeping cameras and a street to cross over its title art, labelled as not the game. Hollersports fingerprints three inputs in the browser. BlackDog runs eight of its own test programs on a scope, with the verdict each one has to get.
- `npm test` now also checks product stages: status line on the first screen, a provenance row for each product's art, a 1,000 KB limit before the visitor does anything, no unused files, and scripts that make no requests and store nothing.

### Marigold Market is live (2026-12-26)

- Marigold Market 1.0 is on the App Store. Its product, home, work and products entries carry the LIVE tag, the product and media kit pages carry the App Store badge, and `llms.txt`, `site-manifest.json`, the About page and the one-pager list it as live. The one-pager also stops saying HexWire is only submitted. The TestFlight links are gone from the product and media kit pages.
- `npm test` now fails if the product page loses its App Store link or its structured data, or if `llms.txt` drops the link.

### Marigold Market: 1.0 submitted (2026-12-24)

- The product page, home, work, products and media kit pages say Marigold Market is coming soon to the App Store for iPhone and iPad, instead of "Pre-release 0.1.x" or "listing pending". The product page also describes the four rooms, special editions and shop cat, says the game is free with ads and optional purchases, and lists November and December milestones.

### Mobile QA, second pass (2026-12-05)

- Buttons take the site's font: the solid "Take the two-minute tour" button fell back to the browser's 13 px Arial at every width; it now matches "Talk about a deployment" beside it.
- Diagram labels read at about 10 px on phones instead of 7–8 px: the request trace's stages, the Local intelligence enclosure (flat and in 3D) and the walkthrough map's OPTIONAL note.
- The footer keeps one row per kind on phones too (pages, elsewhere, legal), as on wide screens.
- Wrapped bullet lines start under their text, not under the bullet (the enclosure's three promises, the request log).
- The method mark sits in from the edge on narrow screens, so its copper passage line is no longer cut off at the left.

### Mobile QA: larger marks, 3D enclosure on phones (2026-12-05)

- The monolith is larger: the home hero mark grows from 178 to 240 px wide on a 375 px phone and from 455 to 528 px at 1440 px (it may now reach a little past its column), and the nav mark from 20 to 24 px wide on every page.
- Phones get the 3D marks too: the home's Local intelligence triangle (the enclosure) and the method mark turn 3D once the visitor scrolls near them, and turn under a drag as on desktop. Nothing extra loads before that first scroll.
- Footer links, the dossier back links and the hero's email link are at least 24 px tall to tap (WCAG 2.5.8); the footer's "X" link was 9 px wide.

### Google Analytics 4 removed (2026-12-05)

- The site no longer loads Google Analytics 4 (`gtag.js`, 180 KB, and its cookie). Cloudflare Web Analytics, which is cookieless and aggregate-only, still counts visits. The privacy policy (§2.3, §12) and the Ask assistant's knowledge base say so, and `npm test` fails if the policy mentions GA4 while `site.js` doesn't load it.

### Lighter drift (2026-12-05)

- The hero's drifting glyphs use about half the main-thread time: 30 fps, the field's direction sampled ten times a second, styles written only when they change. They look and move the same.

### Dynamism without live data (deployed 2026-12-05, #99)

- **Strike the world.** A tap or click on the home hero sends a ripple through the field; the reference never feels it.
- **Steps draw.** The Local intelligence steps draw their rule and light their numbers as they scroll in.
- **Work spotlight.** While nobody points at a tile, the visible tiles take the live field in turn, with a clock; on phones too.
- **Performance.** The per-entry signatures load only where they are drawn, never on the home (1.2 KB less JS there).
- **Analytics timing.** Google Analytics 4 (production host only, as before) now loads its 180 KB tag after the page has loaded and the browser is idle, instead of during the first render.

### The reference field (deployed 2026-12-05, #98)

- **Identity.** A generative field built from “The world moves. The reference remains.”: contour lines around a fixed origin, split on the mark's 45° axis; the pointer bends the world, never the origin. One deterministic module (`assets/field/field-core.js`) drives a WebGL2 renderer (in a Worker on an OffscreenCanvas) and the static SVG frames shown with no JS, no WebGL, or motion paused.
- **Home.** The field replaces the perspective grid and the orbit rings around the mark; the headline sits on quiet paper; the principles band's TV static and scanlines become a still field frame.
- **Every dossier** (products, clients, community, skills) opens on its own signature field instead of the shared orbit art.
- **Work.** A field index (every entry as its field, built from the catalogue) above the plain catalogue.
- **Local intelligence.** An illustrative, synthetic walkthrough of one request — documents, private reader and model, optional frontier model behind the leak guard, citations, human approval, audit log, and three failure cases — that connects to nothing.
- **Motion system.** Tokens and four motion classes; one pause control on every page that follows `prefers-reduced-motion` until the visitor chooses; device quality tiers.
- **Performance.** three.js never loads before the visitor acts (on first pointer move, scroll or key press on capable fine-pointer devices; on first touch of the mark elsewhere); the field renders in a Worker; responsive AVIF for the hero mark and dossier evidence on phones; field origins measured only near the viewport. Lab, home mobile: 47 → 99.
- **Method chapter.** On wide screens the Method section pins for three beats of scrolling (calm, turbulent, settled) while its reference holds.
- **The full stop is the reference.** The hero is the field, full-bleed, pinned to the full stop of “The reference remains.”; the mark stands in the world.
- **Dynamism** (benchmark: openrouter.ai, owner's choice), from true material only: drifting portfolio glyphs, a numbers row counted from the portfolio, a status rail of real postures, a self-walking map readout, and a self-running request trace (illustrative) in Local intelligence.
- **Phones and tablets.** The hero leads with the claim, so the full stop and its field are in the first view; the method becomes a flow (the field wakes round the mark, each line lights as it is reached) where the pinned chapter does not fit.
- **The map's field.** On wide screens the portfolio map stands on its own field, its reference the zero at the centre; the world bends round whichever entry the readout shows.
- **Work and dossiers.** Tile art reads at rest and at full strength on hover or focus, the field kept to the rim; wide key art is no longer cropped. Dossier headings stay beside their sections, with a reading line, over the entry's own world, which now continues behind the document's left column.
- **Method beats.** Three distinct worlds: calm, turbulent, then the reference widening into calm rings; the pinned track is shorter (200 svh).
- **Chrome.** The pause control shows on every page (inner pages were hiding it); the phone nav pill keeps clear of the screen edges; the footer reads as one row per kind of link.
- **Map walk.** The readout shows its clock (a hairline that fills until the next entry) and no longer stops when the page scrolls a node under a resting cursor.
- **Closing bookend.** “Return to zero. Begin again.” carries its own field, which drains to the bare reference as the visitor arrives.
- **About.** One line of the page's own copy pulled onto a live field, its origin on the full stop.
- **Budgets.** Every script the home runs is counted (boot path ≤ 64 KB, ambient modules ≤ 10 KB, uncompressed).
- **Social card** rebuilt from the headline, the mark and the field.
- **Group colours** (owner decision): products, clients, community and agent skills each get a category hue on the map and the field index.
- **Accessibility.** Wordmark name includes its visible text; footer contrast; landmark fix; pause control (WCAG 2.2.2).
- **Deslop.** No frosted glass, drop shadows or glow filters; near-square frames; numbered text links instead of pill filters.
- **Docs.** `design.md` matches the build; superseded specs moved to `docs/archive/`; `assets/PROVENANCE.md`; `docs/redesign/`.

### AWS Activate mention parked (2026-11-26)

- The homepage "Supported by" wall no longer names AWS Activate. It shipped as plain text in #94 and was reverted the same day at the owner's direction: a text-only entry reads as a placeholder sitting next to real program badges, and the AWS mark itself cannot be used to fix that — AWS licenses its marks to customers, APN partners and SCA signatories and requires prior written permission for anything else, which includes the Activate mark (Trademark Guidelines §3(d), §4, §9).
- The citation trail and the permission request live in `intent/2026-11-26-aws-activate-mention.md`. Land the AWS-supplied artwork in one change once that permission is on file.

## 0.3.2 — 2026-08-07

Cumulative release since `v0.3.0`: official dark home, social preview, and Hermes/OpenClaw skills portfolio.

### Skills
- Add **Hermes / OpenClaw skills** section on Work and home evidence.
- Four org skill repos: Abraxas Orchestra, Hyperlex, Kubrick, Neon Genie — README heroes, `skills/*` pages, repository links.
- Install CTAs on each skill page (clone + host install paths from each README).

### Home & brand
- Official home is the dark landing (`styles-dark.css`); legacy `concepts/dark-landing/` redirects.
- Logo tagline: **Opportunity begins at zero**.
- Slightly electrified hero field grid.
- Social preview: `assets/og-image.png` + Open Graph / Twitter Card meta.

### Docs
- README portfolio tables for products and skills.
- `site-manifest.json` records `skill_repos` and `official_home: dark`.

## Unreleased

### Local intelligence two-minute tour (2026-11-23)

- Add a "Take the two-minute tour" button to the homepage `#local` section. It opens a full-screen, 13-slide summary of the Zero State Private AI client deck: swipe, scroll, arrow keys or buttons, with a progress bar and counter.
- `local-intelligence.html` links to it with `index.html#tour`, which opens the player on arrival.
- The player is a native `<dialog>`; slide content stays visible without the script, and motion is skipped under reduced-motion settings.
- The Evidence and Packages slides carry the owner-approved disclosures: a `$15,000` starting price, first-pass document-reader accuracy (99.3% of fields, 99.7% of amounts and dates, 187 unseen documents) with its caveat, and an unnamed mortgage-lender reference. A 2026-11-23 review pass removed these under the 2026-11-22 public-disclosure line; the owner restored them on 2026-11-26.

### AEO baseline fixes (2026-11-22)

- Add `local-intelligence.html`, linked from the homepage `#local` section and the primary nav, so the private-AI service is an indexable page instead of only a fragment.
- Add `llms.txt` describing live products, official Pawl identity (`Zero-State-LLC/pawl`, PyPI `pawl-gate`), and HexWire's live App Store listing.
- Upgrade `products/pawl.html` with problem-led copy, a known-failures section, a limited comparison table, JSON-LD, and explicit identity as the Zero State Pawl (`Zero-State-LLC/pawl`, PyPI `pawl-gate`).
- Add VideoGame + Offer JSON-LD to HexWire and a "Where to get it" section that restates the live $3.99 App Store listing.
- Add SoftwareApplication JSON-LD to J-Chain, Noema, and Kubrick. Kubrick's summary now leads with storyboard and visual continuity, using wording already on that page.


### Collaborators section (2026-10-31)
- New `collaborators.html` catalogue page, linked from the primary nav and footer. Cards are generated from `data/collaborators.json` (JSON Schema in `data/collaborators.schema.json`) by `npm run build:collaborators`; ships with no profiles and an empty state.
- `npm test` now checks the collaborators data, that the page is in sync with it, and that every page links the section. Spec: `docs/specs/collaborators.md`.

### Portfolio mismatch fixes (2026-10-26)
- Hollersports page, home card and Products card now read "On hold · v0.5.0 advisory beta", matching the Work card. No hollersports.com link (parked registrar page); the validator now rejects one.
- PsyFi: removed "web ship live now" (no public URL found). The Work card and page now say web ship gates complete and native iOS deferred, per the repo readiness board; Recent updates adds the Oct 23 next-milestone note.
- Waykin: ADR-0004 (PR #16) and the TypeScript core port (PR #17) are merged, so the status and page now say the iOS app is the reference implementation with a Snap Spectacles target (Lens in progress). Recent updates rewritten from merged PRs #14, #16, #17, #19, #21, #22.
- SUAS: removed the dead GitHub Pages and repository links (404). The page keeps the description and the SPEC-017 NOT READY posture; the validator now rejects those links.
- Hyperlex v0.4.0 -> v0.4.2 (repo VERSION file, which pyproject.toml reads; its README and STATUS still say 0.4.0). Sigil-Forge v0.13.0 -> v0.13.1 (org repo VERSION) plus a Recent updates block. README drops the dead scrimshawlife-ctrl/Hyperlex link.

### Portfolio refresh (2026-10-26)
- Pawl status v0.2.0 -> v0.5.0 (PyPI pawl-gate 0.5.0); product page benchmark sentence now quotes the repo's saved 2026-10-10 benchmark (21 of 23 cheats caught in CI, 0 of 9 clean changes blocked).
- PatchHive status v0.3.0-alpha -> v0.3.0-alpha.2 (GitHub pre-release).
- Skills: Kubrick v0.16.0 -> v0.27.15, Neon Genie v3.26.0 -> v3.36.0, Orchestra v0.8.0 -> v0.8.1 (repo VERSION files).
- Hollersports Work card status names the current v0.5.0 advisory beta.
- Surveillance Survivor "In short" now describes the one-level reboot (SS-specs, SS-runtime) instead of the legacy vertical slice.
- zzThis page and the Work card: the zzThat apps read as in alpha/beta testing on iOS and Android (confirmed by Danny 2026-10-18; the zzthat repo docs are out of date). The AI photo-to-action feature stays unmentioned.
- Add **J-Chain** (j-chain.net, invite-only beta, spec v0.2.44): folds in the content of PR #67 (catalogue entries, dossier page, carousel glyph, assets, validation coverage) with the spec version and a Recent updates block refreshed from the JChain repo. The J-Chain mark and glyph are the live j-chain.net mark (mark-v2.svg), not the one from #67.
- Add a green **LIVE** tag (`.live-tag`, one component in `site.css`) to projects whose public URL answered HTTP 200 on 2026-10-26 and is usable by the public or an invite beta: J-Chain, HexWire (App Store), Noema, Autogive.app and zzThis. It shows on Work, Products, home cards and each project page. The list lives in `site-manifest.json` (`live`), and the validator fails if tagged pages or cards drift from it.
- Add **BlackDog** (formerly FaustCoder, renamed 2026-10-17 PT): Work, home and Products entries and a dossier page. Specification-first, spec 0.3.11, no tagged release, no model-quality claim; Recent updates from merged BlackDog PRs.
- Add a "Recent updates" block (2 to 4 dated bullets, last 30 days, Pacific time) to each product, skill and client page, from releases, CHANGELOGs and merged PRs. Pages with no notable changes say so. Autogive and Sigil-Forge have none (no tracked source / unresolved version).
- See `intent/2026-10-26-portfolio-refresh.md` for sources and open questions.

### Observatory rollout
- Footer adds YouTube (@zer0state_studio) and TikTok (@zer0state3) on every page; the home's structured data lists them too.
- Every public page moves onto the Observatory system: dossiers for products, skills, client, community, and the HexWire media kit; a catalogue for Work and Products; long documents with an on-this-page rail for philosophy, about, contact, privacy, and terms. Copy, alt text, and link targets carried over verbatim.
- Shared `site.css` / `site.js` split out of the home files; cross-page view transitions hand the clicked symbol to the next page's hero.
- Fixes the old inner pages' malformed `<picture>` markup; evidence images get WebP sources.

### Home redesign — proposed (A · Observatory)
- New home in review: symbolic graphics, motion with reduced-motion paths, verified at 320–1440 px.
- New sections: local intelligence deployments on your own hardware and program logos (ElevenLabs Startup Grants, Databricks Startup Program, Neon Startup Program).
- Fixes malformed `<picture>` markup and dead `srcset` targets on the old home; hero image 1 MB → 107 KB; fonts self-hosted.
- See `intent/2026-10-02-site-redesign.md`. Not deployed until approved.
- Surveillance Survivor's image is now the current build's title screen (SS-runtime `shell_title_backdrop` + `shell_wordmark`, composed with the app's own scrim), replacing the legacy pixel-art hero.

### Community
- Add a **Community** section on Work (`#community`) and a short Community block on the home evidence area, separate from Products and Clients.
- First community entry: **SUAS** (“Shut up and serve.”), with a real screenshot of https://scrimshawlife-ctrl.github.io/suas/ cropped to the live hero and category cards. The Veteran Innovation Hackathon is linked in copy only (`https://luma.com/Innovation4Veterans`); no Luma page image. Built by zer0state for the event at Hacker Dojo, 28–30 August 2026. SUAS is not a Zero State product and is not listed for sale. Status on the public page: SPEC-017 · NOT READY.

### Clients
- Add a **Clients** section on Work (`#clients`) and a short Clients block on the home evidence area, separate from Products.
- First client entry: **Autogive.app** (Autonomously Giving Incorporated), with a real homepage screenshot and copy from the live public site. Autogive is client work, not a Zero State product.

### Discovery
- Add public `robots.txt` and `sitemap.xml` at the site root for apex `https://zer0state.com/` (21 official unique HTML pages).
- Generate `sitemap.xml` from `site-manifest.json` during site validation so new official pages stay listed.
- Official HTML canonicals (and home social URLs) use the live apex host.

### Portfolio
- Add **Noema** as a first-party Zero State product on home evidence, Work, and marketing. Public door: [noema.guru](https://noema.guru). Autogive remains client work.

### Portfolio copy
- Distill product and skill pages to short descriptions (no README deferral, no nested install paths).
- Portfolio/marketing intros no longer point at repositories as “source of truth.”
- Skill pages: drop “From repository / README hero” captions; single “Source on GitHub” link.

## 0.3.1 — 2026-08-07

- Promote dark landing to the **official home** (`index.html` + `styles-dark.css`); legacy `concepts/dark-landing/` redirects.
- Logo tagline: **Opportunity begins at zero** (was Intelligence begins at zero).
- Hero field grid slightly brighter with cool “electrified” signal tint.
- Social preview: `assets/og-image.png` + Open Graph / Twitter Card meta on home.

## 0.3.0 — 2026-08-07

Public brand surface aligned to the Zero-State-LLC org portfolio, with Hallmark layout fixes and automated Pages deploy.

### Portfolio
- List products from [Zero-State-LLC repositories](https://github.com/orgs/Zero-State-LLC/repositories): Waykin, PatchHive, PsyFi, Surveillance Survivor, HexWire, Hollersports, Marigold Market.
- Product heroes vendored from each repo’s README/brand assets (`assets/products/`).
- README-aligned product pages with repository links as public source of truth.
- Remove orphan pages not in the org portfolio (Abraxas product page, Experiments, legacy HexWire path before org transfer).
- Strip Abraxas and ABX-Core language from parent-brand copy; Hollersports grounded in isolation/provenance/calibration from its README.

### Design
- Dark landing: single **method** band (collapsed dual manifesto + philosophy); one doctrine signal rail.
- Featured Waykin + compact evidence grids on homepage and work.
- Dark landing evidence rows: thumb + title/type only.
- Identity stage: logo only — no corner labels, no frame border, transparent stage.
- Header nav left-to-right starts with **Begin here**, then progressive destinations.
- Footer parity (company statement) across light, dark landing, and product surfaces.
- Production CSS stamped to `design.md` (modern-minimal / Split Studio + evidence reel).

### Platform
- GitHub Pages deploy: official build → deploy job split; verified **push** to `main` auto-deploys.
- Site validation on push, pull request, and manual dispatch.
- `site-manifest.json` records portfolio repos, public sources, and remaining launch blockers.

### Launch blockers (unchanged)
- App Store / production product destinations not claimed until release.
- Trademark review and typography licensing remain open.

## 0.2.0 — 2026-07-26

- Imported the approved responsive multi-page Zero State website baseline.
- Normalized links for GitHub Pages project paths.
- Added deterministic site validation, CI, and GitHub Pages deployment workflows.
- Marked contact and legal content as launch blockers.
