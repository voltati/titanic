#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# pairs.sh PREFIX PHOTO   photograph crop above, render below, from renders/adeck/crop into reviews/adeck-crops
cd "$(dirname "$0")/../.."; mkdir -p reviews/adeck-crops
python3 -c "
import json
for n,c in json.load(open('src/adeck/crops.json')).items():
    if n.startswith('$1'):print(n,*c[1:5])" | while read -r n x y w h; do
 magick \( "$2" -crop ${w}x$h+$x+$y +repage -colorspace sRGB -resize 900x900\> \) \( renders/adeck/crop/$n.png -resize 900x900\> \) -background white -gravity center -append -quality 88 reviews/adeck-crops/$n.jpg; done
