#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# croppairs.sh PHOTO [NAMES]  called by crops.sh inside one lock turn
python3 -c "import json;[print(n,*r) for n,r in json.load(open('src/stair/crops.json')).items()]" | { while read n x y w h; do [ -n "$2" ] && [[ ",$2," != *",$n,"* ]] && continue
 magick \( "$1" -crop ${w}x${h}+$x+$y +repage -colorspace sRGB -type TrueColor -gamma 1.6 \) renders/stair/crop/$n.png ${A:-+append} -quality 90 renders/stair/crop/$n-pair.jpg </dev/null & done; wait; }
