# SPDX-License-Identifier: GPL-3.0-or-later
# final.sh <join>: the one gate run for the last set, after last2.sh. Two rows of jobs, each row one after another, no browser.
R=$(realpath $(dirname $0)/../../..); W=$R/parts/plain/r8-work; d=$(realpath $1); cd $R
acc(){ (cd $W/m10; export PLAIN_OPENINGS=records/openings.json PLAIN_POOP=join PLAIN_GUARDS_0700=1 PLAIN_LIFT_0500=1 PLAIN_READING=1 PLAIN_SECOND=1 PLAIN_LATER=1 PLAIN_VARIANT=last JOINED=1 SHIP_OUT=$d/public
 $R/tools/bk --light node --experimental-strip-types src/plain/check.mjs $1 > $d/acc-$1.log 2>&1; echo "exit $?" >> $d/acc-$1.log); }
( for D in C E F BOAT O; do acc $D; done; for i in 0 1; do SHARD=$i/2 tools/bk --light python3 -I parts/release/deck-floors.py $d check > $d/floor-$i.log 2>&1; done ) &
( for w in ends stairs; do tools/bk --light tools/ship walk tools/ship.d/routes/$w.json $d/public > $d/walk-$w.log 2>&1; done
  (cd viewer; ../tools/bk --light node --experimental-strip-types stairs.mjs $d/public $d/stairs.json > $d/stair-gate.log 2>&1; echo "stair gate exit $?" >> $d/stair-gate.log)
  tools/bk --light tools/ship ghost $d/public > $d/ghost.log 2>&1
  for D in A B D G T; do acc $D; done ) &
wait; tail -qn1 $d/walk-*.log $d/floor-?.log $d/ghost.log | cut -c1-200; tail -n2 $d/stair-gate.log | cut -c1-200
for D in A B BOAT C D E F G O T; do grep -h '^[A-Z]* spaces' $d/acc-$D.log | cut -c1-110 || true; grep -h "no way in\|headroom" $d/acc-$D.log | cut -c1-600; done
