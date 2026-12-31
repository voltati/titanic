#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Test only the missing 0.02 ft strip in the plain floor cut. Never publish this copy.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck/roof-trial
mkdir -p "$d"/{generated,plain}
src=parts/plain/reading-0500/plain
p=$(mktemp "$PWD/src/adeck/roof-XXXX.mjs")
trap 'rm -f "$p"' EXIT
sed -e "1cconst metadata='$d/',output=metadata+'generated/'" -e "s|'\./|'../plain/|g;s|endsWith('plain/gen.mjs')|endsWith('.mjs')|g;s/h\[0\]<411)/h[0]<411.02)/" src/plain/gen.mjs >"$p"
grep -q 'h\[0\]<411.02)' "$p"
PLAIN_LIFT_0500=1 PLAIN_READING=1 PLAIN_POOP=join node "$p" BOAT
for f in "$src"/*.glb "$src/plain-manifest.json"; do
  b=${f##*/}
  [[ "$b" == plain-S3-boat-* ]] && f="$d/generated/$b"
  ln -sfn "$PWD/$f" "$d/plain/$b"
done
sha256sum "$src"/plain-S3-boat-*.glb "$d/plain"/plain-S3-boat-*.glb
