#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
out="$d/reading-0500"
mkdir -p "$out/adeck"
for f in "$d"/preview/adeck/*.glb; do
 cmp "$f" "$d/combined/public/ship/${f##*/}"
 cp -L --reflink=auto "$f" "$out/adeck/"
done
cp "$d/preview/adeck-manifest.json" "$out/"
cp "$d"/{route-*.json,trial-measurements.csv,combined-A.log,combined-access.log,combined-windows.log,combined-stern.log,combined-lifts.log,trial-reading-indices.log} "$out/"
(cd "$out"; sha256sum adeck/*.glb *.json *.log *.csv >SHA256SUMS; sha256sum --quiet -c SHA256SUMS)
