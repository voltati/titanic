#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../../.."
d="$PWD/parts/stair/after"
mkdir -p "$d/input" "$d/good" "$d/public"
for f in export/*; do
 case "$f" in export/stair*|export/plain|export/hull) continue;; esac
 ln -sfn "$PWD/$f" "$d/input/"
done
ln -sfn "$PWD/parts/hull/joint-0700/export/hull" "$d/input/hull"
ln -sfn "${STAIR_PLAIN:-$PWD/parts/plain/dog-test/plain}" "$d/input/plain"
for f in parts/stair/lift-0500/*.glb parts/stair/after/export/*.glb;do ln -sfn "$PWD/$f" "$d/input/"; done
python3 - <<'PY'
import json
from pathlib import Path
p=Path('parts/stair')
a,b=(json.load(open(p/f/'stair-manifest.json')) for f in ('lift-0500','after/export'))
for k in ('links','lights','zones'):a.setdefault(k,[]).extend(b[k])
for z in a['zones']:
 if z['id']=='trim-D':z['neighbours'].append('stair-D')
 if z['id']=='stair-D' and any(v['id']=='trim-D' for v in b['zones']):z['neighbours'].append('trim-D')
json.dump(a,open(p/'after/input/stair-manifest.json','w'),indent=1)
PY
cd viewer
SHIP_EXPORT="$d/input" SHIP_GOOD="$d/good" SHIP_OUT="$d/public" node join.mjs > "$d/join.log"
tail -2 "$d/join.log"
! grep '^FAULT' "$d/join.log"
