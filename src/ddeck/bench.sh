#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# bench.sh ROUTEFILE...   walks a route in the private viewer in real time and prints the triangles and draw calls on the way
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R/viewer"
for r in "$@"; do SHIP_BUILD=../parts/ddeck/view ../tools/bk --alone node bench.mjs ddeck "../parts/ddeck/$r.json" "../parts/ddeck/bench-out-$r.json" >/dev/null 2>&1
python3 - "$R/parts/ddeck/bench-out-$r.json" <<'P'
import json,sys
r=json.load(open(sys.argv[1]));print({k:r[k] for k in('stuck','missed','frames','fps','p95','worst','maxCalls','maxTriangles')},[b['zone'] for b in r['borders']][:14])
P
done
