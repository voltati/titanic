#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
bash src/adeck/build.sh "$1" "$d/preview" >"$d/trial-$1.log" 2>&1
tools/bk --light node src/adeck/check_indices.mjs "$1" "$d/preview/adeck/" > "$d/trial-$1-indices.log"
tail -1 "$d/trial-$1-indices.log"
tools/bk --light env ADECK_PREVIEW=1 bash src/adeck/recheck.sh > "$d/recheck-$1-preview.log" 2>&1
bash src/adeck/light.sh >"$d/$1-sky.log" 2>&1
python3 src/adeck/verify-light.py >"$d/$1-lit-check.log"
bash src/adeck/plates.sh "$1" batch
