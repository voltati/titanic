#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/plain/check/saloon"
mkdir -p "$d/public/ship"
node src/plain/gen.mjs D
node src/plain/manifest.mjs
python3 - <<'PY'
import json,pathlib
P=pathlib.Path
base=P('viewer/public').resolve()
dst=P('parts/plain/check/saloon/public')
old=json.loads((base/'ship-manifest.json').read_text())
new={z['id']:z for z in json.load(open('export/plain/plain-manifest.json'))['zones']}
for z in old['zones']:
    for k in ('full','light','collision'):
        f=base/z[k]
        if z['id']=='plain-S4-D':f=P('export/plain').resolve()/new[z['id']][k]
        l=dst/z[k]
        l.parent.mkdir(exist_ok=True,parents=True)
        if l.is_symlink():l.unlink()
        l.symlink_to(f)
    if z['id']=='plain-S4-D':z['bounds']=new[z['id']]['bounds']
(dst/'ship-manifest.json').write_text(json.dumps(old))
PY
root="$PWD"
cd "$d"
node --experimental-strip-types "$root/viewer/route.ts" "$root/viewer/ship-route.json" public/ship-manifest.json
