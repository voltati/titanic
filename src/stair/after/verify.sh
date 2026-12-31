#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
a=src/stair/after;d=parts/stair/after
if [ "${1:-}" = finish ]; then
 python3 "$a/finish.py"
 node src/stair/compact.mjs "$d/raw" "$d/export" 3.2 > "$d/compact.log"
 node src/stair/audit.mjs "$d/export" "$d/audit.json"
fi
status=0
python3 "$a/measure.py" > "$d/measure.log" || status=1
bash "$a/retest.sh" || status=1
exit "$status"
