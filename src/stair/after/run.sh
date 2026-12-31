#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../../.."
a=src/stair/after
d=parts/stair/after
run_stair_script(){ tools/bk --session stair script - --root "$PWD" --module_paths "$PWD/src" --params "{\"root\":\"$PWD\"}" --max_heap_mb 2048 --timeout_ms 600000 < "$1"; }
stop_stair(){ tools/bk --session stair session.shutdown || true; }
if [ "${1:-}" != finish ];then
 trap stop_stair EXIT
 if [ "${1:-}" != export ];then
  python3 "$a/compose.py" "$@" > "$d/build.js"
  run_stair_script "$d/build.js"

 fi
 run_stair_script "$a/export.js"
 stop_stair;trap - EXIT
fi
if [ "${CHECK:-}" = yes ];then
 tools/bk --light bash "$a/verify.sh" finish
else
 tools/bk --light bash -ec 'd=parts/stair/after; python3 src/stair/after/finish.py; node src/stair/compact.mjs "$d/raw" "$d/export" 3.2; node src/stair/audit.mjs "$d/export" "$d/audit.json"'
fi
