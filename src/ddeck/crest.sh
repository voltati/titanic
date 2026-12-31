#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=reviews/ddeck-crops/overlay
tools/bk --run node viewer/shot.mjs --data parts/ddeck/view/ddeck.json --cameras parts/ddeck/cameras.json --photo walker --crop 514x339+437+754 --width 1364 --pair "$d/crest-pair.png" --out renders/ddeck/crest.png
tools/bk --light tools/overlay "$d/crest-pair.png" "$d/crest"
tools/bk --light magick "$d/crest-pair.png" -quality 96 reviews/ddeck-crops/w-crest.jpg
