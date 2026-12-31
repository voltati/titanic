#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Joins export/ into one ship and runs the checks. Run tools/rebuild.sh first.
#   tools/join.sh        result in work/<date>/joined-*/public, logs beside it and in work/<date>/gates
#   NO_BROWSER=1 tools/join.sh   leaves out the red floor test, which needs a browser
# Release 9 fails the red floor test with 262 pixels. That is a known miss, see parts/release/open-faults.md. Anything else is new.
set -euo pipefail
cd "$(dirname "$0")/.."
for p in hull plain poop stair adeck ddeck; do ls export/$p/*.glb > /dev/null 2>&1 || { echo "export/$p is missing. Run tools/rebuild.sh."; exit 2; }; done
export PLAIN_POOP=join; mkdir -p viewer/public   # the checks resolve their paths from viewer/public
w=$PWD/work/$(date +%Y%m%d-%H%M%S); i=$w/rooms/input; mkdir -p "$i" "$w/export"
cp -r export/hull "$w/export/hull"; cp -r export/{plain,poop,adeck,ddeck,adeck-manifest.json,ddeck-manifest.json} "$i/"; cp export/stair/* "$i/"
cp parts/release/detailed.json parts/plain/shared-boundaries.json "$w/rooms/"
# The plain rooms still hang a lamp inside the finished second class landing on D deck.
python3 -I parts/release/lamp-out.py "$i"
echo "$w/rooms" > "$w/interiors"
bash parts/release/joined.sh "$w" > "$w/join.log" 2>&1 || { tail -5 "$w/join.log" | cut -c1-300; exit 1; }
grep '^files' "$w/join.log"
HULL_FROZEN=$PWD RED_MAX=0 bash parts/release/after-join.sh "$w"/joined-*
