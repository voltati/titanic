#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/ddeck/join/check"
r=$PWD
mkdir -p "$d"
ln -sfn ../public "$d/public"
ln -sfn "$PWD/viewer/ship-route.json" "$d/ship-route.json"
ln -sfn "$PWD/viewer/node_modules" "$d/node_modules"
python3 - "$d/detail.mjs" <<'PY'
import sys,pathlib
p=pathlib.Path('viewer/seams.mjs')
s=p.read_text().replace("from './","from '"+str(p.resolve().parent)+"/")
s=s.replace("const note =","const log=[];let goal=null;const note =").replace('  const f = found.get(key)',"""  if(kind!='STEP')log.push([kind,zone,other.name,...coords(p),...goal])
  const f = found.get(key)""").replace('if (tag?.source === z.source) continue','if (tag?.source === z.source) continue;goal=coords(at.copy(p).addScaledVector(d,dist))')
s=s.replace('const list = [...found.values()]',"""writeFileSync(out+'.rays',log.map(r=>r.join(',')).join('\\n'))
const list = [...found.values()]""")
pathlib.Path(sys.argv[1]).write_text(s)
PY
cd "$d"
"$r/tools/bk" --light node --experimental-strip-types detail.mjs ../public/ship-manifest.json "$1.json" "${2:-ddeck-entrance,ddeck-reception,ddeck-saloon}" >"$1.log"
