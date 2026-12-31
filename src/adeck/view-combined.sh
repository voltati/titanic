#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Keep the normal sky cache. Transfer only the geometry and manifest from the checked join.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
tools/bk --light bash -c '
 set -euo pipefail
 d=parts/adeck
 cmp "$d/preview/adeck/adeck-reading-full.glb" "$d/combined/public/ship/adeck-reading-full.glb"
 cp -a --reflink=auto "$d/combined/public/." "$d/snapshot/public/"
 node src/adeck/check_indices.mjs reading "$d/preview/adeck/" | tee "$d/trial-reading-indices.log"
 node src/adeck/measure.mjs "$d/preview/adeck" > "$d/trial-measure.log"
 node src/adeck/bow.mjs >"$d/bow.tsv"
 node src/adeck/daylight.mjs |tee "$d/reading-windows.log"
'
bash src/adeck/light.sh >"$d/reading-sky3.log" 2>&1
python3 src/adeck/verify-light.py >"$d/reading-lit-check3.log"
bash src/adeck/plates.sh reading batch
tools/bk --light python3 src/adeck/grid.py F81
tools/bk --run node src/adeck/visitor.mjs >"$d/visitor.log" 2>&1
