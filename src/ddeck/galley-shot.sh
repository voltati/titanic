#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# The viewer loads full detail for every explicit zone. Use the rooms around the camera.
set -euo pipefail
d=parts/ddeck/services/parts/ddeck/join/public
mkdir -p renders/ddeck/galley
python3 - "$d" <<'PY'
import json,sys
d=sys.argv[1]
m=json.load(open(d+'/ship-manifest.json'))
ids={'plain-S4-D','plain-S5-D','ddeck-galley'}
m['zones']=[z for z in m['zones']if z['id']in ids]
assert len(m['zones'])==3
for z in m['zones']:z['neighbours']=[q for q in z['neighbours']if q in ids]
m['lights']=[l for l in m['lights']if 146<l[0]<196 and 16.5<l[2]<20.2]
m['places']=[];m['links']=[]
json.dump(m,open(d+'/services.json','w'))
PY
for side in "$@"; do
 case "$side" in
 ranges) p='541 0 5.2 557 0 2.4';;
 ovens) p='551 -0.5 4.6 556 -8 2.1';;
 steam) p='547 12.65 5.25 556 16.3 2.6';;
 pantry) p='486 -23.8 5.2 504 -27.8 2.2';;
 bakery) p='588.6 -19.2 5.1 592 -13 3.2';;
 scullery) p='562 32 5.3 567 38 2.8';;
 second) p='618.55 -17.5 5.2 618.55 0 2.6';;
 grill) p='541 -12.8 5.1 549 -16 2.7';;
 *) exit 2;;
 esac
 camera=$(python3 - $p <<'PY'
import sys,json
d=json.load(open('records/datum.json'));a=d['decks_amidships']['D'];k=d['sheer']['k']['DEFG']['aft']
def point(x,y,h):
 z=a['z_side_ft']+k*((x-426)/425)**2+(a['z_centre_ft']-a['z_side_ft'])*(1-(y/46)**2)
 return [round(.3048*t,5)for t in (x,y,z+h)]
v=list(map(float,sys.argv[1:]))
print(json.dumps(dict(position=point(*v[:3]),target=point(*v[3:]),fovY=61)))
PY
 )
 tools/bk --run node viewer/shot.mjs --data "$d/services.json" --camera "$camera" --size 1200x720 --out "renders/ddeck/galley/$side.png"
done
