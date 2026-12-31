# SPDX-License-Identifier: GPL-3.0-or-later
# last2.sh <join>: manifest and join of the last set (m10, variant last) with hull r9d-frozen and poop ends-rooms/r9-frozen, then floor step, skin gate, look-up. One job at a time.
set -e
R=$(realpath $(dirname $0)/../../..); W=$R/parts/plain/r8-work; H=$R/parts/hull/r9d-frozen; o=$W/j-r9a6; d=$(realpath -m $1); cd $W/m10; test ! -e $d
export PLAIN_OPENINGS=records/openings.json PLAIN_POOP=join PLAIN_GUARDS_0700=1 PLAIN_LIFT_0500=1 PLAIN_READING=1 PLAIN_LOWER=0 PLAIN_SECOND=1 PLAIN_VARIANT=last PLAIN_LATER=1 PLAIN_HULL_MANIFEST=$H/export/hull/hull-manifest.json
$R/tools/bk --light node src/plain/manifest.mjs; ls parts/plain/last/plain/*.glb | wc -l
mkdir -p $d/skin $d/input; for f in $o/input/*; do n=$(basename $f); case $n in plain) cp -r parts/plain/last/plain $d/input/plain;; hull) ln -s $H/export/hull $d/input/hull;; poop) ln -s $R/parts/ends-rooms/r9-frozen $d/input/poop;; *) cp -a $f $d/input/$n;; esac; done
cp $o/detailed.json $o/shared-boundaries.json $d/; cd $R
(cd viewer && SHIP_EXPORT=$d/input SHIP_GOOD=$d/good SHIP_OUT=$d/public $R/tools/bk --light node join.mjs > $d/join.log 2>&1) || true; tail -n 6 $d/join.log | cut -c1-300
tools/bk --light python3 -I parts/release/deck-floors.py $d > $d/deck-floors.log 2>&1; tail -n1 $d/deck-floors.log
tools/bk --light bash parts/hull/work/skin/joined.sh $H $d/public $d/skin > $d/skin.log 2>&1 || true; python3 -I parts/release/skin-gate.py $d/skin > $d/skin-gate.log 2>&1 || true; cat $d/skin-gate.log | cut -c1-300 | tail -n 30
tools/bk --light node parts/release/lookup.mjs $d/public > $d/lookup.log 2>&1 || true; tail -n4 $d/lookup.log | cut -c1-300
