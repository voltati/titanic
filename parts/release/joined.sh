#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Private viewer import before release handoff. Preserve even failed attempts.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [[ ${1:-} != --inside ]]; then
  exec tools/bk --light bash parts/release/joined.sh --inside "${1:?snapshot directory}"
fi
root=$PWD
snapshot=$(realpath -e "$2")
test -s "$snapshot/export/hull/hull-manifest.json"
dir=$(mktemp -d "$snapshot/joined-XXXXXX")
echo "$dir"
mkdir "$dir/input"
if [[ -f "$snapshot/interiors" ]]; then
  frozen=$(realpath -e "$(cat "$snapshot/interiors")")
  cp -a --reflink=auto "$frozen/input/." "$dir/input/"
  cp "$frozen"/{detailed,shared-boundaries}.json "$dir/"
else
for f in export/*; do
  [[ $f == export/hull ]] || cp -a --reflink=auto "$f" "$dir/input/"
done
cp src/plain/detailed.json parts/plain/shared-boundaries.json "$dir/"
fi
cp -a --reflink=auto "$snapshot/export/hull" "$dir/input/hull"
cp viewer/{world.ts,physics.ts,route.ts,ship-route.json,package.json} "$dir/"
ln -s "$root/viewer/node_modules" "$dir/node_modules"
(cd viewer && SHIP_EXPORT="$dir/input" SHIP_GOOD="$dir/good" SHIP_OUT="$dir/public" node join.mjs) > "$dir/join.log"
tail -1 "$dir/join.log"
if grep '^FAULT' "$dir/join.log"; then exit 1; fi
python3 -I parts/release/bake-only.py "$dir"
python3 -I parts/release/deck-floors.py "$dir" > "$dir/deck-floors.log"
head -1 "$dir/deck-floors.log"
failed=0
bash parts/release/check-a.sh "$dir" || failed=1
# The ends supply the openings and plain supplies the swinging leaves.
SHIP_OUT="${dir#"$root"/}/public" node --experimental-strip-types parts/release/wells.mjs > "$dir/wells.log" || failed=1
tail -1 "$dir/wells.log"
grep -Fxq '{ pass: 16, fail: 0 }' "$dir/wells.log" || failed=1
node parts/release/overlap.mjs "$dir/public" "$dir/detailed.json" "$dir/shared-boundaries.json" > "$dir/overlap.log" || failed=1
tail -1 "$dir/overlap.log"
node parts/release/saloon.mjs "$dir/public" > "$dir/openings.log" || failed=1
cd "$dir"
sha256sum public/ship-manifest.json public/ship/*.glb ship-route.json physics.ts world.ts route.ts detailed.json shared-boundaries.json > checked.sha256
for speed in 1.5 2.94; do
  for direction in forward back; do
    log="walk-$speed-$direction.log"
    node --experimental-strip-types route.ts ship-route.json public/ship-manifest.json "$speed" "$direction" > "$log" || failed=1
    tail -1 "$log"
  done
done
sha256sum --quiet -c checked.sha256
exit "$failed"
