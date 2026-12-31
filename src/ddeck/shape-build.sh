# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
export DDECK_STAGE=r7
d=parts/ddeck/second
tools/bk --light bash -ec '
 python3 src/ddeck/second-tex.py
 node src/ddeck/dry.mjs second.js > parts/ddeck/second/shape-dry.log
 python3 - <<"PY"
import json
s=open("parts/ddeck/second/shape-dry.log").read()
assert "non finite or missing: []" in s
p=json.loads(s.split("non finite")[0])
n=p["tris"]["full"]+sum(v[0]for v in p["subs"].values())
print(n)
assert n<=227500
PY
 bash src/ddeck/stage.sh
'
(cd parts/ddeck/r7 && bash src/ddeck/all.sh second >parts/ddeck/second-stage.log)
CROP_SUFFIX=-shape bash src/ddeck/second-shot.sh wide >"$d/shape.log"
