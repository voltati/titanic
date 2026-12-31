#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# tex.sh  carving maps: height fields, then JPG. One lock turn: tools/bk --run bash src/stair/tex.sh
cd "$(dirname "$0")/../.." && node src/stair/relief.mjs || exit 1
cd parts/stair-tex; for n in carve-n carve-oak bands-n bands-oak bands-white bronze-n bronze-col; do (magick $n.png -quality 88 -sampling-factor 4:4:4 $n.jpg && rm $n.png) & done; wait; ls -la *.jpg | awk '{print $5,$NF}'
