#!/usr/bin/env python3
"""Zero State · lighter images for the Work catalogue and the field index (the originals are unchanged).

The catalogue shows each entry's evidence at 84-220 px and the field index's tiles clone it at about
250-830 px, yet both always loaded the full-size WebP (and Slosh's 722 KB animated GIF): about 1.8 MB on a
phone. For every <span class="entry__evidence"> in work.html this writes <name>-720.webp beside the WebP and
turns its <source> into a srcset of both widths with a sizes hint, so phones and 1x screens take the light
file and large 2x screens can still choose the original. WebP, not AVIF: AVIF was smaller still but cost
measurable main-thread time to decode under a phone's CPU (Lighthouse A/B, 2026-12-05). An entry shown as a
bare animated GIF gets a still WebP of its first frame with content (<name>-still.webp) in a <picture>: a
still in the index, and nothing there that keeps moving after the visitor pauses motion. Idempotent.
Needs Pillow. Run: python3 -I scripts/assets/catalogue.py
"""
import os, re
from PIL import Image, ImageStat

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAGE = os.path.join(ROOT, 'work.html')
# below 62rem the hint is deliberately small: a phone-width tile at 3x needs ~1170 px, but art dimmed under a
# field and scrims reads fine from the 720 w file (about 1.85 device px per css px), so phones take that one
SIZES = '(min-width: 62rem) 40vw, 240px'

html = open(PAGE, encoding='utf-8').read()
changed = 0


def smaller_webp(m):
    global changed
    src = m.group(1)
    full = os.path.join(ROOT, src + '.webp')
    im = Image.open(full)
    if im.width <= 760:
        return m.group(0)
    out = os.path.join(ROOT, src + '-720.webp')
    if not os.path.exists(out):
        im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS).save(out, 'WEBP', quality=80, method=6)
    changed += 1
    return f'<source srcset="{src}-720.webp 720w, {src}.webp {im.width}w" sizes="{SIZES}" type="image/webp">'


def still_gif(m):
    global changed
    img, src = m.group(1), m.group(2)
    base = src[:-4]
    out = os.path.join(ROOT, base + '-still.webp')
    if not os.path.exists(out):
        im = Image.open(os.path.join(ROOT, src))
        # the first frame with content (some GIFs open on a black frame)
        for i in range(getattr(im, 'n_frames', 1)):
            im.seek(i)
            if max(ImageStat.Stat(im.convert('RGB')).stddev) > 4:
                break
        frame = im.convert('RGB')
        if frame.width > 760:
            frame = frame.resize((720, round(frame.height * 720 / frame.width)), Image.LANCZOS)
        frame.save(out, 'WEBP', quality=82, method=6)
    changed += 1
    return f'entry__evidence"><picture class=""><source srcset="{base}-still.webp" type="image/webp">{img}</picture>'


# only plain single-file WebP sources inside the catalogue's evidence pictures (already-converted ones carry a srcset list)
html = re.sub(r'(?<=entry__evidence"><picture class="">)<source srcset="([^" ,]+)\.webp" type="image/webp">', smaller_webp, html)
html = re.sub(r'entry__evidence">(<img[^>]*src="([^"]+\.gif)"[^>]*>)', still_gif, html)
open(PAGE, 'w', encoding='utf-8').write(html)
print(f'work.html: {changed} entries updated')
