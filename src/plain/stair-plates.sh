#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
out=parts/plain/check
pair(){
  local id=$1 lo=$2 up=$3 x=$4 y=$5
  magick refs/below/plans/PLAN-{"$lo","$up"}.png -crop "320x250+$((8880-10*x-160))+$((520+10*y-125))" +repage +append "$out/pair-$id.png"
}
pair 19 E D 302 -20
pair 20 E D 636 -33
pair 63 E D 314 0
pair 26 F E 253 -19
pair 29 F E 422 0
pair 47 F E 583 20
pair 62 F E 314 0
pair 38 G F 196 -6
magick "$out"/pair-{19,20,63,26,29,47,62,38}.png -append "$out/stair-plates.png"
pair d12 D G 98 0
pair d301 D D 786 -33
pair d370 D D 786 33
pair d288 D D 838 -16
pair g515 G G 637 -3
pair g515b G G 615 36
magick "$out"/pair-{d301,d370,d288,g515,g515b}.png -crop 320x250+0+0 +repage -append "$out/door-plates.png"
node --experimental-strip-types src/plain/diagnose.mjs >parts/plain/check/diagnose.log
