#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
a=src/stair/after
d=parts/stair/after
mkdir -p "$d/grids"
python3 "$a/combined.py" "$1"
cd "$d"
for z in $(python3 -c 'import json,sys; print(" ".join(i["id"] for i in json.load(open(sys.argv[1]))["zones"]))' "$1-scene.json"); do
  step=.35
  case "$z" in plain-*|hull-*) step=.75;; esac
  node --experimental-strip-types ../../../viewer/sky.mjs "$1-scene.json" "$step" "$z" grids/"$z"
done
cd ../../..
python3 "$a/combined.py" "$1" lit
