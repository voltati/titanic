#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Keep the cache, light grids and manifest private. Re-enter the queue after each slice.
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$PWD
cd parts/adeck/snapshot
cp public/room.json public/probes.json
for n in {1..48}; do
  code=0
  SKY_JOBS=2 BK_TIMEOUT=170 "$root/tools/bk" --run bash -c 'exec node --experimental-strip-types "$1/viewer/sky.mjs" public/probes.json --seconds 45' sky "$root" || code=$?
  if [[ $code == 0 ]]; then break; fi
  if [[ $code != 75 ]]; then exit "$code"; fi
done
[[ $code == 0 ]] || exit "$code"
python3 - <<'PY'
import json
from pathlib import Path
p=Path('public')
m=json.loads((p/'probes.json').read_text())
for z in m['zones']:
    a=z['probe']
    f=p/a['file']
    assert f.stat().st_size==18*a['dims'][0]*a['dims'][1]*a['dims'][2]
    a['file']='@/parts/adeck/snapshot/'+str(f)
(p/'lit.json').write_text(json.dumps(m))
print('Checked',len(m['zones']),'light grids for the private viewer')
PY
