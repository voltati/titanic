#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Builds the parts that need only Node again, into export/. Run "npm ci" in viewer/ first.
#   tools/rebuild.sh [hull] [poop] [stair] [plain]     without a name: all four, about two minutes
# plain needs a finished export/hull, because the rooms from D deck down are fitted to its plating.
# The furnished rooms on A and D deck need Blender, see HANDOFF.md.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d viewer/node_modules/three ] || { echo "Run npm ci in viewer/ first."; exit 2; }
want=" ${*:-hull poop stair plain} "; has() { [[ "$want" == *" $1 "* ]]; }
node="tools/bk --light node --max-old-space-size=1300"
join() { local bad=0 p; for p in "$@"; do wait "$p" || bad=1; done; return $bad; }
pids=(); mkdir -p export
if has hull; then $node src/hull/export.mjs --out export/hull > export/hull.log 2>&1 & pids+=($!); fi
if has poop; then mkdir -p export/poop; cp parts/ends-rooms/r9/data/poop-manifest.json export/poop/; POOP_OPENINGS=records/openings.json $node src/ends-rooms/build.mjs export/poop > export/poop.log 2>&1 & pids+=($!); fi
if has stair; then (sh parts/stair/r9/build.sh && mkdir -p export/stair && cp parts/stair/r9/out/c1/* export/stair/) > export/stair.log 2>&1 & pids+=($!); fi
join "${pids[@]}" || { tail -n 3 export/*.log; exit 1; }
if has plain; then
  export PLAIN_OPENINGS=records/openings.json PLAIN_POOP=join PLAIN_GUARDS_0700=1 PLAIN_LIFT_0500=1 PLAIN_READING=1 PLAIN_LOWER=0 PLAIN_SECOND=1 PLAIN_LATER=1 PLAIN_VARIANT=build
  v=parts/plain/build; mkdir -p $v/plain $v/unfit; pids=()
  for d in A B BOAT C D E F G O T; do $node src/plain/gen.mjs $d > $v/$d.log 2>&1 & pids+=($!); done
  join "${pids[@]}" || { tail -n 3 $v/*.log; exit 1; }
  for k in D E F G orlop tank; do cp $v/plain/plain-S?-$k-*.glb $v/unfit/; done
  $node src/plain/skin-fit.mjs $v/unfit $v/plain export/hull full,light,collision > $v/fit.log
  PLAIN_HULL_MANIFEST=export/hull/hull-manifest.json $node src/plain/manifest.mjs > $v/manifest.log
  rm -rf export/plain; cp -r $v/plain export/plain
fi
for p in export/*/; do echo "$p $(ls "$p" | grep -c 'glb$') GLB files"; done
