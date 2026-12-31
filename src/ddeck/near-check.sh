#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d=parts/ddeck/near
[[ ${SHOT_ONLY:-0} == 1 ]] || DDECK_STAGE=near NEAR=1 bash src/ddeck/rebuild-next.sh saloon
mkdir -p "$d/view"
for f in parts/ddeck/view/*;do case "$f" in */export|*/ddeck.json) continue;;esac;ln -sfn "$PWD/$f" "$d/view/";done
ln -sfn "$PWD/$d/export" "$d/view/export"
cp parts/ddeck/view/ddeck.json "$d/view/"
for f in export/stair-BC-*.glb;do ln -sfn "$PWD/$f" "$d/$f";done
o=reviews/ddeck-crops/overlay/arm
tools/bk --run node viewer/shot.mjs --data "$d/view/ddeck.json" --cameras parts/ddeck/cameras.json --photo walker --crop 379x443+1059+654 --width 1250 --pair "$o-pair.png" --out renders/ddeck/arm.png
tools/bk --light tools/overlay "$o-pair.png" "$o"
