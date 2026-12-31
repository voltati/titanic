#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
export PLAIN_READING=1 ADECK_PREVIEW=1
if [[ ${1:-} != rejoin ]]; then
 bash src/adeck/build.sh reading "$d/preview" >"$d/trial-reading.log" 2>&1
fi
tools/bk --light bash -c '
 set -eo pipefail
 d=parts/adeck
 node src/adeck/check_indices.mjs reading "$d/preview/adeck/" | tee "$d/trial-reading-indices.log"
 node src/adeck/measure.mjs "$d/preview/adeck" > "$d/trial-measure.log"
 bash src/adeck/recheck.sh |tee "$d/recheck-reading-preview.log"
 node src/adeck/bow.mjs >"$d/bow.tsv"
 node src/adeck/daylight.mjs |tee "$d/reading-windows.log"
'
bash src/adeck/light.sh >"$d/reading-sky.log" 2>&1
python3 src/adeck/verify-light.py >"$d/reading-lit-check.log"
bash src/adeck/plates.sh reading batch
tools/bk --light python3 src/adeck/grid.py F81
bash src/adeck/plates.sh corridor batch
