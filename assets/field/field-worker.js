// Zero State · the reference field — worker host. All WebGL work happens here, off the main thread.
import { createFieldRenderer } from './field-render.js';

let field = null, ready = Promise.resolve();
self.onmessage = (e) => {
  const m = e.data;
  // every message waits behind init, which first loads the per-entry signatures when the key is one
  ready = ready.then(async () => {
    if (m.type === 'init') {
      if (!/^(studio|reference)$/.test(m.key)) await import('./field-signatures.js');
      field = createFieldRenderer(m.canvas, m.key, m.tier, (type, data) => self.postMessage({ type, data }));
      if (field && m.patch) field.set(m.patch);
    } else if (m.type === 'set') field?.set(m.patch);
    else if (m.type === 'destroy') { field?.destroy(); self.close(); }
  });
};
