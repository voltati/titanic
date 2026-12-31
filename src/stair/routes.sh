#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/stair/${1:-join}
python3 - "$d" <<'PY'
import json,sys
m={"zones":sum([json.load(open("export/"+k+"-manifest.json"))["zones"] for k in ("stair","ddeck","adeck")],[])}
for z in m["zones"]:
 for k in ["collision","full","light"]:z[k]="../../export/"+z[k]
if sys.argv[1].endswith("joinE"):
 for z in m["zones"]:
  if z["id"].startswith("stair-") or z["id"]=="ext-boat":
   for k in ["collision","full","light"]:z[k]=z[k].replace("../../export/","../../parts/stair/lift-0500/")
json.dump(m,open(sys.argv[1]+"/local.json","w"))
PY
for way in down back; do
  tools/bk --light bash -c 'cd viewer; node --import ../src/stair/node-shim.mjs --experimental-strip-types route.ts ../parts/stair-route.json ../"$1"/local.json 1.5 "$0"' "$way" "$d" > "$d/$way.log"
  test "$(grep -c '"issue":""' "$d/$way.log")" = 53
done
