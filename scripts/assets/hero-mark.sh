#!/bin/sh
# Zero State · responsive derivatives of the hero mark (the mark itself is unchanged).
# Source: assets/danny-email-bundle/retina/zero_state_logo_retina.png (2244 × 2373, owner-supplied).
# Needs: python3 with Pillow, cwebp, avifenc (Homebrew: webp, libavif). Re-run after the source changes.
set -eu
cd "$(dirname "$0")/../.."
SRC=assets/danny-email-bundle/retina/zero_state_logo_retina.png
TMP=$(mktemp -d)
for W in 360 640 1200; do
  python3 -I -c "import sys; from PIL import Image; im=Image.open(sys.argv[1]); h=round(im.height*int(sys.argv[2])/im.width); im.resize((int(sys.argv[2]),h), Image.LANCZOS).save(sys.argv[3])" "$SRC" "$W" "$TMP/m$W.png"
  [ "$W" = 1200 ] || cwebp -quiet -q 82 -alpha_q 90 "$TMP/m$W.png" -o "assets/brand/zero_state_logo_$W.webp"
  avifenc -q 62 --qalpha 80 -s 4 "$TMP/m$W.png" "assets/brand/zero_state_logo_$W.avif" >/dev/null
done
rm -rf "$TMP"
ls -l assets/brand/zero_state_logo_*
