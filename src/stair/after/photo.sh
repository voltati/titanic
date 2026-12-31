#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d=parts/stair/after
r=renders/stair/after
for k in "$@"; do
 section=first; if [ "$k" = G10776 ];then section=second;fi
 if [ "${LIT:-}" != yes ];then python3 src/stair/after/combined.py "$section";fi
 tools/bk --run node viewer/shot.mjs --data "$d/$section-photo.json" --cameras "$d/cameras.json" --photo "$k" --width 1500 --pair "$r/$k-pair.png" --out "$r/$k.png"
 tools/bk --light bash -ec 'tools/overlay "$1-pair.png" "$1"; for f in "$1" "$1-half" "$1-edges"; do magick "$f.png" -resize 860x -quality 91 "$f-small.jpg"; done' _ "$r/$k"
done
