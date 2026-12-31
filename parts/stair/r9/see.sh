#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
# Pictures of the build from the solved cameras: see.sh [crop names]
R=parts/stair/r9
node $R/node/crops.mjs after "$@"
tools/bk --light node --max-old-space-size=1400 $R/node/see.mjs --set $R/out/c1,parts/release/work/20261231-r8c-final/joined-gwRg1I/input/ddeck/ddeck-reception-full.glb --batch $R/pics/after.json
