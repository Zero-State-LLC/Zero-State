# Scorecard — the reference field (2026-12-04)

**Verdict: the 9.5 target is not met.** Independent reviewers (a separate model, Claude Sonnet 5.5, briefed without this session's own assessment) scored the branch **6.9**, then **7.4** after one round of fixes; fresh reviewers then gave **7.4**, **7.9** after the hero was rebuilt as the field and the dynamism benchmark added, **7.6** on the next pass, **7.7** after the closing bookend, the phone flow and the About pull, and **8.4** after the map's own field, the tile art and the dossier reading lines (round 7). The lab numbers below meet every performance and accessibility target. What keeps the visual score down is listed at the end, with what would move it.

References named in every score: Active Theory, Resn, Locomotive, Antinomy (expression); Linear, Vercel (product craft).

## Independent review

| Category | Round 1 | Round 2 | Reviewer's evidence (round 2, condensed) |
|---|---|---|---|
| Originality | 7.0 | 7.5 | The field behind the mark and on every tile and dossier is a system; no moment unique to the studio yet. |
| Brand coherence | 8.0 | 8.5 | HexWire's art on its own hex field; document pages carry the band; nothing drops out of the brand. |
| Typography | 7.5 | 7.5 | Unchanged; mono micro-labels small. (Tile status raised to 12.8 px after round 2.) |
| Composition | 6.5 | 7.5 | Work is a clean grid with names aligned; map readout filled; gaps remain. (Section rhythm tightened after round 2.) |
| Motion | 6.0 | 6.5 | Pointer response and scroll-linked world not verified from stills (verified here, below). |
| Interaction | 6.5 | 7.0 | View toggle, pre-filled readout, gated approval. |
| Storytelling | 7.0 | 7.0 | Same copy (out of scope). |
| Assets | 6.0 | 6.5 | Evidence art on its field helps; the art itself is owner-supplied and uneven. |
| Technical sophistication | 7.0 | 7.5 | Lazy 3D, worker rendering, view toggle, static bands. |
| Mobile | 6.5 | 6.5 | Carried over; not re-reviewed in depth in round 2. |
| Accessibility | 6.5 | 6.5 | Judged by eye; the measured results below differ (axe: no violations; Lighthouse 100). |
| Performance (perceived) | 7.5 | 7.5 | Fast. |
| Commercial clarity | 7.0 | 7.0 | Copy and offer out of scope. |
| **Overall** | **6.9** | **7.4** | “Clearly tighter and more consistent, but still short of 9.5.” |

**Round 3 (a fresh reviewer instance, not shown rounds 1–2): 7.4.** Highest: brand coherence 8.5 (“the line is literally enacted: the ring stays, the field changes”), commercial clarity 8. Lowest: composition 6.5 (“the hero is composed exactly like production, so the redesign reads as a skin”), assets 6.5. Its single biggest lever: make the hero itself the field. Acted on after round 3: the hero is now the field, full-bleed, with its origin pinned to the headline's full stop; field edges fade instead of stopping; the hex lattice bug (banding) is fixed; the phone walkthrough docks its controls; the work tiles show full posture lines and the index starts above the fold. Not yet re-scored by a reviewer after these changes.

**Round 4 (another fresh reviewer, full live coverage at 1440 and 390, benchmarked on openrouter.ai for dynamism): 7.9.** Originality 8.5, brand coherence 9, typography 7.5, composition 7, motion 8, dynamism 6.5, interaction 8, storytelling 8, assets 7, technical sophistication 8.5, mobile 7, accessibility (observed) 7.5, performance (perceived) 8, commercial clarity 8. Acted on after round 4: a working interface in the home's Local intelligence section (the request trace), a halo that keeps contour lines out of the headline's letters, fewer drifting glyphs, evidence art in every field-index tile, the phone walkthrough's diagram clear of the dock, and the method field behind its copy. Not yet re-scored after these changes. Rejected from round 4: “make the numbers tick with plausible live values” (fabricated data).

**Round 5 (another fresh reviewer, full live coverage, same brief as round 4): 7.6.** Rounds 4 and 5 differ by 0.3 with only small changes between them, which is the spread to expect between reviewers. Highest: originality 8, brand coherence 8.5, technical sophistication 8, performance 8. Lowest: dynamism 6.5, mobile 6.5, composition 7, storytelling 7. It found real defects, all fixed after round 5: a console error (the trace's packet could read a frame timestamp earlier than its start and set `cx` to NaN), the map walk stopping when the page scrolled under a resting cursor, the method beats changing only a bullet (each beat now brings its own part of the copy forward), a dark band under the hero, weak contrast of tile status over art. Its biggest lever, an OpenRouter-style module from true data only, became the status rail of real postures under the hero. Not re-scored after these fixes.

**Round 6 (another fresh reviewer, same brief plus the phone method, the closing and About): 7.7.** Originality 8.5, brand coherence 8.5, typography 7.5, composition 7, motion 8, dynamism 6.5, interaction 8, storytelling 7.5, assets 7, technical sophistication 8.5, mobile 7.5 (up from 6.5: the claim leads on phones and the method flows), accessibility (observed) 7, performance 8, commercial clarity 7.5. Its words on the closing: the field “draining to concentric rings pays it off”. Its pass was interrupted once when the local server stopped, and resumed after a restart. Defects it found, fixed after round 6: the method chapter's dimmed copy faded to 2.4:1 (a WCAG 1.4.3 failure axe could not see in the scroll-driven state; it now steps down to the muted ink, 6.2:1); a strip of the next section showing at the fold on large screens (the hero and rail now fill the first screen); the shortest capability card's paragraph sitting 13 px low (grid rows stretched to the tallest sibling); the request trace set too small. Its levers, acted on: the map now stands on its own field, which bends round whichever entry the readout shows (the page no longer goes still after the method); tile art shows at full strength on hover, with wide key art no longer cropped; dossier headings stay beside their sections with a reading line; the walkthrough on phones centres each step's active node between the nav and the dock. Not re-scored after these fixes.

**Round 7 (another fresh reviewer, same brief, after the round-6 levers): 8.4.** Originality 8.8, brand coherence 9.0, typography 8.3, composition 8.2, motion 8.5, dynamism 7.3 (up from 6.5), interaction 8.2, storytelling 8.0, assets 8.5, technical sophistication 8.8, mobile 8.0, accessibility (observed) 8.3, performance (perceived) 8.5 under heavy machine load, commercial clarity 8.6. This reviewer scored higher across the board than rounds 4–6, so part of the rise is reviewer spread; dynamism and mobile rose in every round since the levers. Fixed after round 7: the method's three beats now show three different worlds (calm, turbulent, then the reference widening into calm rings) on a shorter track (200 svh); the map's groups keep their hues (stepping the others back left one orange family); each dossier's own world continues behind its document; the phone nav pill no longer touches the screen edges; the footer reads as one row per kind of link; tile status sits on a firmer scrim. Found while acting on it: inner pages were hiding their only *Pause motion* control (the `js` class was set on the home only), now fixed and guarded by `npm test`. Not re-scored after these fixes.

Round-1 problems: nav overlap fixed; work tiles and duplicate catalogue fixed; map readout mostly fixed; walkthrough partly fixed (the failure state was not reached in the reviewer's scripted run; see the verification below); evidence-art mismatch, footer and document pages partly fixed; dead zones and partner-logo mismatch not fixed (the logos follow each partner's brand rules).

## Measured (lab), before → after

Lighthouse 12.3.0, mobile profile (Moto G Power emulation, simulated slow 4G, 4× CPU) unless marked desktop. “Before” is production (`a286480`). “After” is this branch served locally with gzip, as GitHub Pages serves it. Lab only; no field (real-user) data is claimed.

| Page | Perf | A11y | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|
| Home (mobile) | 47 → **99** (median of 3: 99/99/99) | 96 → **100** | 5.2 s → **1.9 s** | 2,410 → **0 ms** | 0 → 0 | 595 → **≈240 KiB** |
| Home (desktop) | 94 → **100** | 96 → **100** | 1.0 s → **0.4 s** | 180 → **10 ms** | 0 → 0 | 591 → 240 KiB |
| Work | 97 → **98** (median of 3: 78/98/99) | 100 → 100 | 2.1 s → **1.8 s** | 100 → **130 ms** | 0 → **0** (all three runs) | 2,033 → **≈200 KiB** |
| Local intelligence | 96 → **96–97** | 96 → **100** | 1.8 s → **1.7 s** | 210 → **190 ms** | 0 → 0 | 283 → 119 KiB |
| HexWire | 95 → **97** (median) | 96 → **100** | 2.8 s → **2.4 s** | 100 → **20 ms** | 0 → 0 | 479 → 228 KiB |
| About | — → **99** (median) | — → **100** | 1.8 s | 0 ms | 0 | 110 KiB |

The table is from 2026-12-04. The changes after round 6 (the map's field, tile art, dossier reading lines, the walkthrough's camera) were checked functionally but not re-measured with Lighthouse: on 2026-12-05 the machine's load average was 240–330 (a browser helper and the system malware scanner), which makes lab numbers noise. `npm test` still enforces the JS budgets (home boot path 63.6 of 64 KB).

Best practices reads 96 locally only because the Ask widget probes its local dev worker (`localhost:8787`); production has no such request. The machine was under heavy unrelated load during measurement (load average 11–24, from system indexing and other apps); single runs swung by up to 20 points, so pages marked “median” report the middle of three runs.

## Verified behaviour

- **The reference remains, in rendered pixels**: two frames of the live hero 12 s apart, compared pixel by pixel. Within 85 % of the reference radius around the full stop, **0.00 %** of pixels changed; out to 95 %, 0.51 % changed, all within 8 px of the ring and by at most 12/255 (anti-aliasing from the moving lines just outside it). Beyond the transition, 12.3 % of the world changed ([`evidence/motion-time.jpg`](evidence/motion-time.jpg), the black disc in the difference map). Pointer response: [`evidence/motion-pointer.jpg`](evidence/motion-pointer.jpg). Method chapter beats: [`evidence/motion-chapter.jpg`](evidence/motion-chapter.jpg).

- **axe-core, 2026-12-05**: after the round-7 fixes, 11 pages (home, about, work, local intelligence, contact, privacy, HexWire, Pawl, Kubrick, Autogive, SUAS) at 1440 and 390 px: no violations. Earlier the same day, 15 pages: none except `roost.html` (the standalone game page, untouched by this branch: three pre-existing issues, logged in `docs/handoff/NEXT.md`). One contrast hit on the phone home's tour button was a frame of its reveal fade under heavy load; with the reveal finished the button is dark ink on the accent and passes.
- **axe-core 4.10 (WCAG 2.0/2.1/2.2 A/AA + best practice)**: no violations on 17 pages at 1440 and 390 px (34 renders) in one run on the final branch (a later run flagged one transient contrast violation that did not recur in 16 repeat runs across the same pages): home, work, local intelligence, HexWire, Noema, Pawl, Autogive, Kubrick, SUAS, about, contact, philosophy, collaborators, privacy, terms, media/HexWire, 404.
- **Layout sweep**: 33 pages × 320, 390, 834, 1440, 2560 px = 165 renders; no horizontal overflow, no unexpected console errors; network hosts: the site and the local Ask probe only. Re-run on 2026-12-05 after round 6 and again after the round-7 fixes: the 32 sitemap pages × 320, 375, 768, 1024, 1440 px = 160 renders each time, no horizontal overflow or page errors.
- **Motion**: the field animates; *Pause motion* stops it (pixel-identical frames 1.5 s after pressing); the choice persists across reloads; resuming restarts it; no page errors. Reduced motion and no-JS render the designed static compositions (`fallback/` screenshots).
- **Walkthrough**: all five scenarios run; approval gates the flow; the safety-check failure flags *STOPPED · NOTHING SENT* on the guard and severs the outbound link ([evidence](evidence/)); zero network requests during the walkthrough.
- **Field contract**: `node --test scripts/field/field.test.mjs` proves the origin never moves with time or pointer, the world does, and the GLSL port keeps the JS constants.
- **CI**: `build` and `pawl` green on the PR.

## What still falls short of 9.5, and what would move it

1. **Dynamism against OpenRouter (6.5 in rounds 4–6).** OpenRouter's level comes from live product data: model tables, provider uptime, usage charts. This site has no live data to show and simulates none (owner rule: numbers stay true). Everything that moves is real material: the field and its drift, numbers counted from the portfolio, the status rail of real postures, the self-walking map (now on its own field), the method, the request trace (illustrative, labelled), the closing. The remaining gap is a live data source, for example release events or build status from the repositories, which needs the owner's choice of what to publish.
2. **Evidence art** is owner-supplied concept art of uneven style (HexWire's portrait poster, Pawl's photoreal render). A consistent art-direction pass needs source material from the owner; generating replacements would fabricate evidence.
3. **Inner pages read as documents (composition 7).** Dossiers open on their own field, and their headings now stay beside their sections with a reading line; turning *In short* and *Built with* into modules is a content change for the owner's review.
4. **Partner logos** on the supported-by wall follow each partner's brand rules; a uniform treatment needs their permission.
5. **Copy and offer** were out of scope; storytelling (7.5) and commercial clarity (7.5) moved only with structure, not words.
