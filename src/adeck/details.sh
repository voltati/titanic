#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Keep each viewer job short. Re-enter the queue for each group of four.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=reviews/adeck-crops/$1
m=${3:-parts/adeck/snapshot/public/lit.json}
python3 - "$d" "$2" <<'PY'
import json,sys,pathlib
d=pathlib.Path(sys.argv[1])
p=sys.argv[2]
batch=json.loads((d/(p+'-batch.json')).read_text())
for i in range(0,len(batch),4):
    (d/(p+f'-part{i//4}.json')).write_text(json.dumps(batch[i:i+4],indent=1))
PY
for file in "$d/$2"-part*.json; do
    b=$(basename "$file" .json)
    tools/bk --run node viewer/shot.mjs --data "$m" --cameras parts/adeck/cameras.json --batch "$file" >"parts/adeck/$b.log" 2>&1
    tools/bk --light bash src/adeck/overlays.sh "$file"
done
