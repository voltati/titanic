#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
bash src/adeck/trial.sh lounge
tools/bk --light bash -c 'node src/adeck/timber.mjs parts/adeck/preview/adeck |tee parts/adeck/timber.log; node src/adeck/measure.mjs parts/adeck/preview/adeck >parts/adeck/trial-measure.log; python3 src/adeck/grid.py H1546 F79'
python3 - <<'PY'
import re
a=[int(x) for x in re.findall(r'"calls":\d+,"triangles":(\d+)',open('parts/adeck/lounge-batch-shot.log').read())]
print(a)
assert len(a)==2 and max(a)<=300000
PY
bash src/adeck/details.sh lounge H1546 > "$d/cover-H.log" 2>&1
bash src/adeck/details.sh lounge F79 > "$d/cover-F.log" 2>&1
bash src/adeck/look.sh lounge l1 >"$d/render-l1.log" 2>&1
