# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
d="$PWD/parts/ddeck/next"
r=$(python3 src/ddeck/second-walk.py)
tools/bk --light bash -ec '
 magick refs/below/plans/PLAN-D.png -crop 1650x990+2440+25 +repage parts/ddeck/galley/plan.png
 cd parts/ddeck/next
 node --experimental-strip-types src/ddeck/join-test.mjs "$@" >parts/ddeck/second-walk.log
' test $r
{ head -1 parts/ddeck/second/extra2.log; cat "$d/parts/ddeck/second-walk.log"; } >parts/ddeck/second/test.log
grep -c PASS parts/ddeck/second/test.log
bash src/ddeck/second-shot.sh wide ceiling column hatch doors windows aisle chairs setting >parts/ddeck/second/crops.log
