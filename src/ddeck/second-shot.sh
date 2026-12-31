#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d=parts/ddeck/${DDECK_STAGE:-next}/export
o=reviews/ddeck-crops/second${CROP_SUFFIX:-}
mkdir -p "$o"
python3 - "$d" <<'PY'
import json,sys
d=sys.argv[1]
m=json.load(open(d+'/ddeck-manifest.json'))
m['zones']=[z for z in m['zones'] if z['id'] in ['ddeck-second','ddeck-landing'] or z['id'].startswith('ddeck-second-seats-')]
assert len(m['zones'])>=2
for z in m['zones']:z['neighbours']=[n for n in z['neighbours'] if n in ['ddeck-second','ddeck-landing']]
m['lights']=[l for l in m['lights']if l[0]>193]
m['places']=[p for p in m['places']if p[2]>193]
json.dump(m,open(d+'/second-view.json','w'))
PY
for side in "$@"; do
 case "$side" in
 wide) cut=1312x799+87+98;;
 ceiling) cut=672x361+102+114;;
 column) cut=383x431+690+257;;
 hatch) cut=462x311+221+384;;
 arch) cut=202x257+1298+349;;
 doors) cut=433x240+655+410;;
 windows) cut=309x235+91+405;;
 aisle) cut=427x277+202+605;;
 chairs) cut=433x220+521+659;;
 setting) cut=511x202+846+685;;
 *) exit 2;;
 esac
 tools/bk --run bash -ec '
   node viewer/shot.mjs --data "$1/second-view.json" --cameras parts/ddeck/second/cameras.json --photo olympic --crop "$2" --width 1360 --pair "$3/$4-pair.png" --out "renders/ddeck/second-$4.png"
   if [[ $4 == column ]];then bash src/ddeck/second-column.sh "$3";else tools/overlay "$3/$4-pair.png" "$3/$4";fi
 ' bash "$d" "$cut" "$o" "$side"
done
