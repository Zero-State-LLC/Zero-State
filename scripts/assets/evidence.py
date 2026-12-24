#!/usr/bin/env python3
"""Zero State · AVIF derivatives for dossier evidence images (the originals are unchanged).

For every <figure class="dossier__evidence"> on product, client, community and skill pages whose
<picture> has a WebP source, writes <name>-720.avif beside it and adds an AVIF <source> for phones
(max-width 47.99rem) ahead of the WebP one. Wider screens keep the original WebP: re-encoding an
already-compressed WebP at full size to AVIF came out larger, so it is not done. Idempotent.
Needs Pillow and avifenc.
Run: python3 -I scripts/assets/evidence.py
"""
import glob, os, re, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def avif(src_png, out, quality=60):
    subprocess.run(['avifenc', '-q', str(quality), '--qalpha', '80', '-s', '4', src_png, out], check=True, capture_output=True)

pages = sorted(sum((glob.glob(os.path.join(ROOT, d, '*.html')) for d in ('products', 'clients', 'community', 'skills')), []))
for page in pages:
    html = open(page, encoding='utf-8').read()
    m = re.search(r'(<figure class="dossier__evidence"><picture[^>]*>)(<source srcset="\.\./(assets/[^"]+\.webp)" type="image/webp">)', html)
    if not m or 'image/avif' in html[m.start():m.start() + 600]:
        continue
    webp = os.path.join(ROOT, m.group(3))
    base = webp[:-5]
    im = Image.open(webp)
    with tempfile.TemporaryDirectory() as tmp:
        widths = []
        for label, w in (('720', 720),):
            if im.width <= 760:
                continue
            h = round(im.height * w / im.width)
            p = os.path.join(tmp, f'{label}.png')
            (im if w == im.width else im.resize((w, h), Image.LANCZOS)).save(p)
            avif(p, f'{base}-{label}.avif')
            widths.append((f'{label}', w))
    rel = '../' + os.path.relpath(base, ROOT)
    if not widths:
        continue
    source = f'<source type="image/avif" media="(max-width: 47.99rem)" srcset="{rel}-720.avif">'
    html = html.replace(m.group(0), m.group(1) + source + m.group(2), 1)
    open(page, 'w', encoding='utf-8').write(html)
    kb = sum(os.path.getsize(f'{base}-{l}.avif') for l, _ in widths) / 1024
    print(f'{os.path.relpath(page, ROOT):38} {os.path.basename(webp):28} webp {os.path.getsize(webp)/1024:6.0f} KB -> avif {", ".join(l for l, _ in widths)} ({kb:.0f} KB total)')
