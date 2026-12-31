#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# quick.sh tex|- VIEWS CROPS PHOTO   optional carving maps, build, triangle table and views, for one round of changes
cd "$(dirname "$0")/../.."; [ "$1" = tex ] && tools/bk --run bash src/stair/tex.sh | grep -i error
src/stair/run.sh build.js 2>&1 | python3 -c "import json,sys
t=sys.stdin.read()
try: d=json.loads(t);print('built',d['summary']['errors'] if 'result' in d else t[:1500])
except Exception: print(t[-1500:])"
[ -n "$3" ] && src/stair/crops.sh "$4" "$3"
[ -n "$2" ] && src/stair/look.sh "$2"
