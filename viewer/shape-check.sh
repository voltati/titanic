#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Can start as soon as the import is complete. Lighting is independent.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p cache
exec 7>cache/shape.lock; flock 7
ship=public/ship-manifest.json
walk=ship-route.json
# BK_LANE=--light while a light bake holds the normal lane.
bk() { BK_TIMEOUT=160 ../tools/bk "${BK_LANE:---run}" "$@"; }
# Hash the route and exactly the inputs used by loadWorld and edges, including the files.
key() {
  bk bash -c 'node --input-type=module <<"JS"
import {readFileSync as read} from "node:fs"
import {createHash} from "node:crypto"
const h=createHash("sha256")
for (const name of ["shape-check.sh","physics.ts","world.ts","route.ts","edges.ts","stress.ts","ship-route.json","package-lock.json"]) h.update(read(name))
const {places,zones}=JSON.parse(read("public/ship-manifest.json"))
h.update(JSON.stringify(places))
for(const {id,full,collision} of zones) h.update(id).update(read("public/"+full)).update(read("public/"+collision))
console.log(h.digest("hex"))
JS'
}
start=$(key)
if [[ -n "$start" && -e cache/shape.ok && "$start" = "$(cat cache/shape.ok)" ]]; then
  echo "Route, edge and stress checks passed for the same collision and door geometry, places, route and code. $start"
  exit 0
fi
run() { bk node --experimental-strip-types "$@"; }
run route.ts "$walk" "$ship"
run route.ts "$walk" "$ship" 1.5 back
run route.ts "$walk" "$ship" 2.94
run route.ts "$walk" "$ship" 2.94 back
run edges.ts "$ship" 20 1 1/2
run edges.ts "$ship" 20 1 2/2
run stress.ts "$walk" "$ship" 2
[[ "$start" = "$(key)" ]] || { echo 'FAIL geometry changed during tests'; exit 1; }
echo "$start" >cache/shape.ok
echo "Passed shape checks $start"
