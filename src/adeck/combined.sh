#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called in the light lane. The test only writes under parts/adeck and src/adeck.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
export ADECK_SNAPSHOT=combined ADECK_PREVIEW=1 ADECK_0500=1 PLAIN_READING=1 PLAIN_POOP=join PLAIN_LIFT_0500=1
export PLAIN_HULL_MANIFEST=parts/hull/joint-0500/export/hull/hull-manifest.json
if [[ ${1:-} != checks ]]; then bash src/adeck/join.sh; fi
node --experimental-strip-types src/adeck/junctions.mjs |tee "$d/combined-A.log"
bash src/adeck/access.sh |tee "$d/combined-access.log"
node src/adeck/daylight.mjs |tee "$d/combined-windows.log"
node --import ./src/stair/node-shim.mjs --experimental-strip-types parts/ends-rooms/walk.mjs "$d/combined/public/ship-manifest.json" |tee "$d/combined-stern.log"
p=$(mktemp "$PWD/src/adeck/lift-XXXX.mjs")
trap 'rm -f "$p"' EXIT
sed "s@../../parts/stair/'+folder+'/public/@../../parts/adeck/combined/public/@" src/stair/lifts.mjs >"$p"
grep -q 'adeck/combined' "$p"
! grep -q 'writeFile' "$p"
(cd viewer; node --import ../src/stair/node-shim.mjs --experimental-strip-types "$p" joinE) |tee "$d/combined-lifts.log"
