# Motion identity — concepts explored

Brief: an original computational visual language built from “The world moves. The reference remains.”: a fixed origin inside a changing field. No generic neural-net art, random particle clouds or gratuitous neon; recognisable with all animation off.

Every concept was rendered from the same deterministic maths (`assets/field/field-core.js`) with `scripts/field/raster.mjs`, so the comparison is like for like. Board: [`evidence/concepts-board.jpg`](evidence/concepts-board.jpg) (top row: the chosen field at two moments; middle: a stronger world, and the tick lattice; bottom: interference and terraces).

| Concept | What it is | Verdict |
|---|---|---|
| **A · Reference field (chosen)** | Contour lines of an evolving scalar field; inside `R0` the isolines are exact circles split on the mark's 45° axis with a clear lane; the world takes over by `R1`. | Reads as the headline without explanation. The reference is literally untouchable (proved by test). Works as a static frame, a live shader and a print. Topographic language suits “observatory”. |
| B · Vector-tick lattice | Short strokes on a grid aligned to the field's tangent | Rejected: looks like a generic vector-field demo; the reference disappears into the lattice. |
| C · Interference | Moving wave sources interfering around a fixed one | Rejected as the studio field (busy, reads as “audio”), kept as the signature mode for PatchHive, PsyFi and Orchestra, where oscillators are the subject. |
| D · Terraces | The world quantised into stepped bands | Rejected as the studio field (seams, noisy edges), kept as the signature mode for Marigold Market and Hollersports, where sorting and scoring are the subject. |

## Signatures

Each portfolio entry gets its own world with the same reference, palette and line weights: [`evidence/concepts-signatures.jpg`](evidence/concepts-signatures.jpg). Iteration notes: the first pass made every signature look alike (the reference dominated and the world barely reached the frame), so signatures use a smaller reference (`R0 0.6`, `R1 1.5`); the first hex mode produced flat terraces with no lines, so it became concentric hex rings per cell; a line-simplifier bug collapsed closed loops (fixed in `scripts/field/build.mjs`, see `simplify`).

## Composition decisions

- The orbit rings around the hero mark were removed: the field's reference circles are the orbits now, and two ring systems competed.
- The reference radius on the home equals the old inner orbit (0.34 × the mark's width), so the ember ring sits between the mark and the wordmark and never crosses the tagline.
- The field fades out before the copy column (22 % at most behind the lede on desktop; a vertical fade under the mark on phones), so the headline always sits on quiet paper.
