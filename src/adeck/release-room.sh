#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Run in the light lane. Confirm that the served files are byte for byte the ones checked privately.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
for f in "$d/preview/adeck/adeck-$1"-*.glb; do
  [[ ! -L "$f" && -s "$f" ]] || exit 1
done
bash src/adeck/publish.sh "$1" >"$d/$1-publish.log"
for f in "$d/preview/adeck/adeck-$1"-*.glb; do
  cmp "$f" "export/adeck/${f##*/}"
done
cmp "$d/preview/adeck-manifest.json" export/adeck-manifest.json
node src/adeck/check_indices.mjs "$1" > "$d/$1-indices.log"
tail -1 "$d/$1-indices.log"
if [[ $1 == lounge ]]; then
 node src/adeck/timber.mjs |tee "$d/timber.log"
fi
node src/adeck/measure.mjs >"$d/measure.log"
tail -1 "$d/measure.log"
