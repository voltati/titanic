#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# lift-0700 with A-76 given to the detailed reading room. Only A and Boat Deck are regenerated.
# `lift-reading.sh control` regenerates the same decks without the reading room, to show what else moves.
set -euo pipefail
cd "$(dirname "$0")/../.."
base=parts/plain/lift-0700
name=lift-reading reading=1
if [[ ${1:-} == control ]]; then name=../adeck/plain-control reading=0; fi
d=parts/plain/$name
mkdir -p "$d/plain"
cp "$base"/zones-*.json "$d/"
cp "$base"/plain/* "$d/plain/"
unset PLAIN_POOP PLAIN_STERN PLAIN_LOWER PLAIN_STAIRS PLAIN_SKIN PLAIN_GUARDS_0700 PLAIN_LIFT_BASE
export PLAIN_VARIANT=$name PLAIN_LIFT_0500=1 PLAIN_READING=$reading
node src/plain/gen.mjs A BOAT
node src/plain/manifest.mjs
node --input-type=module <<'JS'
import {J,rooms} from './src/plain/rooms.mjs'
import {metadata} from './src/plain/variant.mjs'
import {writeFileSync} from 'node:fs'
const details=J('parts/plain/lift-0700/detailed.json'),shared=J('parts/plain/lift-0700/shared-boundaries.json')
if(process.env.PLAIN_READING==='1')for(const [i,c] of rooms('A').clear.slice(-38).entries()){
 const [a,b,x,y]=c
 ;(details.A??=[]).push({by:'adeck-reading',clear:c,...(i===0?{ids:['A-76']}:{})})
 shared.boundaries.push({zone:'adeck-reading',deck:'A',name:'A-76 floor reservation '+(i+1),polygon:[[a,x],[b,x],[b,y],[a,y]],source:'src/plain/rooms.mjs'})
}
for(const [f,data] of [['detailed',details],['shared-boundaries',shared]])writeFileSync(metadata+f+'.json',JSON.stringify(data,null,2)+'\n')
JS
(cd "$d" && sha256sum detailed.json shared-boundaries.json plain/*.glb plain/plain-manifest.json >SHA256SUMS)
python3 - "$base" "$d" <<'PY'
from pathlib import Path
import sys
a,b=map(Path,sys.argv[1:])
print('changed:',sorted(f.name for f in (a/'plain').iterdir() if f.read_bytes()!=(b/'plain'/f.name).read_bytes()))
PY
