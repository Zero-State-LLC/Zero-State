# Asset provenance and licences

Every asset added or derived from 2026-12-04 on is listed here with its source, the method that produced it and its licence. Earlier third-party components are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Concept art stays labelled as concept on the pages that show it; nothing here is a fabricated screenshot, capability, release state, endorsement or piece of gameplay.

| Asset | Source | Method | Licence |
|---|---|---|---|
| `assets/field/studio.svg`, `assets/field/sig-*.svg` | Generated | `node scripts/field/build.mjs` from `assets/field/field-core.js` (marching squares at world time 0, simplified); deterministic, checked by `npm test` | Original Zero State work, ZSPL-1.0 |
| `assets/field/field-*.js` | Written for this site | — | Original Zero State work, ZSPL-1.0, except the `hash33` function in `field-core.js`, which ports David Hoskins' “Hash without Sine” (MIT; notice in `THIRD_PARTY_NOTICES.md`) |
| `assets/brand/zero_state_logo_640.webp`, `zero_state_logo_640.avif`, `zero_state_logo_1200.avif` | Owner-supplied `assets/danny-email-bundle/retina/zero_state_logo_retina.png` (the mark is unchanged) | `scripts/assets/hero-mark.sh` (Pillow Lanczos resize; cwebp q82; avifenc q62) | Zero State mark; all rights reserved |
| `assets/*/*-720.avif` (17 dossier evidence images) | The existing `*.webp` evidence image beside each | `python3 -I scripts/assets/evidence.py` (Pillow resize to 720 px; avifenc q60) | Same as the source image; each page's caption and posture are unchanged |
| `assets/*/*-720.webp` (17 catalogue images) and `assets/products/slosh-hero-still.webp` (2026-12-05) | The existing `*.webp` evidence image beside each; owner-supplied `assets/products/slosh-hero.gif` (unchanged; the Slosh dossier still shows the animation) | `python3 -I scripts/assets/catalogue.py` (Pillow resize to 720 px, WebP q80; for the GIF, its first frame with content, WebP q82) | Same as the source images; used in the Work catalogue and field index only (a still there, so nothing keeps moving after the visitor pauses motion) |
| `assets/og-image.png` (replaced 2026-12-04; the previous card is in git history) | The mark (owner-supplied, unchanged), `assets/field/studio.svg`, the Geist faces | `scripts/assets/og-card.html` rendered at 1200 × 630 by `scripts/assets/og-card.mjs` (Playwright, Chrome) | Zero State mark and original work; all rights reserved |
| `docs/redesign/evidence/*.jpg` | Screenshots of zer0state.com (before) and of this branch (after), and concept renders | Playwright + Chrome; `scripts/field/raster.mjs` | Documentation of Zero State's own site |

Tools used, none shipped to visitors: Playwright 1.49.1 (Apache-2.0), Lighthouse 12.3.0 (Apache-2.0), axe-core 4.10.2 (MPL-2.0), Pillow, cwebp (BSD), avifenc / libavif (BSD-2-Clause). Blender and Meshy were not used: no part of this work needed 3D beyond the existing marks.
