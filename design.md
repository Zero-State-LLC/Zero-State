# Design — Zero State

**Status: adopted, with a proposed revision.** Danny chose direction A · Observatory on #53 (2026-10-03) and removed the Apple and NVIDIA marks. The 2026-12-04 revision (the reference field, the motion system, the walkthrough and the field index; intent: [`intent/2026-12-04-reference-field.md`](intent/2026-12-04-reference-field.md)) changes identity motion, so it is **proposed until the owner approves it in brand review on its pull request**. Every public page follows this file. It is the only design source of truth; superseded specs live in [`docs/archive/`](docs/archive/).

## Genre

Atmospheric. Dark-first; the field carries the mood, type carries the meaning, one warm signal. Vibe: “observatory void, bone light, ember signal”. Diversification axes: dark / geometric-sans / warm.

## Art direction — the reference field

The site is built on its own headline: **“The world moves. The reference remains.”**

- **The reference** is a fixed origin: concentric contour circles split once on the mark's 45° axis (`brand-tokens.json` `splitAngleDegrees: 45`), with a clear lane where the axis crosses, and one ember ring at the reference radius `R0`. On the home it sits on the **full stop of “The reference remains.”** (the sentence's own period is the reference; `VARIANTS.reference` keeps the zone small against the world); in the Method chapter, on the method glyph's zero; on an entry's page, on the entry's glyph.
- **The world** is everything else: contour lines of a slowly evolving field. Past `R0` the world takes over, fully by `R1`. Nothing the visitor does, and no amount of time, moves the reference: the maths weights every disturbance by the distance from the origin, and a test proves it (`scripts/field/field.test.mjs`).
- **Interaction.** On fine pointers the world bends under the pointer and settles when it rests. Touch never bends it (scrolling must not smear the page).
- **Signatures.** Every portfolio entry has its own world inside the parent field (`SIGNATURES` in `assets/field/field-core.js`): same reference, same line weight and palette, a different mode. HexWire is a board of hex cells; Pawl, ratchet teeth that only advance; BlackDog, stacked oscilloscope traces; PatchHive and PsyFi, interfering oscillators; Noema, a deep folding terrain; Kubrick, a horizon; Waykin, a walked path; J-Chain and SUAS, linked cells; Surveillance Survivor and Neon Genie, a sweeping beam; Marigold Market and Hollersports, sorted terraces; zzThis and Sigil-Forge, coded hex lattices.
- **Recognisable with everything off.** With no JS, no WebGL or motion paused, each field is a static SVG frame generated from the same maths (the first frame of the live one). The brand reads the same.
- **Rejected concepts** (see `docs/redesign/concepts.md`): a lattice of vector ticks (read as a generic vector field, the reference was illegible) and a terraced field as the studio field (seams, busy). Both survive only as signature modes where they fit the product.

## Symbol system

Graphics are symbolic, never literal. `assets/glyphs.svg` holds one symbol per product, client, community entry, skill, and section, all built from the mark's own primitives: axis, split ring, orbit, node, frame corner, dashed passage. Symbols are `currentColor` hairlines (`vector-effect: non-scaling-stroke`), referenced with `<svg><use href="assets/glyphs.svg#g-<key>"></use></svg>`. The glyph key is also the field signature key. Evidence images (screenshots, key art) stay as secondary figures, loaded on demand.

## Macrostructure family

- **Home**: Map / Diagram. Hero: the field *is* the hero — full-bleed, origin on the headline's full stop, a soft paper veil under the lede and doors, a vignette and a fade into the next section; the mark stands in the world, in 3D where the device allows; nav N10 floating-on-scroll morph; footer Ft5 statement. Rhythm: field (intense) → method, a pinned three-beat chapter on wide screens (calm → turbulent → settled) → orbital map (dense) → local intelligence (practical) → supported by (quiet) → principles (a static field frame, still) → closing (quiet).
- **Product**: a product stage (see § Product stage): the product's own title art, colours and a real picture of it first, one thing to try, short sections from real material, then the record.
- **Skill, client, community, media kit**: a dossier — the entry's signature field around its glyph beside the title, the evidence image framed by rules beneath, then the story.
- **Work**: the field index (every entry as its field, built from the catalogue by `work-index.js`), then the plain catalogue (symbol, posture, evidence for every entry, grouped with a sticky group head on desktop). Products, clients, community and skills stay in separate groups; inside a group every entry has the same tile size (no featured claim).
- **Local intelligence**: an illustrative walkthrough of one request (diagram + stepper), then a Long Document with a quiet rail.
- **Philosophy, about, contact, legal**: Long Document with a quiet rail (an on-this-page list when a page has four or more sections).
- Files: `tokens.css` + `site.css` + `site.js` on every page; `home.css` + `home.js` on the home; `pages.css` on inner pages; `assets/field/*` loaded on demand.

## Theme

- `--color-paper` oklch(13% 0.008 65)
- `--color-paper-2` oklch(16% 0.009 65)
- `--color-paper-3` oklch(19.5% 0.01 65)
- `--color-ink` oklch(93% 0.018 80)
- `--color-ink-2` oklch(81% 0.014 75)
- `--color-muted` oklch(65% 0.012 70)
- `--color-rule` oklch(31% 0.01 65)
- `--color-rule-2` oklch(23% 0.009 65)
- `--color-accent` oklch(72% 0.14 50)
- `--color-accent-ink` oklch(17% 0.02 50)
- `--color-focus` oklch(78% 0.17 50)

Neutrals are tinted toward the anchor hue; no pure black or white. The accent stays at or under 5 % of any viewport: in a field it is only the reference ring.

**Portfolio group colours** (owner decision, 2026-12-04): products `--color-group-products` oklch(72% 0.14 50) (the ember), clients `--color-group-clients` oklch(77% 0.08 185), community `--color-group-community` oklch(83% 0.12 92), agent skills `--color-group-skills` oklch(76% 0.085 265). Teal and yellow descend from `brand-tokens.json` (deepTeal, transitionYellow), lifted for the dark ground. They are category marks only: glyph strokes, legend swatches and thin rings on the home map, the readout's group label, and the field index. Never text blocks, fills or backgrounds. Every group keeps its hue at full strength on the map (the self-walk always has an active entry, so stepping the others back read as one orange family, review round 7); the active entry carries the ring and glow. At most one bloom per page (home hero: ember; dossiers: bone). The field draws in ink at 15 % (minor contours) and 32 % (every fifth, the index contour) on paper, never brighter.

Shapes: frames are near-square (`--radius-card: 4px`, `--radius-tag: 2px`); the pill radius is kept for the CTA voice only. No frosted glass, no drop shadows, no glow filters; chrome is opaque paper with hairline rules. The one exception is inside `<main>` on a product stage, where a device may carry a shadow or a glow in the product's own colour.

## Product stage

Owner decision, 2027-01-01 (`intent/2027-01-01-product-stages.md`): every page in `products/` shows the product first. `stage/stage.css` and `stage/stage.js` hold what the pages share; `stage/<product>/` holds one product's look, art and script.

- **First screen**: title art or wordmark, one line of claim, the status line (same words and LIVE tag as before), the way to get it, and the real product shown large. On phones the way to get it comes before the picture.
- **One thing to try**, in the `.try` control, always reachable by keyboard and touch. It uses real screens, art or recorded output. Anything made up to explain an idea carries `data-illustrative` and says "Illustrative" on the page.
- **Two or three short sections**, then the record: Built with, Changelog and Roadmap word for word, set quieter.
- **Colour**: a product sets its own `--color-*` ground, ink and accent on `<body>`, plus `--p-signal`, `--p-on-signal` and `--p-panel`. The 5 % accent limit and the studio palette above do not apply there. Text keeps WCAG AA contrast and the LIVE tag keeps its green.
- **What stays with the studio**: nav, footer, type (Geist and Geist Mono), spacing and motion tokens, the pause control, focus rings.
- **Motion**: everything follows the pause control and `prefers-reduced-motion`, and stops off screen. A line that says something is running shows only while it is.
- **Weight**: at most 1,000 KB of stage files before the visitor does anything (`scripts/stage-pages.js`, part of `npm test`). Clips load when asked for, apart from Slosh's first water.
- **Without JavaScript** the page reads in full and controls that need it are not shown.
- **Scripts** make no request beyond the page's own files and store nothing.

## Typography

- Display: Geist 200 (headings 200, small heads 500)
- Body: Geist 400
- Mono: Geist Mono 400/500 — labels, status, readouts, the walkthrough's log. Not for prose.

Headings are roman, never italic. Two families on the page. Display line-height 1.0–1.08, `overflow-wrap: anywhere` on headings. Faces are self-hosted (OFL 1.1, `assets/fonts/`). The headline is always readable: the hero field draws at 80 % of its usual strength, and the lede and doors sit on a paper veil (86 % paper at the centre) so contours pass behind the reading quietly.

## Spacing

Named 4-point scale in `tokens.css` (`--space-3xs` … `--space-3xl`). Pages reference tokens, never raw values.

## Motion system

Tokens live in `tokens.css` (§ Motion system). Every motion on the site belongs to exactly one class:

| Class | What it is for | Rule |
|---|---|---|
| Functional | Feedback to something the visitor did: hover colour, focus, toggles, the walkthrough packet | `--dur-micro`/`--dur-short`, `--ease-out`; always on; focus rings never animate |
| Narrative | Ordering a story once: the load reveal, reveal-once sections, walkthrough steps | `--dur-long` (`--dur-step`), `--stagger` 90 ms, `--rise` 14 px; once per page view |
| Ambient | Slow, continuous atmosphere: the field, the principles mark's float and orbit | pausable (one site-wide control), stops offscreen and in hidden tabs, ≤ 60 fps, never faster than one cycle a minute in the field |
| Expressive | The brand moments: the 3D mark assembling (2.4 s, once), the method passage (`--dur-passage` 4800 ms, linear, one pass), the view-transition symbol hand-off (`--dur-morph`) | rare, once, never looping |

Inventory:

- **Load** (narrative): kicker, title lines, lede, doors rise 14 px in a 90 ms stagger; the instrument settles from 96.5 %.
- **Hero order**: below 60 rem the claim leads (kicker, headline with its full stop, lede, doors) so the field's origin is in the first view; the mark follows the doors. On phones the drift glyphs keep clear of the whole mark.
- **Scroll-linked** (narrative, ≥ 40 rem, no-preference, `@supports (animation-timeline: view())`): “The world moves.” drifts 26 % while “The reference remains.” holds still; the orbital map turns ±24° as it crosses the viewport (all rings rigidly); the principles mark turns.
- **Reveal once** (narrative/expressive): the method glyph's passage; the enclosure's frame corners close in; the principles band clears around its mark.
- **Drift** (ambient, expressive): on the home hero the portfolio's glyphs (group-coloured) ride the field's contour lines on the renderer's own world clock (`assets/field/drift.js`), keeping out of the reference zone, the text and the wordmark; 6 glyphs on tier 3, 5 on tier 2, 3 on phones; none on tier 0–1 or when paused. Each glyph pings softly in its group colour on its own 7 s beat (staggered), so the satellites read as alive at a glance. They step at 30 fps (the field's own idle rate; they move about 12 px a second), re-sample the field's direction ten times a second and write styles only when they change.
- **Hero numbers** (narrative, once): products, live now, agent skills and client builds count up from 0 in 900 ms when first seen; the HTML holds the final numbers and `npm test` keeps them equal to the map's own entries.
- **Request trace** (ambient, home Local intelligence, `trace.js`): a miniature of the walkthrough cycles every 6.2 s through the deck's three cases (fully local; summary to a frontier model with names removed; a safety check that stops the call), the packet travelling the rail and the log lines rising in 520 ms steps; labelled illustrative and synthetic; still diagram without JS; stops offscreen, hidden or paused.
- **Status rail** (ambient): under the hero, every entry's real posture (group colour, name, LIVE tag, the first two parts of its status line) drifts left at about 140 s per cycle; built from the map's nodes; decorative for assistive tech; its space is reserved in the HTML (no layout shift); pauses on hover, with the pause control and under reduced motion; hidden without JS.
- **Map readout** (ambient): walks the portfolio every 4.2 s while the map is on screen and motion is on, without announcing itself, and shows its clock: an ember hairline along the readout's top edge fills until the next entry. It stops for good when the visitor points at a node (not when the page scrolls a node under a resting cursor: hover within 800 ms of a scroll is ignored), focuses, or touches the map; the clock goes with it. On wide screens the readout stays pinned under the nav. On wide screens the map also stands on its own studio field, feathered to a circle inside its box: its reference is the zero at the centre (inside the inner ring), and the world's well sits on the entry the readout shows, held until the next one (`pushAt` in `field-gl.js`), so the walk moves the field; the visitor's pointer takes the well back as soon as it moves.
- **Method chapter** (narrative, ≥ 60 rem wide and ≥ 44 rem tall, motion on): the section pins for three beats of the visitor's own scrolling (200 svh track, no hijack); its field's world amplitude follows calm 0.5 → turbulent 2.4 → settled 0.2 and its time advances 6 units, and across the last beat the view zooms about the origin (to ×1.9), so the reference widens and the world's contours broaden into calm rings, an echo of the closing; the active line lights and each beat brings its own part of the copy forward (beat 1 the claim, beat 2 the belief, beat 3 the doctrine); the reference around the method glyph never moves. Pausing keeps the layout and stills the field.
- **Method flow** (narrative, below the chapter's size, motion on): no pin; the method field shows round the glyph and thins out under the copy; its amplitude follows the same calm → turbulent → settled curve across the section, and the three lines light in turn while the lines block crosses the screen (its centre from 75 % to 35 % of the viewport, about 340 px of scrolling on a phone). Pausing keeps the layout and stills the field; with motion off from the start the section reads as written (line 3 lit).
- **Dossier world** (static, ≥ 62 rem): each dossier carries its signature frame (`--sig` on `<main>`) fixed behind the document's left column, its origin under the headings, dimmed, with the reading column on clean paper; headings get a paper halo. Under reduced motion it scrolls with the page.
- **Section reading line** (functional, dossiers ≥ 62 rem, scroll-driven CSS, `@supports (animation-timeline: view())`): each section's heading stays beside its body while it is read (sticky), and a hairline under it fills as the section scrolls fully into view; off under reduced motion and when paused.
- **Closing bookend** (narrative): “Return to zero. Begin again.” carries its own reference field, its origin on the last full stop; as the section arrives (across 90 % of a viewport of scrolling) the world's amplitude drains from 1.4 to 0 and its time advances 4 units, leaving the reference circles alone: the page ends where the brand line begins. Paused, it holds where it is.
- **About pull** (ambient): one sentence of the page's own copy (“We are neither waiting for the future nor claiming to own it.”) on a live reference field whose origin is its full stop; the only moving element on a reading page; decorative for assistive tech (it repeats the paragraph above).
- **Field index spotlight** (ambient, `work.html`): while nobody points at or focuses a tile, the tiles at least 60 % on screen take the live field in turn every 4.2 s (one WebGL field at a time, as before), with a clock along the lit tile's top edge in its group colour; pointing at or focusing a tile ends it for good. Phones get it too (they had no live tile before). Paused motion, a hidden tab or the plain catalogue stop it.
- **Steps draw** (narrative, home Local intelligence, ≥ 62 rem, scroll-driven CSS): as the four steps scroll in, their rule runs left to right and each number lights from muted to ember as the line reaches it. Colour only, never text opacity, so contrast holds at every scroll position; off under reduced motion and when paused.
- **Strike** (interaction, home hero): a tap or click on the open field (not a link or button) sends a ripple out through the world from that point: a thin front travelling 1.5 field units a second that bends and brightens the contours it passes and dies away within about 4 s. It is weighted to zero inside the reference, so the circles round the full stop never feel it. Renderer-only (the static frames and `field-core.js` are unchanged); a crosshair marks the open field; off when paused. Phones get it on tap: their first direct touch of the field.
- **Field** (ambient + interaction): world time advances at `speed` (studio 0.018/s); scrolling out of a field moves its world on (2.4 world-time units across the hero; never the origin; off when paused); the pointer push (a well of radius ~1 unit) eases in over ~200 ms and settles in ~1 s, with a soft lens that brightens the contours it bends — both weighted to zero inside the reference; static frame → live cross-fade `--dur-reveal`.
- **State** (functional): N10 nav morph (520 ms); map readout crossfade; walkthrough packet travel (`360 ms + path length`, ease-out cubic).
- **3D marks** (expressive + functional): the hero mark, method glyph and enclosure drawn as lit solids (`aperture-3d.js`, `marks-3d.js`, self-hosted three.js 0.170.0, MIT) in the place and size of the flat art, which stays as the fallback. The hero mark assembles once (2.4 s) and holds still; marks tilt toward the pointer or turn when dragged and ease back. The enclosure's ember dot travels Models → Agents → Your data; its dotted ring turns once every 40 s (ambient: pausable).
- **Interruption**: any new state supersedes the old at once (no queued animations); dragging takes over from any idle motion; pausing stops ambient motion at the current frame.

**Pause control and reduced motion.** `site.js` keeps one preference: it follows `prefers-reduced-motion` until the visitor presses *Pause motion* (hero and every footer), then remembers their choice on this device (`localStorage` `zs-motion`). Paused or reduced, ambient and expressive motion stop and the designed static composition shows: the static field frames, the flat marks, the principles mark at rest. Reduced motion also turns narrative motion into ≤ 150 ms fades. Nothing flashes; nothing loops faster than 3 per second.

**Quality tiers** (`html[data-tier]`, from `site.js`): 0 — Save-Data or 2G: static frames only, no 3D. 1 — under 4 cores or 4 GB: field at half resolution, 24 fps idle, no 3D. 2 — standard: ¾ resolution, DPR ≤ 1.5, 30 fps idle / 60 fps while the pointer moves; 3D on fine pointers after idle, on touch only when the visitor reaches for the mark. 3 — 8+ cores, 8+ GB, fine pointer: full resolution, DPR ≤ 2. Pausing snaps a 3D assembly in progress to its end; pointer tilt (functional) still eases back within about a second. Any tier steps its resolution down (to 0.4) if frames keep arriving late. Software GL (SwiftShader, llvmpipe) keeps the static frame.

## Dynamism benchmark

The owner named OpenRouter's site (2026-12-04) as the benchmark for how alive the experience should feel: a hero that never stops, live-feeling numbers, and a small working interface in every section. Zero State's answer uses only true material: the field and the drifting portfolio glyphs, numbers counted from the portfolio itself, the status rail of real postures, the self-walking map readout, the method chapter (the flow on smaller screens), the request trace (illustrative, labelled), the closing bookend that returns the field to zero, and the Local intelligence walkthrough. Nothing is a fabricated metric; simulated or “plausible” live values are ruled out.

## Rendering architecture

- One rendering system for generative visuals: `assets/field/`. `field-core.js` (the maths, shared by browser and Node; its GLSL port sits beside the JS), `field-signatures.js` (the per-entry signatures; only dossiers, the field index and the Node tools load it, never the home), `field-render.js` (WebGL2 setup, one full-screen triangle, the frame loop), `field-worker.js` (hosts the renderer on an `OffscreenCanvas` so compiles and frames never block the page), `field-gl.js` (DOM side: geometry, pointer, visibility, fallback to the main thread).
- A field host is `<div class="field" data-field="<key>" aria-hidden="true">` holding `<img class="field__static">`. `data-field-origin` (selector), `data-field-at` (point inside it, fractions), `data-field-unit` (field unit as a fraction of the origin's width), `data-field-live="off"` (static only). `site.js` places the static frame and starts the live field only when the host nears the viewport, after idle, with motion on and tier > 0.
- One WebGL context per field on screen; the field index uses one at a time (the tile under the pointer or in focus).
- three.js stays for the 3D marks only and never loads before the visitor acts: on capable fine-pointer devices the hero mark loads on the first pointer move, scroll or key press and the method/enclosure marks as their sections approach; on touch, the hero mark on its first tap, and the method/enclosure marks once the visitor scrolls near them (tier 2+) or taps either one (tier 1). Lighthouse never scrolls, so none of this reaches a lab run.
- Mark sizes: the hero mark is `min(70%, 19rem)` wide below 60rem and `min(116%, 34rem)` above, where it may reach a little past its column into the gap and the page margin (at least 28 px clear of the copy at every width). The nav mark is 24 px wide.
- Progressive enhancement throughout: every page works with no JS (static frames, plain catalogue, the walkthrough as an ordered list).

## Interactive patterns

- **Walkthrough** (`local-walk.js`): a diagram and a stepper; choices are radio groups; the narration is a polite live region; approval is a real button that gates the next step; a sample audit log grows as you go; phones get their own tall diagram. It is labelled “Illustrative · synthetic data · connects to nothing” and makes no network request (tested).
- **Field index** (`work-index.js`): built from the catalogue at run time; each tile carries the entry's own evidence art under its signature field (the field keeps to the tile's rim and reference; wide key art sits whole between title and status; pointing at or focusing a tile shows the art at full strength); the full posture line is always visible (never hover-only); a toggle switches to the plain catalogue.
- **Business path**: every page reaches contact in one step (nav *Begin here*, footer, the walkthrough's sibling CTA) without passing through any experimental UI.

## Microinteractions stance

- Silent success; no toasts.
- Focus rings appear instantly (2 px, focus token, never animated).
- One hover signal per element. Nothing essential depends on hover.

## CTA voice

- Primary: Outlined pill, ember border; fills ember on hover. Solid variant for the closing email and the walkthrough's next step.
- Secondary: Underlined text link, rule-coloured underline that turns ember.
- Labels are verbs and never wrap.

## Accessibility policy (WCAG 2.2 AA)

- Keyboard: every control reachable and operable; visible focus; the tour dialog traps and returns focus; Escape closes sheets and dialogs.
- Moving content: a pause control beside the field and in every footer (2.2.2); reduced motion honoured; no flashing (2.3.1).
- Decoration (`.field`, glyphs, 3D canvases except the draggable hero mark) is `aria-hidden`; diagrams carry a text alternative and their content is also in text.
- Contrast: body text ≥ 4.5:1, large text ≥ 3:1 on paper; field lines are decoration and sit under 22 % behind text.
- Targets ≥ 24 px (2.5.8); toggles and walkthrough choices ≥ 32–44 px.
- 320 px to ultrawide without horizontal scroll; zoom to 200 % reflows; landscape phones keep the CTA above the fold.

## Budgets

- First-party JS on the home ≤ 64 KB uncompressed for the boot path (chrome, home, ask, field), plus ≤ 10 KB for the ambient modules (hero drift, request trace); `npm test` fails if any script the home runs is left out of both. three.js (~690 KB) never on first view.
- Static field frames ≤ 80 KB (studio, reference: hero-scale) / 40 KB (signatures) uncompressed (enforced).
- Hero mark ≤ 35 KB on phones (640 w AVIF).
- Lab targets (Lighthouse, mobile profile: Moto G Power emulation, simulated slow 4G, 4× CPU): performance ≥ 90 and accessibility ≥ 95 on the home and representative inner pages; LCP ≤ 2.5 s; CLS ≤ 0.1; TBT ≤ 200 ms. Field targets (INP ≤ 200 ms, LCP, CLS at p75) are read from real-user data once analytics provides it; lab and field numbers are never mixed.

## Browser support

From `browser-support-2026-12.md` (webstatus.dev + MDN BCD, 2026-12-03): WebGL2, OffscreenCanvas, AVIF, variable fonts and `content-visibility` are Baseline. Scroll-driven animations are Baseline newly (Firefox 159, Safari 26) and stay behind `@supports`. Cross-document view transitions run in Chrome 126+ and Safari 18.2+ and are a pure enhancement (Firefox navigates normally). WebGPU is not used (incomplete in Firefox and on some platforms). `interpolate-size`, `dialog closedby` and `prefers-reduced-transparency` are not used.

## Asset pipeline and provenance

- Field frames: `node scripts/field/build.mjs` (writes `assets/field/*.svg`; `--check` runs in `npm test`). Concept boards: `node scripts/field/raster.mjs`.
- Hero mark derivatives: `scripts/assets/hero-mark.sh` (640/1200 AVIF and WebP from the owner-supplied retina PNG).
- Every asset's source, method and licence is logged in [`assets/PROVENANCE.md`](assets/PROVENANCE.md). Concept art is labelled as concept; no screenshot, capability, release state, endorsement or gameplay is fabricated.

## QA procedure

1. `npm test` (static validation, field maths tests, frame sync, budgets, no-network checks, Ask worker tests).
2. Visual: Playwright screenshots at 320, 390, 834, 1440 and 2560 px for every page; with motion on, paused, and `prefers-reduced-motion`; no horizontal scroll.
3. Motion: the field animates, pauses at once, the preference persists across reloads, resuming restarts it.
4. Walkthrough: every scenario runs; approval gates the flow; zero network requests.
5. Lighthouse mobile and desktop on the home and representative inner pages; axe on the same pages.
6. Console clean except expected local-only messages (the Ask widget probing its local worker).

## What pages MUST share

- The mark and wordmark (`assets/brand/`, `assets/danny-email-bundle/`).
- The tokens in `tokens.css`, the two faces, the CTA voice, the pause control.
- The symbol system and the field system for every portfolio entry.

## What pages MAY differ on

- Macrostructure within the family above; the field signature.
- Whether a page carries scroll-linked or ambient motion (home, work and dossiers may; legal pages do not).

## Exports

### tokens.css

See [`tokens.css`](tokens.css) — the canonical source.

### DTCG `tokens.json`

```json
{
  "color": {
    "paper": {
      "$value": "oklch(13% 0.008 65)",
      "$type": "color"
    },
    "ink": {
      "$value": "oklch(93% 0.018 80)",
      "$type": "color"
    },
    "muted": {
      "$value": "oklch(65% 0.012 70)",
      "$type": "color"
    },
    "rule": {
      "$value": "oklch(31% 0.01 65)",
      "$type": "color"
    },
    "accent": {
      "$value": "oklch(72% 0.14 50)",
      "$type": "color"
    },
    "focus": {
      "$value": "oklch(78% 0.17 50)",
      "$type": "color"
    }
  },
  "font": {
    "display": {
      "$value": "Geist",
      "$type": "fontFamily"
    },
    "body": {
      "$value": "Geist",
      "$type": "fontFamily"
    }
  },
  "duration": {
    "micro": { "$value": "120ms", "$type": "duration" },
    "short": { "$value": "220ms", "$type": "duration" },
    "long": { "$value": "480ms", "$type": "duration" },
    "morph": { "$value": "520ms", "$type": "duration" },
    "passage": { "$value": "4800ms", "$type": "duration" }
  }
}
```
