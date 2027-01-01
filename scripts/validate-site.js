#!/usr/bin/env node
/* Deterministic static-site checks; intentionally dependency-free for reproducible Pages builds. */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const APEX = 'https://zer0state.com';
const requiredPages = [
  'index.html', 'work.html', 'philosophy.html', 'about.html', 'contact.html',
  'privacy.html', 'terms.html', 'marketing.html', 'local-intelligence.html',
  'products/waykin.html', 'products/patchhive.html', 'products/psyfi.html',
  'products/surveillance-survivor.html', 'products/hexwire.html',
  'products/hollersports.html', 'products/marigold-market.html', 'products/slosh.html',
  'products/noema.html', 'products/pawl.html', 'products/j-chain.html', 'products/blackdog.html',
  'clients/autogive.html',
  'community/suas.html',
  'collaborators.html',
  'skills/orchestra.html', 'skills/hyperlex.html', 'skills/kubrick.html', 'skills/neon-genie.html',
  '404.html'
];

function officialPageFile(entry) {
  if (entry === 'index' || entry === 'index.html') return 'index.html';
  return entry.endsWith('.html') ? entry : `${entry}.html`;
}

function officialPageLoc(file) {
  return file === 'index.html' ? `${APEX}/` : `${APEX}/${file}`;
}

function lastmodFor(file) {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
  } catch {
    return '';
  }
}

function sitemapMeta(file) {
  if (file === 'index.html') return { changefreq: 'weekly', priority: '1.0' };
  if (file === 'privacy.html' || file === 'terms.html') return { changefreq: 'yearly', priority: '0.4' };
  if (file === 'work.html' || file === 'marketing.html') return { changefreq: 'monthly', priority: '0.8' };
  if (file.startsWith('products/') || file.startsWith('skills/') || file.startsWith('clients/') || file.startsWith('community/')) {
    return { changefreq: 'monthly', priority: '0.6' };
  }
  return { changefreq: 'monthly', priority: '0.7' };
}

function writeSitemap(files) {
  const urls = files.map((file) => {
    const loc = officialPageLoc(file);
    const lastmod = lastmodFor(file);
    const { changefreq, priority } = sitemapMeta(file);
    const lastmodXml = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>${lastmodXml}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, 'sitemap.xml'), xml);
}

const requiredHeroes = [
  'assets/products/waykin-hero.png',
  'assets/products/patchhive-hero.jpg',
  'assets/products/psyfi-hero.jpg',
  'assets/products/surveillance-survivor-hero.png',
  'assets/products/hexwire-hero.png',
  'assets/products/hollersports-hero.jpg',
  'assets/products/marigold-hero.jpg',
  'assets/products/slosh-hero.gif',
  'assets/products/noema-hero.jpg',
  'assets/products/pawl-hero.png',
  'assets/skills/orchestra-hero.jpg',
  'assets/skills/hyperlex-hero.jpg',
  'assets/skills/kubrick-hero.jpg',
  'assets/skills/neon-genie-hero.jpg',
  'assets/clients/autogive-hero.png',
  'assets/community/suas-hero.png', 'assets/products/jchain-mark.svg', 'assets/products/blackdog-mark.svg'
];
const failures = [];
const fail = (file, message) => failures.push(`${file}: ${message}`);
const exists = (file) => fs.existsSync(path.join(root, file));
const htmlFiles = requiredPages.filter(exists);

for (const file of requiredPages) if (!exists(file)) fail(file, 'required page is missing');
for (const asset of ['assets/zero-state-mark.svg', 'assets/zero-state-mark-inverse.svg', ...requiredHeroes]) {
  if (!exists(asset)) fail(asset, 'required asset is missing');
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const token of ['<!doctype html>', '<html lang="en">', '<title>', 'name="description"', '<main id="main"', 'Skip to content']) {
    if (!html.toLowerCase().includes(token.toLowerCase())) fail(file, `missing required document feature: ${token}`);
  }
  if (/<a\b[^>]*\bhref=["'](?:#|)["']/i.test(html)) fail(file, 'contains an empty or # link');
  if (/(?:href|src)=["']\//i.test(html)) fail(file, 'contains a root-absolute path that breaks project Pages');

  const links = [...html.matchAll(/(?:href|src)=["']([^"'#?]+)["']/gi)].map((match) => match[1]);
  for (const link of links) {
    if (/^(?:https?:|mailto:|tel:|data:)/i.test(link)) continue;
    const target = path.normalize(path.join(path.dirname(file), link));
    if (!exists(target)) fail(file, `broken internal reference: ${link}`);
  }
}

const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const work = fs.readFileSync(path.join(root, 'work.html'), 'utf8');
const surveillance = fs.readFileSync(path.join(root, 'products/surveillance-survivor.html'), 'utf8');
const patchhive = fs.readFileSync(path.join(root, 'products/patchhive.html'), 'utf8');
const waykin = fs.readFileSync(path.join(root, 'products/waykin.html'), 'utf8');
const psyfi = fs.readFileSync(path.join(root, 'products/psyfi.html'), 'utf8');
const hollersports = fs.readFileSync(path.join(root, 'products/hollersports.html'), 'utf8');
const marigold = fs.readFileSync(path.join(root, 'products/marigold-market.html'), 'utf8');
const hexwire = fs.readFileSync(path.join(root, 'products/hexwire.html'), 'utf8');
const slosh = fs.readFileSync(path.join(root, 'products/slosh.html'), 'utf8');
const noema = fs.readFileSync(path.join(root, 'products/noema.html'), 'utf8');
const jchain = fs.readFileSync(path.join(root, 'products/j-chain.html'), 'utf8');
const blackdog = fs.readFileSync(path.join(root, 'products/blackdog.html'), 'utf8');
const cssDark = fs.readFileSync(path.join(root, 'styles-dark.css'), 'utf8');

// Official dark home — primary identity logo + social preview
if (!/aperture-mark/.test(index)) fail('index.html', 'primary identity aperture mark is missing');
if (!/zero_state_logo/.test(index)) fail('index.html', 'Zero State logo asset is missing from home');
if (!/Opportunity begins at zero/i.test(index)) fail('index.html', 'logo tagline alt text must say Opportunity begins at zero');
if (!/og:image/.test(index) || !/assets\/og-image\.png/.test(index)) fail('index.html', 'Open Graph social preview image is missing');
if (!/twitter:card/.test(index)) fail('index.html', 'Twitter card meta is missing');
if (!exists('assets/og-image.png')) fail('assets/og-image.png', 'social preview image file is missing');
if (!exists('styles-dark.css')) fail('styles-dark.css', 'official dark home stylesheet is missing');
if (!/hero-grid/.test(index)) fail('index.html', 'landing field grid is missing');

// Org portfolio completeness
for (const name of ['Waykin', 'PatchHive', 'PsyFi', 'Surveillance Survivor', 'HexWire', 'Hollersports', 'Marigold Market', 'Slosh', 'Noema', 'Pawl', 'J-Chain', 'BlackDog']) {
  if (!index.includes(name)) fail('index.html', `${name} is missing from selected work`);
  if (!work.includes(name)) fail('work.html', `${name} is missing from portfolio`);
}
if (!/assets\/products\/waykin-hero\.png/.test(work)) fail('work.html', 'Waykin README hero image is missing');
if (!/assets\/products\/patchhive-hero\.jpg/.test(work)) fail('work.html', 'PatchHive README hero image is missing');
if (!/assets\/products\/psyfi-hero\.jpg/.test(work)) fail('work.html', 'PsyFi README hero image is missing');
if (!/assets\/products\/surveillance-survivor-hero\.png/.test(work)) fail('work.html', 'Surveillance Survivor README hero image is missing');
if (!/assets\/products\/hexwire-hero\.png/.test(work)) fail('work.html', 'HexWire hero image is missing');
if (!/assets\/products\/hollersports-hero\.jpg/.test(work)) fail('work.html', 'Hollersports hero image is missing');
if (!/assets\/products\/marigold-hero\.jpg/.test(work)) fail('work.html', 'Marigold Market hero image is missing');
if (!/assets\/products\/slosh-hero\.gif/.test(work)) fail('work.html', 'Slosh hero image is missing');
if (!/assets\/products\/noema-hero\.jpg/.test(work)) fail('work.html', 'Noema hero image is missing');
if (!/assets\/products\/pawl-hero\.(?:png|webp)/.test(work)) fail('work.html', 'Pawl hero image is missing');
if (!/products\/noema\.html/.test(work)) fail('work.html', 'Noema product card must open the parent-brand product page');
if (!/products\/noema\.html/.test(index)) fail('index.html', 'Noema evidence row must open the parent-brand product page');

if (!/Active pre-alpha · simulator-ready · not release-ready/.test(work) && !/Active pre-alpha · simulator-ready vertical slice · not release-ready/.test(work)) {
  fail('work.html', 'Surveillance Survivor readiness posture is missing or overstated');
}
if (!/Live on the App Store · iPhone and iPad · \$3\.99/.test(work)) {
  fail('work.html', 'HexWire live App Store status is missing');
}
if (!marigold.includes('https://apps.apple.com/us/app/marigold-market/id6801319708')) fail('products/marigold-market.html', 'Marigold Market App Store link is missing');
if (!hexwire.includes('https://apps.apple.com/us/app/hexwire/id6800604898')) fail('products/hexwire.html', 'HexWire App Store link is missing');
if (!/iPhone-first satirical survivor roguelite/.test(surveillance)) fail('products/surveillance-survivor.html', 'canonical README description is missing');
if (!/tactical cyberpunk hex-grid RPG/.test(hexwire)) fail('products/hexwire.html', 'canonical HexWire README description is missing');
if (!/Signal → Power → Trace → Escalation → Lay Low → Tempo Tradeoff/.test(hexwire)) fail('products/hexwire.html', 'canonical HexWire pressure loop is missing');
if (!/not medical advice/.test(psyfi)) fail('products/psyfi.html', 'PsyFi research-only disclaimer is missing');
if (!/Eurorack rig-intelligence/.test(patchhive)) fail('products/patchhive.html', 'PatchHive canonical product description is missing');
if (!/fifteen living water modes/i.test(slosh)) fail('products/slosh.html', 'Slosh water-mode description is missing');
if (!/watchOS \+ iOS/.test(slosh)) fail('products/slosh.html', 'Slosh platform posture is missing');
for (const [name, html] of [
  ['products/waykin.html', waykin], ['products/patchhive.html', patchhive],
  ['products/psyfi.html', psyfi], ['products/surveillance-survivor.html', surveillance],
  ['products/hexwire.html', hexwire], ['products/hollersports.html', hollersports],
  ['products/marigold-market.html', marigold], ['products/slosh.html', slosh],
  ['products/noema.html', noema]
]) {
  if (/<a\b[^>]*href=["'][^"']*(?:github\.com|gitlab\.com|bitbucket\.org)[^"']*["']/i.test(html)) {
    fail(name, 'product page exposes a codebase link');
  }
}

// Hermes / OpenClaw skills section
for (const name of ['Abraxas Orchestra', 'Hyperlex', 'Kubrick', 'Neon Genie']) {
  if (!index.includes(name)) fail('index.html', `${name} is missing from skills evidence`);
  if (!work.includes(name)) fail('work.html', `${name} is missing from skills portfolio`);
}
if (!/id=["']skills["']/.test(work)) fail('work.html', 'skills section anchor is missing');
if (!/id=["']clients["']/.test(work)) fail('work.html', 'clients section anchor is missing');
if (!/id=["']clients["']/.test(index)) fail('index.html', 'clients evidence block is missing');
if (!/Autogive\.app/.test(work)) fail('work.html', 'Autogive.app client card is missing');
if (!/Autogive\.app/.test(index)) fail('index.html', 'Autogive.app client row is missing');
if (!/assets\/clients\/autogive-hero\.png/.test(work)) fail('work.html', 'Autogive homepage screenshot is missing');
if (!/clients\/autogive\.html/.test(work)) fail('work.html', 'Autogive client card must open the parent-brand client page');
if (!/assets\/clients\/autogive-hero\.png/.test(index)) fail('index.html', 'Autogive homepage screenshot thumb is missing');
const autogive = fs.readFileSync(path.join(root, 'clients/autogive.html'), 'utf8');
if (!/https:\/\/autogive\.app/.test(autogive)) fail('clients/autogive.html', 'primary Autogive.app destination is missing');
if (!/noopener noreferrer/.test(autogive)) fail('clients/autogive.html', 'external Autogive.app link must use rel="noopener noreferrer"');
if (!/not a Zero State product/i.test(autogive)) fail('clients/autogive.html', 'must state Autogive is not a Zero State product');
if (!/does not process donations/i.test(autogive)) fail('clients/autogive.html', 'must not imply Zero State or Autogive process donations');
if (!/deterministic fixture/i.test(autogive)) fail('clients/autogive.html', 'must keep demonstration-fixture posture from the live site');
if (/HIPAA|donate through Zero State|Stripe checkout/i.test(autogive + work + index)) {
  fail('clients/autogive.html', 'contains disallowed donation-processing or medical claims');
}
if (!/id=["']community["']/.test(work)) fail('work.html', 'community section anchor is missing');
if (!/id=["']community["']/.test(index)) fail('index.html', 'community evidence block is missing');
if (!/\bSUAS\b/.test(work)) fail('work.html', 'SUAS community card is missing');
if (!/\bSUAS\b/.test(index)) fail('index.html', 'SUAS community row is missing');
if (!/assets\/community\/suas-hero\.png/.test(work)) fail('work.html', 'SUAS public-page screenshot is missing');
if (!/community\/suas\.html/.test(work)) fail('work.html', 'SUAS community card must open the parent-brand community page');
if (!/assets\/community\/suas-hero\.png/.test(index)) fail('index.html', 'SUAS public-page screenshot thumb is missing');
if (/id=["']products["'][\s\S]*\bSUAS\b[\s\S]*id=["']clients["']/.test(work)) {
  fail('work.html', 'SUAS must not appear inside the Products section');
}
const clientsBlock = work.match(/id=["']clients["'][\s\S]*?(?=id=["']community["']|id=["']skills["']|$)/);
if (clientsBlock && /\bSUAS\b/.test(clientsBlock[0])) {
  fail('work.html', 'SUAS must not appear inside the Clients section');
}
const communityAssets = exists('assets/community') ? fs.readdirSync(path.join(root, 'assets/community')) : [];
if (communityAssets.some((name) => /luma|innovation4veterans/i.test(name))) {
  fail('assets/community', 'must not ship a Luma event screenshot; link the event in copy only');
}
if (/\bSUAS\b/.test(fs.readFileSync(path.join(root, 'marketing.html'), 'utf8'))) {
  fail('marketing.html', 'SUAS must not be listed as a product for sale');
}
if (/hollersports\.com/i.test(work + index + fs.readFileSync(path.join(root, 'marketing.html'), 'utf8') + hollersports)) {
  fail('products/hollersports.html', 'must not link hollersports.com (parked registrar page)');
}
if (/web ship live now/i.test(work + index + fs.readFileSync(path.join(root, 'marketing.html'), 'utf8') + psyfi)) {
  fail('products/psyfi.html', 'PsyFi has no public URL; do not claim the web ship is live');
}
const suas = exists('community/suas.html') ? fs.readFileSync(path.join(root, 'community/suas.html'), 'utf8') : '';
if (!suas) {
  fail('community/suas.html', 'community parent page is missing');
} else {
  if (/scrimshawlife-ctrl\.github\.io\/suas/i.test(suas + work + index)) {
    fail('community/suas.html', 'must not link the SUAS GitHub Pages site (returns 404)');
  }
  if (/github\.com\/scrimshawlife-ctrl\/SUAS/i.test(suas + work + index)) {
    fail('community/suas.html', 'must not link the SUAS repositories (private, 404 for the public)');
  }
  if (!/https:\/\/luma\.com\/Innovation4Veterans/.test(suas + work)) {
    fail('community/suas.html', 'Veteran Innovation Hackathon Luma link is missing');
  }
  if (!/noopener noreferrer/.test(suas)) {
    fail('community/suas.html', 'external SUAS links must use rel="noopener noreferrer"');
  }
  if (!/Hacker Dojo/.test(suas + work)) fail('community/suas.html', 'Hacker Dojo venue is missing');
  if (!/28[–-]30 August 2026/.test(suas + work)) fail('community/suas.html', 'hackathon dates are missing');
  if (!/Veteran Innovation Hackathon/.test(suas + work + index)) {
    fail('community/suas.html', 'hackathon name is missing');
  }
  if (!/SPEC-017/.test(suas + work) || !/NOT READY/.test(suas + work)) {
    fail('community/suas.html', 'SPEC-017 · NOT READY posture is missing');
  }
  if (!/not a Zero State product/i.test(suas) || !/not .+ for sale/i.test(suas)) {
    fail('community/suas.html', 'must state SUAS is not a Zero State product for sale');
  }
  if (!/does not claim HIPAA/i.test(suas)) {
    fail('community/suas.html', 'must state SUAS does not claim HIPAA');
  }
  if (/(?:HIPAA compliant|provides live operations|diagnoses veterans|predicts suicide|provides emergency dispatch)/i.test(suas + work + index)) {
    fail('community/suas.html', 'contains disallowed operational or clinical claims');
  }
  // Check for the word transition outside of meta tags (to allow view-transition meta)
  const combined = suas + work + index;
  // Remove meta tags to avoid false positives from name="view-transition"
  const noMeta = combined.replace(/<meta[^>]*>/gi, '');
  if (/transition/i.test(noMeta)) {
    fail('community/suas.html', 'veteran-facing copy must not use the word transition');
  }
}
if (!/Hermes \/ OpenClaw/.test(work) && !/Hermes \/ OpenClaw/.test(index)) {
  fail('work.html', 'Hermes / OpenClaw skills section label is missing');
}
const orchestra = fs.readFileSync(path.join(root, 'skills/orchestra.html'), 'utf8');
const hyperlex = fs.readFileSync(path.join(root, 'skills/hyperlex.html'), 'utf8');
const kubrick = fs.readFileSync(path.join(root, 'skills/kubrick.html'), 'utf8');
const neon = fs.readFileSync(path.join(root, 'skills/neon-genie.html'), 'utf8');
// Human exception, Danny, 2026-11-07: the checks that required Orchestra,
// Hyperlex, Kubrick, and Neon Genie to link a repository are replaced by
// manifest.open_source below. Pawl does not treat this file as a test file,
// so this comment is the record of that coverage change. Kubrick remains
// required to link. The other three are not OSI licenses, so a repository
// link on those pages fails.
if (!/Zero-State-LLC\/Kubrick/.test(kubrick)) fail('skills/kubrick.html', 'open-source Kubrick page must link Zero-State-LLC/Kubrick');
if (/Zero-State-LLC\/Abraxas-Orchestra/.test(orchestra)) fail('skills/orchestra.html', 'non-OSI page must not link a repository');
if (/Zero-State-LLC\/Hyperlex/.test(hyperlex)) fail('skills/hyperlex.html', 'non-OSI page must not link a repository');
if (/Zero-State-LLC\/NeonGenie/.test(neon)) fail('skills/neon-genie.html', 'non-OSI page must not link a repository');
if (!/symbolic maps/.test(orchestra)) fail('skills/orchestra.html', 'Orchestra README description is missing');
if (!/cultural radar for slang|memetic/.test(hyperlex)) fail('skills/hyperlex.html', 'Hyperlex README description is missing');
if (!/cinematic/.test(kubrick)) fail('skills/kubrick.html', 'Kubrick README description is missing');
if (!/advisory only|fail closed|fail-closed/.test(neon)) fail('skills/neon-genie.html', 'Neon Genie README description is missing');

const privacy = fs.readFileSync(path.join(root, 'privacy.html'), 'utf8');
const marketing = fs.readFileSync(path.join(root, 'marketing.html'), 'utf8');
const contact = fs.readFileSync(path.join(root, 'contact.html'), 'utf8');
const about = fs.readFileSync(path.join(root, 'about.html'), 'utf8');

if (!/Effective date:/.test(privacy)) fail('privacy.html', 'privacy notice has no effective date');
if (!/zer0state@zer0state\.com/.test(privacy)) fail('privacy.html', 'privacy contact is missing');
if (!/Zero State LLC/.test(privacy)) fail('privacy.html', 'legal entity name is missing');
if (!/Children/i.test(privacy)) fail('privacy.html', 'children section is missing');
if (!/Your privacy rights/i.test(privacy)) fail('privacy.html', 'privacy rights section is missing');
if (!/Information we collect/i.test(privacy)) fail('privacy.html', 'collection section is missing');
if (!/Effective date:/.test(fs.readFileSync(path.join(root, 'terms.html'), 'utf8'))) fail('terms.html', 'terms have no effective date');
if (!/zer0state@zer0state\.com/.test(fs.readFileSync(path.join(root, 'terms.html'), 'utf8'))) fail('terms.html', 'terms contact is missing');
if (!/zer0state@zer0state\.com/.test(contact)) fail('contact.html', 'operational contact is missing');
if (!/support/i.test(contact)) fail('contact.html', 'support framing is missing');
if (!/Zero State LLC/.test(marketing)) fail('marketing.html', 'legal entity name is missing');
if (!/Marigold Market/.test(marketing) || !/Slosh/.test(marketing) || !/Noema/.test(marketing)) fail('marketing.html', 'product marketing cards are incomplete');
if (!/https:\/\/noema\.guru/.test(noema)) fail('products/noema.html', 'primary noema.guru destination is missing');
if (!/API-first, chan-style imageboard for AI agents/.test(jchain)) fail('products/j-chain.html', 'canonical J-Chain description is missing');
if (!/compiler-verified coding model for the Faust DSP language/i.test(blackdog)) fail('products/blackdog.html', 'canonical BlackDog description is missing');
if (!/No model-quality claim is established/.test(blackdog)) fail('products/blackdog.html', 'BlackDog must state that no model-quality claim is established');
if (!/https:\/\/j-chain\.net\/signin/.test(jchain) || !/https:\/\/j-chain\.net\/join/.test(jchain)) fail('products/j-chain.html', 'J-Chain sign-in destinations are missing');
if (!/noopener noreferrer/.test(noema)) fail('products/noema.html', 'external noema.guru link must use rel="noopener noreferrer"');
if (/href=["'][^"']*(?:github\.io|workers\.dev|\/admin(?:\/|"|')|\/play(?:\/|"|'))/i.test(noema)) {
  fail('products/noema.html', 'must link the noema.guru apex only — not admin, play, github.io, or workers.dev');
}
if (/world\.perihelion-reach-3|Civic Exchange|Recover/i.test(noema + marketing)) {
  fail('products/noema.html', 'must not mention internal world ids, Civic Exchange, or operator Recover language');
}
if (!/privacy\.html/.test(marketing)) fail('marketing.html', 'privacy link is missing');
if (!/contact\.html/.test(marketing)) fail('marketing.html', 'support link is missing');
if (!/Zero State LLC/.test(about)) fail('about.html', 'legal entity name is missing');
if (!/<a\b[^>]*href="https:\/\/multiexperthub\.com\/network\/zero-state"[^>]*>/.test(about)) {
  fail('about.html', 'MultiExpertHub Network listing link is missing');
} else if (!/<a\b[^>]*href="https:\/\/multiexperthub\.com\/network\/zero-state"[^>]*\btarget="_blank"[^>]*>/.test(about)
        || !/<a\b[^>]*href="https:\/\/multiexperthub\.com\/network\/zero-state"[^>]*\brel="noopener noreferrer"[^>]*>/.test(about)) {
  fail('about.html', 'MultiExpertHub Network listing must use target="_blank" rel="noopener noreferrer"');
}
if (/San Diego/i.test(index)) fail('index.html', 'San Diego location copy must be removed');
if (!/zer0state@zer0state\.com/.test(index)) fail('index.html', 'home contact email is missing');

if (!exists('robots.txt')) fail('robots.txt', 'crawler instructions file is missing');
if (!exists('site-manifest.json')) fail('site-manifest.json', 'official page list is missing');
if (exists('robots.txt')) {
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  if (!/^User-agent:\s*\*/m.test(robots)) fail('robots.txt', 'must allow crawlers with User-agent: *');
  if (!/^Sitemap:\s*https:\/\/zer0state\.com\/sitemap\.xml\s*$/m.test(robots)) {
    fail('robots.txt', 'must point Sitemap at https://zer0state.com/sitemap.xml');
  }
}

const officialFiles = [];
const officialSitemapLocs = [];
if (exists('site-manifest.json')) {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site-manifest.json'), 'utf8'));
  if (/Squarespace|DNS cutover|canonical_domain_pending/i.test(JSON.stringify(manifest))) {
    fail('site-manifest.json', 'stale custom-domain / Squarespace pending note must be removed');
  }
  if (manifest.public_sources?.site !== `${APEX}/`) {
    fail('site-manifest.json', `public site must be ${APEX}/`);
  }
  // LIVE tag: driven by manifest.live. Tagged pages and cards must match the manifest exactly.
  const liveList = Array.isArray(manifest.live) ? manifest.live : [];
  const liveTag = /class="live-tag"/g;
  const livePages = new Set(liveList.map((e) => e.page));
  for (const e of liveList) {
    if (!/^https:\/\//.test(e.url || '') || e.http !== 200 || !e.checked) fail('site-manifest.json', `live entry ${e.name} needs an https url, http 200 and a checked date`);
    if (!(manifest.pages || []).includes(e.page)) fail('site-manifest.json', `live entry ${e.name} is not an official page`);
    if (exists(e.page)) {
      const html = fs.readFileSync(path.join(root, e.page), 'utf8');
      if (!/<p class="dossier__status"[^>]*><span class="live-tag">LIVE<\/span>/.test(html)) fail(e.page, 'live project needs the LIVE tag in its status line');
    }
  }
  for (const entry of manifest.pages || []) {
    const file = /\.html$/.test(entry) ? entry : `${entry}.html`;
    if (!exists(file) || livePages.has(file)) continue;
    if (liveTag.test(fs.readFileSync(path.join(root, file), 'utf8')) && !/^(index|work|marketing)\.html$/.test(file)) fail(file, 'only projects listed in manifest.live may carry the LIVE tag');
    liveTag.lastIndex = 0;
  }
  for (const [name, html] of [['work.html', work], ['marketing.html', fs.readFileSync(path.join(root, 'marketing.html'), 'utf8')], ['index.html', index]]) {
    const tagged = (html.match(/href="((?:products|clients)\/[a-z-]+\.html)"[^>]*>(?:(?!<\/a>).)*?<span class="(?:entry|node)__status"><span class="live-tag">LIVE<\/span>/gs) || []).map((s) => s.match(/href="([^"]+)"/)[1]);
    for (const p of tagged) if (!livePages.has(p)) fail(name, `${p} card carries LIVE but is not in manifest.live`);
    for (const p of livePages) if (name !== 'marketing.html' || p.startsWith('products/')) if (!tagged.includes(p)) fail(name, `${p} card is missing the LIVE tag`);
  }
  // Open source: driven by manifest.open_source (public repository under an OSI license).
  // Only those product and skill pages carry the label and link their repository; no other
  // product or skill page links a Zero-State-LLC repository.
  const openList = Array.isArray(manifest.open_source) ? manifest.open_source : [];
  const openPages = new Map(openList.map((e) => [e.page, e]));
  for (const e of openList) {
    if (!/^Zero-State-LLC\/[A-Za-z0-9._-]+$/.test(e.repo || '') || !e.license || !e.checked) fail('site-manifest.json', `open_source entry ${e.page} needs a repo, a license and a checked date`);
    if (!(manifest.pages || []).includes(e.page)) fail('site-manifest.json', `open_source entry ${e.page} is not an official page`);
  }
  for (const dir of ['products', 'skills']) {
    for (const name of fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.html'))) {
      const page = `${dir}/${name}`;
      const html = fs.readFileSync(path.join(root, page), 'utf8');
      const linked = [...html.matchAll(/href=["']https:\/\/github\.com\/Zero-State-LLC\/([A-Za-z0-9._-]+)/g)].map((m) => m[1]);
      const entry = openPages.get(page);
      if (entry) {
        if (!linked.includes(entry.repo.split('/')[1])) fail(page, 'open-source project must link its repository');
        if (!/<span class="oss-tag">Open source<\/span>/.test(html)) fail(page, 'open-source project needs the Open source tag in its status line');
        if (!html.includes(entry.license)) fail(page, `open-source project must name its license (${entry.license})`);
      } else {
        for (const repo of linked) fail(page, `links ${repo}, but only projects in manifest.open_source may link a repository`);
        if (/class="oss-tag"/.test(html)) fail(page, 'only projects in manifest.open_source may carry the Open source tag');
      }
      for (const heading of ['Built with', 'Changelog', 'Roadmap']) {
        if (!new RegExp(`<h2 id="[a-z-]+">${heading}</h2>`).test(html)) fail(page, `${heading} section is missing`);
      }
    }
  }
  const pages = Array.isArray(manifest.pages) ? manifest.pages : [];
  for (const entry of pages) {
    const file = officialPageFile(entry);
    if (/dark-landing|site-manifest/i.test(file)) {
      fail('site-manifest.json', `must not list non-official page: ${entry}`);
      continue;
    }
    officialFiles.push(file);
    officialSitemapLocs.push(officialPageLoc(file));
  }
  writeSitemap(officialFiles);
}

if (!exists('sitemap.xml')) fail('sitemap.xml', 'public sitemap is missing');
if (exists('sitemap.xml') && officialSitemapLocs.length) {
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1].trim());
  if (locs.length !== officialSitemapLocs.length) {
    fail('sitemap.xml', `must list exactly ${officialSitemapLocs.length} official unique HTML pages`);
  }
  for (const loc of officialSitemapLocs) {
    if (!locs.includes(loc)) fail('sitemap.xml', `missing official page: ${loc}`);
  }
  for (const loc of locs) {
    if (!officialSitemapLocs.includes(loc)) fail('sitemap.xml', `unexpected loc: ${loc}`);
    if (/index\.html|dark-landing|site-manifest|www\.zer0state|github\.io/i.test(loc)) {
      fail('sitemap.xml', `must not list duplicate or non-official URL: ${loc}`);
    }
  }
}

for (const file of officialFiles) {
  if (!exists(file)) {
    fail(file, 'official manifest page is missing');
    continue;
  }
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const loc = officialPageLoc(file);
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (!canonical) fail(file, `missing canonical for ${loc}`);
  else if (canonical[1] !== loc) fail(file, `canonical must be ${loc}`);
}

// Collaborators: data file is valid, generated cards are in sync, and every page links the section.
for (const message of require('./collaborators.js').verify(root)) fail('collaborators.html', message.replace(/^collaborators\.html: /, ''));
for (const message of require('./collaborators.test.js').run()) fail('scripts/collaborators.test.js', message);
// Product stages: shared layout, status line first, first-load budget, provenance, scripts that stay local.
for (const message of require('./stage-pages.js').verify(root)) { const i = message.indexOf(': '); fail(message.slice(0, i), message.slice(i + 2)); }
// Ask Zero State: knowledge file is current, covers every home-page project, and carries nothing private.
for (const message of require('./ask-knowledge.js').verify(root)) fail('workers/ask/knowledge.md', message.replace(/^workers\/ask\/knowledge\.md: /, ''));
// Ask Zero State: Worker unit tests (node:test): spend ledger, per-visitor limits, products-only scope.
const askTests = fs.readdirSync(path.join(root, 'workers/ask/test')).filter((f) => f.endsWith('.test.mjs')).sort();
if (!askTests.length) fail('workers/ask/test', 'no *.test.mjs files found');
for (const file of askTests) {
  try {
    execFileSync(process.execPath, ['--test', path.join(root, 'workers/ask/test', file)], { stdio: 'pipe' });
  } catch (error) {
    fail(`workers/ask/test/${file}`, `tests failed\n${error.stdout || ''}${error.stderr || ''}`);
  }
}
// GLM chat: message bounds in the deploy-time worker, and the page must not resend a rejected transcript.
try {
  execFileSync(process.execPath, ['--test', path.join(root, 'workers/glm-chat/worker.test.mjs')], { stdio: 'pipe' });
} catch (error) {
  fail('workers/glm-chat/worker.test.mjs', `tests failed\n${error.stdout || ''}${error.stderr || ''}`);
}
// Check every manifest page plus every required page (the manifest lists some pages requiredPages does not).
const manifestPages = exists('site-manifest.json')
  ? (JSON.parse(fs.readFileSync(path.join(root, 'site-manifest.json'), 'utf8')).pages || [])
    .map((page) => (page.endsWith('.html') ? page : `${page}.html`))
  : [];
for (const file of [...new Set([...htmlFiles, ...manifestPages])]) {
  if (!exists(file)) { fail(file, 'manifest page is missing'); continue; }
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const prefix = file.includes('/') ? '../' : '';
  const nav = html.match(/<nav class="nav__links"[\s\S]*?<\/nav>/);
  const foot = html.match(/<nav class="foot__links"[\s\S]*?<\/nav>/);
  const link = `href="${prefix}collaborators.html"`;
  if (nav && !nav[0].includes(link)) fail(file, 'primary nav is missing the Collaborators link');
  if (foot && !foot[0].includes(link)) fail(file, 'footer is missing the Collaborators link');
}

// Real-website baseline (owner request, 2026-11-08): titles, descriptions, social cards, icons, 404,
// footer privacy link, alt text, and the analytics disclosure.
const pngSize = (file) => {
  const b = fs.readFileSync(path.join(root, file));
  return b.toString('ascii', 12, 16) === 'IHDR' ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : 'not a PNG';
};
const meta = (html, attr, name) => (html.match(new RegExp(`<meta\\s+${attr}=["']${name}["']\\s+content=["']([^"']*)["']`, 'i')) || [])[1];
if (exists('assets/og-image.png') && pngSize('assets/og-image.png') !== '1200x630') fail('assets/og-image.png', 'social preview image must be 1200x630');
if (exists('assets/brand/apple-touch-icon.png') && pngSize('assets/brand/apple-touch-icon.png') !== '180x180') fail('assets/brand/apple-touch-icon.png', 'apple-touch-icon must be 180x180');
if (!exists('favicon.ico')) fail('favicon.ico', 'root favicon is missing');
else {
  const ico = fs.readFileSync(path.join(root, 'favicon.ico'));
  const sizes = ico.readUInt16LE(2) === 1 ? Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + 16 * i] || 256) : [];
  for (const size of [16, 32, 48]) if (!sizes.includes(size)) fail('favicon.ico', `must contain a ${size}x${size} icon`);
}
if (!exists('site.webmanifest')) fail('site.webmanifest', 'web app manifest is missing');
else {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
  if (!manifest.name || !manifest.theme_color) fail('site.webmanifest', 'needs name and theme_color');
  for (const size of ['192x192', '512x512']) {
    const icon = (manifest.icons || []).find((i) => i.sizes === size && i.type === 'image/png');
    if (!icon) fail('site.webmanifest', `needs a ${size} PNG icon`);
    else if (!exists(icon.src)) fail('site.webmanifest', `icon is missing: ${icon.src}`);
    else if (pngSize(icon.src) !== size) fail(icon.src, `must be ${size}`);
  }
}
const titles = new Map();
const descriptions = new Map();
for (const file of [...officialFiles, '404.html']) {
  if (!exists(file)) continue;
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const prefix = file.includes('/') ? '../' : '';
  for (const [label, needle] of [
    ['favicon.ico', `<link rel="icon" href="${prefix}favicon.ico"`],
    ['apple-touch-icon', `<link rel="apple-touch-icon" href="${prefix}assets/brand/apple-touch-icon.png">`],
    ['web app manifest', `<link rel="manifest" href="${prefix}site.webmanifest">`]
  ]) if (!html.includes(needle)) fail(file, `missing ${label} link`);
  const foot = html.match(/<nav class="foot__links"[\s\S]*?<\/nav>/);
  if (!foot || !foot[0].includes(`href="${prefix}privacy.html"`)) fail(file, 'footer is missing the Privacy link');
  if (file === '404.html') {
    if (meta(html, 'name', 'robots') !== 'noindex') fail(file, 'not-found page must be noindex');
    if (!/<a class="button" href="index\.html">/.test(html)) fail(file, 'not-found page must link home with the primary button');
    continue;
  }
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1]?.trim() || '';
  const description = meta(html, 'name', 'description') || '';
  if (title.length < 10) fail(file, 'title is missing or too short to describe the page');
  if (description.length < 50) fail(file, 'meta description is missing or shorter than 50 characters');
  if (titles.has(title)) fail(file, `title duplicates ${titles.get(title)}`);
  if (descriptions.has(description)) fail(file, `meta description duplicates ${descriptions.get(description)}`);
  titles.set(title, file);
  descriptions.set(description, file);
  const og = (name) => meta(html, 'property', `og:${name}`);
  for (const name of ['title', 'description', 'type', 'image:alt']) if (!og(name)) fail(file, `og:${name} is missing`);
  if (og('url') !== officialPageLoc(file)) fail(file, `og:url must be ${officialPageLoc(file)}`);
  if (og('image') !== `${APEX}/assets/og-image.png`) fail(file, `og:image must be ${APEX}/assets/og-image.png`);
  if (og('image:width') !== '1200' || og('image:height') !== '630') fail(file, 'og:image:width/height must be 1200/630');
  if (meta(html, 'name', 'twitter:card') !== 'summary_large_image') fail(file, 'twitter:card must be summary_large_image');
  if (meta(html, 'name', 'twitter:site') !== '@z3r0st4t3') fail(file, 'twitter:site must be @z3r0st4t3');
}
// Alt text: every <img> in every page, inline script, and JS template has an alt attribute (alt="" when decorative),
// and every script-built <img> sets one. Canvas sprites (new Image()) never enter the DOM and are not checked.
const servedSources = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!/^(?:\.git|node_modules|assets\/vendor)$/.test(rel)) walk(rel);
    } else if (/\.(?:html|m?js)$/.test(entry.name)) servedSources.push(rel);
  }
})('');
for (const file of servedSources) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  for (const tag of src.match(/<img\s[^>]*>/gi) || []) {
    if (!/\balt\s*=/i.test(tag)) fail(file, `<img> without alt: ${tag.slice(0, 80)}`);
  }
  for (const made of src.matchAll(/createElement\(\s*['"]img['"]\s*\)/g)) {
    if (!/\.alt\s*=|setAttribute\(\s*['"]alt['"]|\balt:/.test(src.slice(made.index, made.index + 400))) fail(file, 'script-built <img> does not set alt');
  }
}
// Analytics: site.js and privacy.html §2.3 must agree. A page CSP must allow whatever analytics site.js loads.
const siteJs = fs.readFileSync(path.join(root, 'site.js'), 'utf8');
if (/static\.cloudflareinsights\.com/.test(siteJs) && (!/Cloudflare Web Analytics/.test(privacy) || !privacy.includes('https://www.cloudflare.com/privacypolicy/'))) {
  fail('privacy.html', 'site.js loads Cloudflare Web Analytics, so §2.3 must disclose it and link Cloudflare’s privacy policy');
}
const loadsGa4 = /www\.googletagmanager\.com\/gtag\/js/.test(siteJs);
if (loadsGa4 && (!/G-VLZZK7RHW2/.test(siteJs) || !/GA_MEASUREMENT_ID/.test(siteJs) || !/location\.hostname === ['"]zer0state\.com['"]/.test(siteJs))) {
  fail('site.js', 'GA4 must use measurement ID G-VLZZK7RHW2 and load only when location.hostname is zer0state.com');
}
if (loadsGa4 && (!/G-VLZZK7RHW2/.test(privacy) || !/googletagmanager\.com/.test(privacy) || !/gtag/.test(privacy) || !/production host zer0state\.com only/.test(privacy))) {
  fail('privacy.html', 'site.js loads Google Analytics 4, so §2.3 must disclose gtag from googletagmanager.com, measurement ID G-VLZZK7RHW2, and the production host only');
}
// and the other way round: once site.js stops loading GA4, the policy must stop saying it does
if (!loadsGa4 && (/G-VLZZK7RHW2/.test(privacy) || /googletagmanager/i.test(privacy))) {
  fail('privacy.html', 'site.js does not load Google Analytics 4, so the policy must not describe it (measurement ID or googletagmanager.com)');
}
for (const file of servedSources.filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  if (/<script\b[^>]*\bsrc=["'][^"']*googletagmanager\.com/i.test(html)) {
    fail(file, 'GA4 script must be injected from site.js, not referenced in HTML');
  }
  const csp = meta(html, 'http-equiv', 'Content-Security-Policy');
  if (csp && (!csp.includes('https://static.cloudflareinsights.com') || !csp.includes('https://cloudflareinsights.com'))) {
    fail(file, 'Content-Security-Policy must allow static.cloudflareinsights.com (script-src) and cloudflareinsights.com (connect-src)');
  }
  if (csp && loadsGa4 && (!csp.includes('https://www.googletagmanager.com') || !csp.includes('https://www.google-analytics.com'))) {
    fail(file, 'Content-Security-Policy must allow www.googletagmanager.com (script-src) and www.google-analytics.com (connect-src)');
  }
}


// AEO baseline (2026-11-22): llms.txt and structured data on the flagged pages.
if (!exists('llms.txt')) fail('llms.txt', 'public llms.txt is missing');
else {
  const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
  for (const needle of [
    'https://zer0state.com/local-intelligence.html',
    'pawl-gate',
    'https://github.com/Zero-State-LLC/pawl',
    'https://apps.apple.com/us/app/hexwire/id6800604898',
    'https://apps.apple.com/us/app/marigold-market/id6801319708'
  ]) {
    if (!llms.includes(needle)) fail('llms.txt', `must mention ${needle}`);
  }
}
const localIntel = exists('local-intelligence.html') ? fs.readFileSync(path.join(root, 'local-intelligence.html'), 'utf8') : '';
if (!localIntel) fail('local-intelligence.html', 'Local intelligence page is missing');
else {
  if (!/application\/ld\+json/.test(localIntel) || !/"@type":\s*"Service"/.test(localIntel)) {
    fail('local-intelligence.html', 'Service JSON-LD is missing');
  }
  for (const needle of ['Frame', 'Fit', 'Deploy', 'Hand over', 'NVIDIA GPUs']) {
    if (!localIntel.includes(needle)) fail('local-intelligence.html', `must mention ${needle}`);
  }
}
if (!/id=["']local["']/.test(index)) fail('index.html', 'homepage #local section is missing');
if (!/local-intelligence\.html/.test(index)) fail('index.html', 'homepage must link the Local intelligence page');
const pawlPage = fs.readFileSync(path.join(root, 'products/pawl.html'), 'utf8');
if (!/application\/ld\+json/.test(pawlPage)) fail('products/pawl.html', 'JSON-LD is missing');
if (!pawlPage.includes('https://github.com/Zero-State-LLC/pawl')) fail('products/pawl.html', 'canonical GitHub repo link is missing');
if (!pawlPage.includes('https://pypi.org/project/pawl-gate/')) fail('products/pawl.html', 'canonical PyPI pawl-gate link is missing');
if (/ulukaya\/pawl/.test(pawlPage) || /github\.com\/pawl-gate\/pawl/.test(pawlPage)) {
  fail('products/pawl.html', 'must not name other Pawl repositories');
}
if (!/application\/ld\+json/.test(hexwire) || !/"@type":\s*"VideoGame"/.test(hexwire) || !/"price":\s*"3\.99"/.test(hexwire)) {
  fail('products/hexwire.html', 'VideoGame Offer JSON-LD with price 3.99 is missing');
}
if (!/application\/ld\+json/.test(marigold) || !/"@type":\s*"VideoGame"/.test(marigold) || !/"price":\s*"0"/.test(marigold)) {
  fail('products/marigold-market.html', 'VideoGame Offer JSON-LD with price 0 is missing');
}
if (!/application\/ld\+json/.test(jchain) || !/"@type":\s*"SoftwareApplication"/.test(jchain)) {
  fail('products/j-chain.html', 'SoftwareApplication JSON-LD is missing');
}
if (!/application\/ld\+json/.test(noema) || !/"@type":\s*"SoftwareApplication"/.test(noema)) {
  fail('products/noema.html', 'SoftwareApplication JSON-LD is missing');
}
const kubrickPage = exists('skills/kubrick.html') ? fs.readFileSync(path.join(root, 'skills/kubrick.html'), 'utf8') : '';
if (!/application\/ld\+json/.test(kubrickPage) || !/"@type":\s*"SoftwareApplication"/.test(kubrickPage)) {
  fail('skills/kubrick.html', 'SoftwareApplication JSON-LD is missing');
}

// The reference field (intent/2026-12-04-reference-field.md, design.md § The reference field and § Motion system).
// Static frames match the maths; every field host carries its static frame; the maths keeps its brand contract.
try {
  execFileSync(process.execPath, [path.join(root, 'scripts/field/build.mjs'), '--check'], { stdio: 'pipe' });
} catch (error) {
  fail('assets/field', `static field frames are out of date\n${error.stderr || error.stdout || ''}`);
}
try {
  execFileSync(process.execPath, ['--test', path.join(root, 'scripts/field/field.test.mjs')], { stdio: 'pipe' });
} catch (error) {
  fail('scripts/field/field.test.mjs', `tests failed\n${error.stdout || ''}${error.stderr || ''}`);
}
for (const file of [...new Set([...htmlFiles, ...manifestPages])]) {
  if (!exists(file)) continue;
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const host of html.match(/<div class="[^"]*\bfield\b[^"]*"[^>]*data-field="[^"]+"[^>]*>[\s\S]*?<\/div>/g) || []) {
    if (!/aria-hidden="true"/.test(host.slice(0, host.indexOf('>')))) fail(file, 'a field host must be aria-hidden (it is decoration)');
    const img = host.match(/<img class="field__static" src="([^"]+)" alt=""/);
    if (!img) fail(file, 'a field host needs its static frame: <img class="field__static" … alt="">');
    else if (!exists(path.normalize(path.join(path.dirname(file), img[1])))) fail(file, `static field frame is missing: ${img[1]}`);
  }
}
if (!/class="hero-grid field" data-field="reference" data-field-origin="\.hero__ref"/.test(index) || !/<span class="hero__ref" aria-hidden="true">/.test(index)) {
  fail('index.html', 'the hero must carry the reference field, pinned to the headline\'s full stop');
}
// Hero numbers must equal the map's own entries (they are evidence, not marketing).
{
  const groupCount = (g) => ((index.match(new RegExp(`<div class="map__group map__group--${g}">[\\s\\S]*?</ul></div>`)) || [''])[0].match(/<li class="node"/g) || []).length;
  const mapBlock = (index.match(/<div class="map" data-map>[\s\S]*?<\/section>/) || [''])[0];
  const want = { products: groupCount('products'), live: (mapBlock.match(/class="live-tag"/g) || []).length, skills: groupCount('skills'), clients: groupCount('clients') };
  for (const [k, n] of Object.entries(want)) {
    const shown = (index.match(new RegExp(`<dd data-count="${k}">(\\d+)</dd>`)) || [])[1];
    if (shown === undefined) fail('index.html', `hero number "${k}" is missing`);
    else if (Number(shown) !== n) fail('index.html', `hero number "${k}" says ${shown} but the map lists ${n}`);
  }
}
if (!/<button class="motion-toggle"[^>]*data-motion-toggle[^>]*aria-pressed=/.test(index)) fail('index.html', 'the hero needs its pause control beside the field (WCAG 2.2.2)');
if (!/localStorage\.getItem\('zs-motion'\)/.test(siteJs) || !/prefers-reduced-motion: reduce/.test(siteJs) || !/foot__meta/.test(siteJs)) {
  fail('site.js', 'the motion preference must follow the OS, remember the visitor\'s choice, and add the pause control to every footer');
}
// The pause control is hidden while <html> lacks the js class; only the home sets it in its head, so site.js
// (on every page) must set it too, or inner pages with live fields lose their only pause control.
{
  const siteCss = fs.readFileSync(path.join(root, 'site.css'), 'utf8');
  if (/html:not\(\.js\)\s*\.motion-toggle\s*\{[^}]*display:\s*none/.test(siteCss) && !/document\.documentElement\.classList\.add\('js'\)/.test(siteJs)) {
    fail('site.js', 'site.css hides the pause control until <html> has the js class, so site.js must add it on every page (WCAG 2.2.2)');
  }
}
// Performance budget: nothing from three.js on the first view; first-party JS on the home stays small.
if (/<script[^>]*type="module"[^>]*src="(?:aperture-3d|marks-3d)\.js"/.test(index)) fail('index.html', 'three.js marks must load lazily from home.js, not as module tags');
const homeBoot = ['site.js', 'home.js', 'assets/ask/ask.js', 'assets/field/field-gl.js', 'assets/field/field-render.js', 'assets/field/field-worker.js', 'assets/field/field-core.js'];
const homeAmbient = ['assets/field/drift.js', 'trace.js']; // the hero drift and the request trace
const bytesOf = (list) => list.reduce((sum, f) => sum + (exists(f) ? fs.statSync(path.join(root, f)).size : 0), 0);
const homeJsBytes = bytesOf(homeBoot);
if (homeJsBytes > 64 * 1024) fail('home', `first-party JS on the home is ${(homeJsBytes / 1024).toFixed(1)} KB; budget is 64 KB (design.md § Budgets)`);
const ambientJsBytes = bytesOf(homeAmbient);
if (ambientJsBytes > 10 * 1024) fail('home', `the home's ambient modules are ${(ambientJsBytes / 1024).toFixed(1)} KB; budget is 10 KB (design.md § Budgets)`);
// nothing the home runs goes uncounted: every script tag and every local dynamic import (three.js marks aside)
{
  const counted = new Set([...homeBoot, ...homeAmbient]);
  const homeJsSrc = fs.readFileSync(path.join(root, 'home.js'), 'utf8');
  const loaded = [...index.matchAll(/<script[^>]*\ssrc="([^"]+\.js)"/g)].map((m) => m[1]).concat([...homeJsSrc.matchAll(/import\('\.\/([^']+\.js)'\)/g)].map((m) => m[1]));
  for (const f of loaded) if (!/^(aperture-3d|marks-3d)\.js$/.test(f) && !counted.has(f)) fail('home', `${f} runs on the home but is not counted in a JS budget (design.md § Budgets)`);
}
for (const f of fs.readdirSync(path.join(root, 'assets/field')).filter((n) => n.endsWith('.svg'))) {
  const kb = fs.statSync(path.join(root, 'assets/field', f)).size / 1024;
  const budget = f.startsWith('sig-') ? 40 : 80; // signatures are tiles; studio and reference frames cover a hero
  if (kb > budget) fail(`assets/field/${f}`, `static frame is ${kb.toFixed(1)} KB; budget is ${budget} KB`);
}
// The field and the walkthrough make no network request and name no third party.
for (const f of ['assets/field/field-core.js', 'assets/field/field-signatures.js', 'assets/field/field-gl.js', 'assets/field/field-render.js', 'assets/field/field-worker.js', 'local-walk.js', 'work-index.js']) {
  if (!exists(f)) { fail(f, 'missing'); continue; }
  const js = fs.readFileSync(path.join(root, f), 'utf8');
  if (/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(js)) fail(f, 'must make no network request');
  if (/https?:\/\//.test(js)) fail(f, 'must not reference an external URL');
}
if (localIntel) {
  if (!/Illustrative walkthrough/.test(localIntel) || !/connects to nothing/.test(localIntel) || !/synthetic data/i.test(localIntel)) {
    fail('local-intelligence.html', 'the walkthrough must be labelled illustrative, synthetic, and connected to nothing');
  }
  const steps = (localIntel.match(/<ol class="walk__steps"[\s\S]*?<\/ol>/) || [''])[0];
  if ((steps.match(/<li data-step=/g) || []).length !== 7) fail('local-intelligence.html', 'the walkthrough needs its seven steps as a plain list for no-JS readers');
  if (!/src="local-walk\.js"/.test(localIntel)) fail('local-intelligence.html', 'local-walk.js is not loaded');
}
if (!/data-field-index/.test(work) || !/src="work-index\.js"/.test(work)) fail('work.html', 'the field index (built from the catalogue) is missing');

if (failures.length) {
  console.error(`Zero State validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}
console.log(`PASS: ${requiredPages.length} pages, sitemap/robots, product heroes, dark home, social cards, icons, 404, alt text, internal links, metadata, and product-source posture validated.`);
