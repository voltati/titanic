#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/lift-0500
if [[ -d parts/plain/pre-skin-0500 ]]; then d=parts/plain/pre-skin-0500; fi
base=parts/release/work/20261231-021511/joined-wOHLeZ/input/plain
joint=parts/plain/joint-0500
mkdir -p "$d/plain"
cp parts/plain/stern-0300/zones-*.json "$d/"
cp "$joint/zones-E.json" "$d/"
cp "$base"/*.glb "$d/plain/"
cp "$joint"/plain/plain-S[23]-E-*.glb "$d/plain/"
unset PLAIN_POOP PLAIN_STERN PLAIN_READING PLAIN_LOWER PLAIN_STAIRS
export PLAIN_LIFT_0500=1 PLAIN_LIFT_BASE="$d" 
node src/plain/gen.mjs C
cp "$base"/plain-S[0-6]-C-*.glb "$d/plain/"
node --input-type=module <<'JS'
import {J} from './src/plain/rooms.mjs'
import {writeFileSync} from 'node:fs'
const f=process.env.PLAIN_LIFT_BASE+'/zones-C.json',aft=J(f).find(z=>z.i===7)
writeFileSync(f,JSON.stringify(J('parts/plain/stern-0300/zones-C.json').map(z=>z.i===7?aft:z)))
JS
node src/plain/manifest.mjs
node src/plain/aft-shell.mjs "$d/plain" "$d/aft-shell.csv" 
python3 - "$base" "$d" "$joint" <<'PY'
from pathlib import Path
import json,sys
base,d,joint=map(Path,sys.argv[1:])
diff={f.name for f in base.glob('*.glb') if f.read_bytes()!=(d/'plain'/f.name).read_bytes()}
assert diff=={f'plain-S{i}-{mode}.glb' for i in ['2-E','3-E','7-C'] for mode in ('full','light','collision')}
a,b=[json.loads((p/'plain-manifest.json').read_text()) for p in (base,d/'plain')]
for z,w in zip(a['zones'],b['zones'],strict=True):
 assert z['id']==w['id']
 if z['id'] in ('plain-S2-E','plain-S3-E','plain-S7-C'):
  assert z['spaces']==w['spaces'],z['id']
  z['bounds']=w['bounds']
assert a['places']==b['places']
assert a['lights']==b['lights']
assert a['zones']==b['zones']
(d/'plain/plain-manifest.json').write_text(json.dumps(a,separators=(',',':'),ensure_ascii=False))
import csv
rows=list(csv.DictReader((d/'aft-shell.csv').open()))
assert not any(int(r['outside']) for r in rows if r['mode']!='kit')
assert 'A-76' in str(b) and 'C-388' in str(b)
for file in ('detailed','shared-boundaries'):
 data=json.loads((joint/(file+'.json')).read_text())
 if file=='detailed':data['C']=[r for r in data['C'] if r['by']!='poop-S7-C']
 else:data['boundaries']=[r for r in data['boundaries'] if r['zone']!='poop-S7-C']
 assert 'poop-S7-C' not in str(data)
 (d/(file+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
PY
(cd "$d" && sha256sum detailed.json shared-boundaries.json plain/*.glb plain/plain-manifest.json >SHA256SUMS)
