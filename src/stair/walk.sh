#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# walk.sh [ROUTE] [SPEED] [back]  Walks parts/stair-route.json with the viewer's own physics. Reads the GLBs straight from export/, writes nothing in viewer/. The D and A deck rooms next door are loaded with it.
R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp); 
python3 - "$R" "$T" <<'P'
import json,sys
m=json.load(open(sys.argv[1]+'/export/stair-manifest.json'))
# the rooms next door own the floor beyond the zone borders
for o in('ddeck','adeck'):m['zones']+=json.load(open(sys.argv[1]+'/export/'+o+'-manifest.json'))['zones']
for z in m['zones']:
  for k in('full','light','collision'):z[k]='../../export/'+z[k]
json.dump(m,open(sys.argv[2],'w'))
P
cd "$R/viewer" && ../tools/bk --run node --import ../src/stair/node-shim.mjs --experimental-strip-types route.ts "${1:-$R/parts/stair-route.json}" "$T" "${2:-1.5}" ${3:-}; c=$?; rm -f "$T"; exit $c
