# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
d=parts/ddeck/second
mkdir -p "$d/before-glazing"
tools/bk --light bash -ec '
 bash src/ddeck/second-column.sh
 cd parts/ddeck/second
 cp plan.json offsets.csv test.log audit.log instances-*.csv ../../../parts/ddeck/next/export/ddeck/ddeck-second-*.glb before-glazing/
 cd ../../..
 node src/ddeck/second-plan.mjs
 bash src/ddeck/stage.sh
'
(cd parts/ddeck/next && bash src/ddeck/all.sh second >parts/ddeck/second-stage.log)
python3 src/ddeck/second-audit.py >"$d/audit.log"
python3 src/ddeck/second-measure.py
bash src/ddeck/join-second.sh >"$d/test.log"
grep -c PASS "$d/test.log"
CROP_SUFFIX=-glazing bash src/ddeck/second-shot.sh wide doors ceiling >"$d/glazing.log"
DDECK_STAGE=services bash src/ddeck/rebuild-next.sh galley
bash src/ddeck/galley-test.sh >parts/ddeck/galley/walk.log
