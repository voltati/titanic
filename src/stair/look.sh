#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# look.sh VIEWS  triangle table plus a sheet of the named views in renders/stair/sheet.jpg
cd "$(dirname "$0")/../.."
src/stair/run.sh tris.js | python3 -c "import json,sys;print(json.dumps(json.load(sys.stdin)['result']))"
for v in ${1//,/ }; do src/stair/run.sh render.js "\"views\":\"$v\"" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d.get('result'),d.get('error',''))"; done
tools/bk --run magick montage $(for v in ${1//,/ }; do echo renders/stair/$v.png; done) -tile 2x -geometry 1000x+4+4 -quality 88 renders/stair/sheet.jpg
