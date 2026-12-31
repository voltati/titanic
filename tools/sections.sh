#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# sections.sh: section drawings of The Shipbuilder 1911 at 300 dpi, turned upright; engine plates VI-VIII at a third scale
cd "$(dirname "$0")/../refs/below"
r(){ pdftoppm -r 300 -gray -png -f $1 -l $1 shipbuilder/the_shipbuilder_special_numbers.pdf sections/t$1; magick sections/t$1*.png -rotate $3 +repage sections/$2.png; rm sections/t$1*.png; }
r 237 fig44-boiler-rooms-1-2 0; r 245 fig53-reciprocating-engine-room 90; r 243 fig51-turbine-room 90; r 212 fig14-midship 0
r 293 fig113-second-dining 90; r 299 fig119-third-general 0
for p in 323:plate6-boiler-rooms-1-2 325:plate7-engine-elevation 327:plate8-engine-plan; do magick plates/p${p%%:*}.png -colorspace gray -resize 50% sections/${p#*:}.png; done
