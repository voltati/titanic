#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d=parts/stair/after
a=src/stair/after
python3 "$a/landing-test.py"
export STAIR_PLAIN="$PWD/$d/landing-test/plain"
bash "$a/verify.sh" >"$d/final-check.log" 2>&1
node --experimental-strip-types "$a/sill.mjs" >"$d/final-sill.log"
python3 "$a/summary.py" | tee "$d/summary.log"
