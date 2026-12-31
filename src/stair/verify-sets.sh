#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec '
 node src/stair/audit.mjs export parts/stair/03-audit.json >parts/stair/03-audit.log
 node src/stair/audit.mjs parts/stair/lift-0500 >parts/stair/audit.log
 python3 src/stair/reveals.py >parts/stair/reveals.log
 cd viewer
 for d in join joinE; do
  for c in own near; do
   node --import ../src/stair/node-shim.mjs --experimental-strip-types ../src/stair/leaves.mjs "$d" "$c" >../parts/stair/"$d"-"$c".log
  done
 done
 cd ..
 python3 src/stair/results.py
'
