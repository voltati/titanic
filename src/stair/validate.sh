#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=${1:-join}
bash src/stair/join-test.sh "$d" >parts/stair/"$d"-summary.log
tools/bk --light bash -ec 'cd viewer; node --import ../src/stair/node-shim.mjs --experimental-strip-types ../src/stair/lifts.mjs "$0"' "$d" >parts/stair/"$d"-rides.log
if [[ $d = join ]]; then
 tools/bk --light bash -ec 'node --experimental-strip-types src/stair/probe.mjs >parts/stair/doors.log; cd viewer; node --experimental-strip-types ../src/stair/seams.mjs >../parts/stair/seams.log'
fi
bash src/stair/routes.sh "$d"
