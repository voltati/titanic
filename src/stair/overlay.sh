#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=renders/stair/r3/photos
python3 src/stair/photos.py
for k in "${@:-photo}"; do
 tools/bk --run node viewer/shot.mjs --data parts/stair/photo-manifest.json --cameras parts/stair/viewer-cameras.json --batch parts/stair/"$k"-jobs.json > "$d/$k.log" 2>&1
 if [[ "$k" != checks ]]; then
  tools/bk --light python3 src/stair/draw-overlays.py "$k"
 fi
done
