#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
folder=${1:-join}
d=$PWD/parts/stair/$folder
mkdir -p "$d"
sed 's:parts/plain/check/snapshot:parts/stair/join:;s:cd "$(dirname "$0")/../..":cd "$PWD":' src/plain/join-stage.sh > "$d/stage.sh"
if [ "$folder" = joinE ]; then
 sed -i 's|parts/stair/join|parts/stair/joinE|g; /cd viewer/i ln -sfn "$PWD/parts/plain/lift-0500/plain" "$input/plain"\nfor f in "$PWD"/parts/stair/lift-0500/stair*; do ln -sfn "$f" "$input/"; done' "$d/stage.sh"
fi
tools/bk --light bash "$d/stage.sh"
# Use the plain builder's test with the joined collider, restricting it to our two flights.
sed -e "s@../../viewer/node_modules@../../../viewer/node_modules@;s|from './|from '../../../src/plain/|g;s|import('./join-model|import('../../../src/plain/join-model|;s|parts/plain/check/|parts/stair/$folder/|;s/if (!e.up \&\& e.D === D)/if ([62,63].includes(e.id) \&\& !e.up \&\& e.D === D)/" src/plain/route.mjs > "$d/flights-test.mjs"
tools/bk --light env SHIP_OUT="$d/public" JOINED=1 node --experimental-strip-types "$d/flights-test.mjs" E F
python3 - "$d" <<'PY'
import json,sys
d=sys.argv[1]
a=sum([json.load(open(d+'/joined-stairs-'+k+'.json')) for k in 'EF'],[])
print(a)
assert {s['id'] for s in a}=={62,63} and all(s['up']==s['down']=='ok' for s in a)
PY
