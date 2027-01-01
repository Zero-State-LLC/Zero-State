#!/usr/bin/env node
// Product stages · checks for the pages in products/ that use the shared stage layout (design.md § Product stage).
// `verify()` returns one message per problem; scripts/validate-site.js runs it as part of `npm test`.
const fs = require('fs');
const path = require('path');

const FIRST_LOAD_KB = 1000; // stage files a visitor downloads before scrolling or pressing anything
const MEDIA = /\.(?:webp|png|jpe?g|avif|svg|gif|mp4|webm|wav|mp3|ogg)$/i;

function verify(root) {
  const out = [];
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const has = (f) => fs.existsSync(path.join(root, f));
  const kb = (f) => fs.statSync(path.join(root, f)).size / 1024;
  const provenance = read('assets/PROVENANCE.md');

  for (const name of fs.readdirSync(path.join(root, 'products')).filter((f) => f.endsWith('.html'))) {
    const page = `products/${name}`;
    const html = read(page);
    const body = (html.match(/<body class="([^"]*)"/) || [])[1] || '';
    if (!/\bstage-page\b/.test(body)) continue;
    const folder = body.split(/\s+/).pop();
    const bad = (message) => out.push(`${page}: ${message}`);

    if (!html.includes('href="../stage/stage.css"')) bad('a product stage loads ../stage/stage.css');
    if (!html.includes(`href="../stage/${folder}/${folder}.css"`)) bad(`loads ../stage/${folder}/${folder}.css for its own look`);
    if (/name="robots"[^>]*noindex/i.test(html)) bad('must not be hidden from search');
    if ((html.match(/<h1\b/g) || []).length !== 1) bad('needs exactly one h1');
    if (!/<p class="dossier__status"/.test(html)) bad('keeps its status line on the first screen');
    if (html.indexOf('class="dossier__status"') > html.indexOf('class="band')) bad('the status line belongs in the first screen');
    if (/data-illustrative/.test(html) && !/illustrative/i.test(html.replace(/<[^>]+>/g, ' '))) bad('an illustrative piece must say so in words a visitor can read');

    // First load: what the page asks for before the visitor does anything.
    const eager = new Set();
    for (const tag of html.match(/<img\b[^>]*>/g) || []) {
      const src = (tag.match(/\bsrc="\.\.\/(stage\/[^"]+)"/) || [])[1];
      if (src && !/loading="lazy"/.test(tag)) eager.add(src);
    }
    for (const m of html.matchAll(/(?:href|src)="\.\.\/(stage\/[^"]+\.(?:css|js))"/g)) eager.add(m[1]);
    const total = [...eager].filter(has).reduce((sum, f) => sum + kb(f), 0);
    if (total > FIRST_LOAD_KB) bad(`asks for ${Math.round(total)} KB of stage files up front; the budget is ${FIRST_LOAD_KB} KB`);

    if (!provenance.includes(`\`stage/${folder}/`)) bad(`stage/${folder}/ has no row in assets/PROVENANCE.md`);
  }

  if (!has('stage')) return out;
  for (const dir of fs.readdirSync(path.join(root, 'stage'), { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const base = `stage/${dir.name}`;
    const files = fs.readdirSync(path.join(root, base));
    const code = files.filter((f) => /\.(?:css|js)$/.test(f)).map((f) => read(`${base}/${f}`)).join('\n');
    const pages = fs.readdirSync(path.join(root, 'products')).filter((f) => f.endsWith('.html')).map((f) => read(`products/${f}`)).join('\n');
    for (const f of files.filter((x) => MEDIA.test(x))) {
      // a file is used when a page or script names it, or a script builds its name from a listed id (item-<id>, <id>)
      const stem = f.replace(/\.\w+$/, '');
      const id = stem.replace(/^(?:item|still|act|turn|card)-/, '');
      if (!pages.includes(`${base}/${f}`) && !code.includes(f) && !code.includes(`'${stem}'`) && !code.includes(`'${id}'`) && !new RegExp(`\\b${id}:`).test(code) && !pages.includes(`"${id}"`)) out.push(`${base}/${f}: nothing uses it`);
    }
  }
  for (const f of ['stage/stage.js', ...fs.readdirSync(path.join(root, 'stage'), { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => fs.readdirSync(path.join(root, 'stage', d.name)).filter((x) => x.endsWith('.js')).map((x) => `stage/${d.name}/${x}`))]) {
    const js = read(f);
    if (/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(|document\.cookie|\b(?:local|session)Storage\b/.test(js)) out.push(`${f}: stage scripts make no requests of their own and store nothing`);
    if (/gl_FragColor|void\s+main\s*\(|SKShader|u_time/.test(js) && f.startsWith('stage/slosh/')) out.push(`${f}: Slosh's shader source is private; the page shows recorded clips`);
  }
  return out;
}

module.exports = { verify };
if (require.main === module) {
  const problems = verify(path.resolve(__dirname, '..'));
  for (const p of problems) console.log(`- ${p}`);
  process.exitCode = problems.length ? 1 : 0;
}
