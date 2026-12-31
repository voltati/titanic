#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Light bake of a joined ship in a folder of its own. The joined folder is only read.   ./bake.sh <joined public folder> <new or earlier work folder>
# Adds our landing fill, planks and screen windows, walks every stair, then bakes in slices of 45 s so other jobs get their turn.
# Run it again after an interruption or a repaired zone: only zones whose shapes, or whose neighbours, changed are baked again.
# Result: <work folder>/public, with the time and the peak memory in <work folder>/bake.log. Do not wrap it in tools/bk.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); from=$(realpath -e "$1"); mkdir -p "$2"; to=$(realpath "$2"); bk=$here/../tools/bk; node=(node --experimental-strip-types)
case "$to/" in "$here/public/"*|"$(realpath "$here/dist")/"*) echo "Not into the live data."; exit 1;; esac
exec 9>"$to/.lock"; flock -n 9 || { echo "This folder is being baked."; exit 1; }
[ -e "$to/cache" ] || { mkdir "$to/cache"; cp -r --reflink=auto "$here/cache/light" "$to/cache/light"; }
for f in "$here"/*; do n=$(basename "$f"); [[ $n =~ ^(public|cache|dist|next|builds|shots|release-.*)$ ]] || ln -sfn "$f" "$to/$n"; done
mkdir -p "$to/public"
for f in "$here"/public/*; do n=$(basename "$f"); [[ $n =~ ^ship ]] || ln -sfn "$f" "$to/public/$n"; done
rsync -a --delete --exclude='*-light.bin' "$from/ship/" "$to/public/ship/"; cp "$from/ship-manifest.json" "$to/public/"; chmod -R u+w "$to/public/ship" "$to/public/ship-manifest.json"
cd "$to"; start=$SECONDS
node "$here/fill.mjs" public; node "$here/planks.mjs" public; node "$here/screen.mjs" public
BK_TIMEOUT=110 "$bk" --light "${node[@]}" stairs.mjs public stairs.json 80
peak() { local top=0 now; while sleep 1; do now=$(ps -eo rss=,args= | awk -v d="sky.mjs public/ship-manifest" 'index($0,d){s+=$1} END{print int(s/1024)}'); [ "$now" -gt "$top" ] && { top=$now; echo "$top" > .peak; }; done; }
echo 0 > .peak; peak & watch=$!; trap 'kill $watch 2>/dev/null' EXIT
last=2147483647
while :; do
  # Several workers build ray trees at once and need over 1.5 GB: the normal lane, as in light.sh.
  code=0; SKY_JOBS=${SKY_JOBS:-3} BK_TIMEOUT=170 "$bk" --run bash -c 'exec node --experimental-strip-types sky.mjs "$@"' sky public/ship-manifest.json --seconds 45 > slice.log 2>&1 || code=$?; tail -2 slice.log
  [ $code = 75 ] || break
  left=$(awk '/^[0-9]+ zones still to compute/ {print $1}' slice.log)
  if [ -z "$left" ] || { [ "$left" -ge "$last" ] && ! grep -q "^Saved cells " slice.log; }; then echo "FAIL the light bake made no progress"; exit 1; fi
  last=$left
done
[ "$code" = 0 ] || { cat slice.log; exit "$code"; }
VERIFY_LIGHT=1 "$bk" --light "${node[@]}" sky.mjs public/ship-manifest.json | tail -1
echo "Baked in $((SECONDS - start)) s, peak memory $(cat .peak) MB, $(date +%F' '%T), from $from" | tee -a bake.log
