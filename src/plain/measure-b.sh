#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called through tools/bk --light. Do not retain the published illustration.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d parts/plain/source.XXXXXX)
trap 'rm -f "$tmp"/page-*.png parts/plain/BEV.gray; rmdir "$tmp"' EXIT
curl -fsSL 'https://markchirnside.co.uk/wp-content/uploads/2022/11/Titanic_sA-deckPromenadeEnclosureBTS2016-MarkChirnside.pdf' | pdfimages -png -f 3 -l 3 - "$tmp/page"
test "$(magick identify -format '%wx%h' "$tmp/page-000.png")" = 5836x1087
magick "$tmp/page-000.png" -colorspace Gray -depth 8 gray:parts/plain/BEV.gray
node src/plain/measure.mjs B
