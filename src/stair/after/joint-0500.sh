#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../../.."
d="$PWD/parts/stair/joint-0500"
mkdir -p "$d/input" "$d/public" "$d/good"
for f in export/*; do
 case "$f" in export/stair*|export/plain|export/hull|export/poop) continue;; esac
 ln -sfn "$PWD/$f" "$d/input/"
done
ln -sfn "$PWD/parts/hull/joint-0500/export/hull" "$d/input/hull"
ln -sfn "$PWD/parts/plain/lift-0500/plain" "$d/input/plain"
python3 - <<'PYCODE'
import json
assert not any(v['id'].startswith('poop-C-') for v in json.load(open('parts/hull/joint-0500/records/openings.json'))['openings'])
PYCODE
for f in parts/stair/lift-0500/stair*;do ln -sfn "$PWD/$f" "$d/input/"; done
export SHIP_EXPORT="$d/input" SHIP_GOOD="$d/good" SHIP_OUT="$d/public"
(cd viewer;node join.mjs) > "$d/join.log"
tail -1 "$d/join.log"
if grep '^FAULT' "$d/join.log";then exit 1;fi
for f in parts/stair/lift-0500/*.glb;do name=${f##*/}; [[ $name == stair-ext-boat-* ]] && continue; cmp "$f" "$d/public/ship/$name";done
python3 - <<'PY'
import json
from pathlib import Path
p=Path('parts/stair/joint-0500')
m=json.load(open(p/'public/ship-manifest.json'))
m['zones']=[z for z in m['zones'] if z['bounds'][0][0]<110 and z['bounds'][1][0]>85]
for z in m['zones']:
 for k in ('full','collision','light'):z[k]='../../parts/stair/joint-0500/public/'+z[k]
json.dump(m,open(p/'local.json','w'))
PY
status=0
bash src/stair/after/lower.sh joint-0500 || status=1
node --experimental-strip-types src/stair/cprobe.mjs > "$d/approaches.log" || status=1
tail -8 "$d/approaches.log"
cd viewer
for spec in lifts leaves 'leaves near'; do
 read -r name arg <<< "$spec"
 node --experimental-strip-types "../src/stair/$name.mjs" joint-0500 "$arg" > "$d/$name$arg.log" || status=1
 tail -2 "$d/$name$arg.log"
done
for way in down back; do
 node --import ../src/stair/node-shim.mjs --experimental-strip-types route.ts ../parts/stair-route.json "$d/local.json" 1.5 "$way" > "$d/$way.log" || status=1
 grep -c '"issue":""' "$d/$way.log"
 test "$(grep -c '"issue":""' "$d/$way.log")" = 53 || status=1
done
exit "$status"
