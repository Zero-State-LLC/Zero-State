// Zero State · the per-entry field signatures (design.md § Art direction). Keys match assets/glyphs.svg
// (#g-<key>); each sets a mode and a few numbers, anything unset comes from STUDIO. Importing this file
// registers them with field-core.js; only dossiers, the field index and the Node tools load it.
import { SIGNATURES } from './field-core.js';

Object.assign(SIGNATURES, {
  noema:        { mode: 'world', seed: 11, freq: 0.5, warp: 1.6, amp: 1.5, density: 8, speed: 0.010 },
  hexwire:      { mode: 'hex', seed: 23, freq: 0.75, amp: 1.0, density: 6, warp: 0.15 },
  jchain:       { mode: 'chain', seed: 31, density: 7, amp: 1.1 },
  patchhive:    { mode: 'interference', seed: 41, freq: 2.6, amp: 1.1, density: 6, warp: 0.25 },
  pawl:         { mode: 'ratchet', seed: 53, freq: 1.1, amp: 1.0, density: 6, speed: 0.03 },
  psyfi:        { mode: 'interference', seed: 61, freq: 4.0, amp: 0.8, density: 8, speed: 0.024, warp: 0.2 },
  blackdog:     { mode: 'wave', seed: 71, freq: 1.7, amp: 1.0, density: 7 },
  surveillance: { mode: 'sweep', seed: 83, freq: 0.9, amp: 2.1, density: 7, speed: 0.05 },
  waykin:       { mode: 'meander', seed: 97, freq: 0.9, amp: 1.0, density: 7 },
  hollersports: { mode: 'terrace', seed: 101, freq: 0.45, amp: 1.5, density: 5, warp: 0.3 },
  marigold:     { mode: 'terrace', seed: 107, freq: 0.6, amp: 1.6, density: 6, warp: 0.6 },
  slosh:        { mode: 'wave', seed: 113, freq: 0.9, amp: 0.75, density: 8, speed: 0.04 },
  autogive:     { mode: 'drift', seed: 127, freq: 0.6, amp: 1.3, density: 6, warp: 0.5 },
  zzthis:       { mode: 'hex', seed: 131, freq: 1.1, amp: 0.8, density: 7, warp: 0.1 },
  suas:         { mode: 'chain', seed: 137, density: 6, amp: 1.3 },
  orchestra:    { mode: 'interference', seed: 149, freq: 1.7, amp: 1.3, density: 6, warp: 0.3 },
  hyperlex:     { mode: 'world', seed: 151, freq: 0.8, warp: 2.0, amp: 1.2, density: 7, speed: 0.03 },
  kubrick:      { mode: 'wave', seed: 157, freq: 0.6, amp: 0.8, density: 9 },
  'neon-genie': { mode: 'sweep', seed: 163, freq: 1.0, amp: 2.2, density: 6 },
  'sigil-forge':{ mode: 'hex', seed: 167, freq: 0.55, amp: 1.2, density: 6, warp: 0.9 }
});

export { SIGNATURES };
