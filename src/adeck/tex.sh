#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# carving maps. tools/bk --run bash src/adeck/tex.sh
cd "$(dirname "$0")/../.." && node src/adeck/relief.mjs || exit 1
cd parts/adeck/tex; for n in orn-n orn-oak orn-white leaf-n leaf-white trellis-n trellis-oak trellis-white; do (magick $n.png -quality 88 -sampling-factor 4:4:4 $n.jpg && rm $n.png) & done; wait; ls -la *.jpg | awk '{print $5,$NF}'
