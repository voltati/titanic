#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Gates after joined.sh, side by side. usage: bash parts/release/after-join.sh <joined dir>   Logs go to <joined dir>/../gates
# Floor left on open deck, red floor gate, skin gate, look-up gate, full against collision, and the shared walks: ends.json and stairs.json, every walk must pass.
set -uo pipefail
j=$(realpath -e "$1"); o=$(dirname "$j")/gates; mkdir -p "$o"; cd "$(dirname "$0")/../.."; r=parts/release; t=$SECONDS
run() { local n=$1; shift; "$@" > "$o/$n.log" 2>&1; echo $? > "$o/$n.exit"; }
for i in 0 1; do SHARD=$i/2 run floor-$i tools/bk --light python3 -I $r/deck-floors.py "$j" check & done
run lookup tools/bk --light node $r/lookup.mjs "$j/public" &
for w in ends stairs; do run walk-$w tools/bk --light tools/ship walk tools/ship.d/routes/$w.json "$j/public" & done
run ghost tools/bk --light tools/ship ghost "$j/public" &
[ -n "${NO_BROWSER:-}" ] && { echo "left out, NO_BROWSER is set" > "$o/red.log"; echo 9 > "$o/red.exit"; } || run red bash $r/red-eyes.sh "$j" "$o/red" &
# Plain and room meshes that come through the plating. The hull of the join must be the frozen one, whose sources the check needs. Known places in skin-gate.py.
hull=$(realpath -e "${HULL_FROZEN:-parts/hull/r8e-frozen}")
skin() { mkdir -p "$o/skin"; diff -rq "$j/input/hull" "$hull/export/hull" && tools/bk --light bash parts/hull/work/skin/joined.sh "$hull" "$j/public" "$o/skin" && python3 -I $r/skin-gate.py "$o/skin"; }
run skin skin &
wait; bad=0
say() { if [ "$2" = 0 ]; then echo "PASS $1: $3"; else echo "FAIL $1: $3"; bad=1; fi; }
# Release 8: the captain accepted 31350 red pixels on 31 Dec 2026, stairs and room floors included. From release 9 on RED_MAX=0:
# red-eyes.mjs counts only floors without a room ceiling over them. Stairs and floors behind open doorways are listed apart.
px=$(sed -n 's/.*red pixels \([0-9]*\) in.*/\1/p' "$o/red.log" | tail -1); [ -n "$px" ] && [ "$px" -le "${RED_MAX:-31350}" ] && echo 0 > "$o/red.exit"
for n in floor-0 floor-1 walk-ends walk-stairs skin red; do say $n "$(cat "$o/$n.exit")" "$(tail -1 "$o/$n.log")"; done
say lookup "$(cat "$o/lookup.exit")" "$(tail -1 "$o/lookup.log")"
# Full against collision: ghost-known.txt has the known places on roofs and in the saloon. Anything else fails.
python3 -I $r/ghost-x.py "$o/ghost.log" $r/ghost-known-x.tsv > "$o/ghost.rest"   # takes out the surfaces known by name and X range, each once
sed -E 's/-[0-9]+  X .*//; s/  X .*//; s/^ *[0-9]+ sq ft  //' "$o/ghost.rest" | grep -v walkable | sort | uniq -c | awk '{print $1"\t"$2" "$3}' > "$o/ghost.list"
new=$(grep -vxFf $r/ghost-known.txt "$o/ghost.list"); grep -q 'sq ft walkable' "$o/ghost.log" && [ -z "$new" ]; say ghost $? "$(tail -1 "$o/ghost.log"). New: ${new:-none}"
echo "$((SECONDS - t)) s"; exit $bad
