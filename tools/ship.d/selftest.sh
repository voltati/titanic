#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Tests the shared tools against results that are known, good and bad. Run after a change: tools/bk --light bash tools/ship.d/selftest.sh
cd "$(dirname "$0")/../.."; t=$(mktemp -d); trap 'chmod -R u+w "$t"; rm -rf "$t"' EXIT; bad=0
ok() { if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1: $2, wanted $3"; bad=1; fi; }
E=parts/exterior-ends J=parts/release/work/20261231-063419-r7d/joined-final2/public R=tools/ship.d/routes
mkdir "$t/f"; echo a > "$t/f/a"; tools/ship freeze "$t/f" > /dev/null; ok "freeze" $? 0
chmod u+w "$t/f/a"; echo b > "$t/f/a"; tools/ship freeze --check "$t/f" > /dev/null; ok "freeze finds a changed file" $? 1
ok "diff" "$(tools/ship diff $E/r8b-frozen/changed/hull-S7-C-full.glb $E/r8c-frozen/candidate/hull-S7-C-full.glb | grep -c 'end-steps-D  +3944 -3176')" 1
ok "at" "$(tools/ship at 777 20 column $J/ship/plain-S7-C-full.glb | grep -c 'faces up.*plain-S7-C-floor')" 1
tools/ship plan A 190 225 -48 -25 "$t/p.png" > /dev/null; ok "plan" "$(magick identify -format %wx%h "$t/p.png")" 1750x1150
ok "camera finds the place again" "$(tools/ship camera tools/ship.d/selftest-camera.json | grep -c 'camera X 681.2 Y 21.7 Z 97.5')" 1
ok "camera shows the point moved by 30 px" "$(tools/ship camera tools/ship.d/selftest-camera.json | grep -c 'false  *29.5')" 1
ok "camera uses the waterline" "$(tools/ship camera tools/ship.d/selftest-water.json | grep -c 'camera X 560.0 Y 620.0 Z 60.0')" 1
tools/ship walk $R/ends.json $E/r8c/joined > "$t/w"; ok "walk, good files" "$(tail -1 "$t/w")" "40 of 40 walks pass"
ok "clear finds the two moved poop ladders on the planking" "$(tools/ship clear $E/r8b-frozen/changed/hull-S7-C-full.glb $E/r8c-frozen/candidate/hull-S7-C-full.glb $E/r8c/joined | grep -c 'ladder treads.*S7-C-planking-D.* x14')" 2
tools/ship walk $R/stairs.json $J > "$t/w"; ok "walk, release 7 has blocked stairs" "$(tail -1 "$t/w")" "34 of 52 walks pass"
tools/ship walk tools/ship.d/selftest-leaf.json $J > "$t/w"; ok "walk, an open door leaf stops the body" "$(grep -c 'touching plain-S4-A open door' "$t/w")" 1
G="parts/hull/r8d-frozen/export/hull parts/release/work/final-interiors-61/input/plain"
ok "ghost finds the ceiling across the B deck stair" "$(tools/ship ghost $G --from 640 --to 664 | grep -c 'hull-S6-B-deckheads-C  X 646.0..653.0')" 1
tools/ship ghost $G --from 640 --to 664 --low 1 > /dev/null; ok "ghost, nothing lower than 1 ft there" $? 0
exit $bad
