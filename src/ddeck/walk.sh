#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# walk.sh ROUTE...   walks parts/ddeck/route-ROUTE.json with the viewer's own physics (floor, headroom, blocked), doors open
R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp)
python3 - "$R" "$T" <<'P'
import json,sys
m=json.load(open(sys.argv[1]+'/parts/ddeck/view/ddeck.json'))
m['zones']=[z for z in m['zones'] if z['id'].startswith(('ddeck','hull-')) or z['id']=='stair-D']
for z in m['zones']:
  for k in('full','light','collision'):z[k]='../../parts/ddeck/view/'+z[k]
json.dump(m,open(sys.argv[2],'w'))
P
cd "$R/viewer"; for r in "$@"; do ../tools/bk --run node --import ../src/stair/node-shim.mjs --experimental-strip-types route.ts "$R/parts/ddeck/route-$r.json" "$T" > "$R/parts/ddeck/walk-$r.txt" 2>&1; c=$?; echo "$r exit $c points $(grep -c '"point"' "$R/parts/ddeck/walk-$r.txt")/$(python3 -c "import json;print(len(json.load(open('$R/parts/ddeck/route-$r.json')))-1)") $(tail -1 "$R/parts/ddeck/walk-$r.txt" | cut -c1-200)"; done; rm -f "$T"
