// Zero State · the reference field — worker host. All WebGL work happens here, off the main thread.
import { createFieldRenderer } from './field-render.js';

let field = null;
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'init') {
    field = createFieldRenderer(m.canvas, m.key, m.tier, (type, data) => self.postMessage({ type, data }));
    if (field && m.patch) field.set(m.patch);
  } else if (m.type === 'set') {
    field?.set(m.patch);
  } else if (m.type === 'destroy') {
    field?.destroy();
    self.close();
  }
};
