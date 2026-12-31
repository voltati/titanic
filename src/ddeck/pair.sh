#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=reviews/ddeck-crops/overlay
mkdir -p "$d" renders/ddeck
for n in "$@"; do
 c=()
 case $n in
  bay) c=(--crop 1164x831+219+574) ;;
  stair) c=(--crop 1250x844+114+134) ;;
  plate) c=(--crop 1380x660+39+66) ;;
 esac
 tools/bk --run node viewer/shot.mjs --data parts/ddeck/view/ddeck.json --cameras parts/ddeck/cameras.json --photo "$n" "${c[@]}" --width 1500 --pair "$d/$n-pair.png" --out "renders/ddeck/$n.png"
 tools/bk --light tools/overlay "$d/$n-pair.png" "$d/$n"
done
