#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d="$PWD/parts/stair/$1"
python3 - "$1" <<'PYCODE'
from pathlib import Path
import sys
p=Path('src/plain/route.mjs').read_text().replace('../../viewer/node_modules','../../../viewer/node_modules').replace("from './","from '../../../src/plain/").replace("import('./join-model","import('../../../src/plain/join-model")
p=p.replace('if (!e.up && e.D === D)','if ([62,63].includes(e.id) && !e.up && e.D === D)')
a=p.index('const file = ROOT +');b=p.index('writeFileSync(file,',a)
Path('parts/stair/'+sys.argv[1]+'/flights-test.mjs').write_text(p[:a]+'const file = ROOT + `parts/stair/'+sys.argv[1]+'/joined-stairs-${D}.json`; '+p[b:])
PYCODE
SHIP_OUT="$d/public" JOINED=1 node --experimental-strip-types "$d/flights-test.mjs" E F
python3 - "$1" <<'PY'
import json,sys
a=sum([json.load(open('parts/stair/'+sys.argv[1]+'/joined-stairs-'+k+'.json')) for k in 'EF'],[])
print(a)
assert {s['id'] for s in a}=={62,63} and all(s['up']==s['down']=='ok' for s in a)
PY
