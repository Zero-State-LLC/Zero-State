# Intent — Product stages: every product page shows the product first

Status: **accepted by the owner on 2027-01-01** ("Build all twelve"), with the default answer to each open question below.

## Problem

The owner asked on 2027-01-01 that "all of the product pages on our website should look at least this
good", pointing at <https://tomislavrupic.github.io/PXL-Astra/>.

That page opens on the product's own title art, its own colors, a large real picture of the product and
something to play, all in the first screen. Our twelve product pages open on the studio's palette, a
contour field and a small abstract glyph. Where there is a product picture it sits below the hero, nothing on the page can
be tried, and a game, a wristwatch toy and a test gate all look like the same document.

## Proposed outcome

All twelve pages in `products/` move from the dossier to a **product stage**. One shared layout
(`stage.css`), one look per product.

1. **First screen**: the product's title art or wordmark, one line of claim, the way to get it, its status,
   and the real product shown large. On a phone the way to get it comes before the picture.
2. **Something to try**: one small interactive piece per product (table below).
3. **Two or three short sections** made from the product's real screens, art or output.
4. **The record**: Built with and Changelog stay word for word, set quieter at the end.
5. Zero State's nav, footer, type, pause control and accessibility rules stay as they are.

| Product | Shown large | To try | Material |
|---|---|---|---|
| HexWire | Combat screen on a phone | Five-step tour of one turn, zooming into the real screen | In repo. **Concept built** |
| Slosh | Watch with live water | Tilt, tap, and switch between fifteen waters | Product repo. **Concept built**, see question 2 |
| Marigold Market | Gameplay cards, hero art | Clear a shelf by matching three | In repo |
| Noema | WATCH and MAP screens | Switch views, then open the live world | Product repo |
| Pawl | Terminal with recorded Pawl output | Pick a change and see the recorded verdict | To record from v0.5.0 |
| J-Chain | A board thread | Page through posts | In repo; only published posts |
| Waykin | Lira | Switch between Lira's forms | Product repo renders |
| PatchHive | Workspace screen | Follow one patch across the rig | Product repo; not `dashboard-concept.jpg` |
| PsyFi | The field | Change the field and watch it settle | Public product repo |
| Surveillance Survivor | Title art | Stay out of a sweeping beam, labeled illustrative | In repo; see question 3 |
| Hollersports | Hero art | Change an input and see its fingerprint change, labeled illustrative | In repo. On hold status stays visible |
| BlackDog | Scope trace | Play short hand-written Faust programs, labeled as not model output | To make; no product imagery exists |

`design.md` changes in the same work:

- Product pages use the product stage. Skills, clients, community and the media kit stay dossiers.
- Inside `<main>` on a product page, color, title art, corner radius, glow and shadow belong to the product.
  The locked studio palette and "no drop shadows, no glow filters" keep applying everywhere else.
- The contour-field signature stays in the portfolio index and leaves the product hero.

Delivered in three pull requests so each can be judged: the shared layout with HexWire and Slosh; the live
products (Marigold Market, Noema, Pawl, J-Chain); then the other six.

Out of scope: new claims, prices or release states; `privacy.html` and `terms.html`; workflows and workers;
the static mark and identity motion; the five skill, two client and one community pages on the same template.

## Affected users / systems

Visitors to the twelve product pages. `products/*.html`, a new `stage/` folder, `design.md`,
`assets/PROVENANCE.md`, and new checks in `scripts/validate-site.js` (added to, never loosened).

## Constraints / non-goals

- Real material only. No invented screenshots, features or numbers. Anything illustrative says so on the page.
- Pages must read fully with JavaScript off and hold still under reduced motion or the pause control. A line
  that says something is running only shows while it is.
- WCAG 2.2 AA, targets at least 24 px, checked at 320, 390, 834, 1440 and 2560 px.
- Budget: first load at most 1.2 MB, LCP at most 2.5 s on the mobile Lighthouse profile.
- Every new image gets a line in `assets/PROVENANCE.md`.

## Open questions

The owner decides all four. The default applies if acceptance does not mention the question.

1. **May product pages carry their own colors, title art and glow?** Accepting this intent is a yes.
2. **May Slosh's shader source be public?** The live water runs the app's own shader, and the Slosh repo is
   private and proprietary. A live version puts that source on a public page, and it cannot be taken back.
   Default: **no**, and the page uses recorded clips of the same water.
3. **May Surveillance Survivor use gameplay shots from the private SS-godot repo?** They show a different
   edition from the iPhone one the page describes. Default: **no**, title art only.
4. **Do the skill, client and community pages follow later?** Default: not in this work.

New lines of copy (tour steps, water names, section headings) are in the pull requests for review.

## Verified / assumed claims

| Claim | Label | Basis |
|---|---|---|
| Twelve product pages share one template, with any product image below the hero | `OBSERVED` | Read at `d314271` |
| Both concepts have no horizontal overflow or page errors at the five widths | `OBSERVED` | Headless Chromium, 2027-01-01 |
| Both concepts pass axe WCAG A/AA rules at 390 and 1440 px | `OBSERVED` | axe-core 4.10.2; automated rules only |
| Both hold still under reduced motion and render with JavaScript off | `OBSERVED` | Same run |
| First load at 1440 px: HexWire 987 KB, Slosh 333 KB | `OBSERVED` | Local server, no cache |
| Both run at a 6 ms median frame on one desktop PC | `OBSERVED` | 180 frames in headless Chromium |
| Slosh's live water is smooth and easy on battery on a phone | `NOT_COMPUTABLE` | No physical phone has been tested |
| The LCP budget is met | `NOT_COMPUTABLE` | Lighthouse has not been run on the concepts |
| Product repos hold enough real material for the other ten pages | `INFERRED` | Files listed and sampled, not yet laid out |

## Author / date

- Author: Claude Code, drafted for the owner
- Date: 2027-01-01
