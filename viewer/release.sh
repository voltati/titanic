#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Joins the newest exports into one ship, computes the light that changed, builds beside the working build, tests, and only then hands it to visitors.
# A bad export stops nothing: join.mjs keeps the last good version of that zone and prints the fault.
#   NO_SPEED=1 in front leaves the speed tests out. Write in the release notes that the speed was not measured.
# If anything fails, dist stays as it was. A visit already open keeps its own build.
#   ./release.sh            import, build, test, release
#   ./release.sh --no-import  the same without a new export
#   ./release.sh --baked DIR   takes the ship and its light from a work folder of ./bake.sh
#   ./release.sh --speed   repeats only the speed tests on next/, whose other checks have passed, then releases it
#   ./release.sh --back     return to the build before this one
# Do not wrap it in tools/bk: each step takes the team lock itself.
set -euo pipefail
cd "$(dirname "$0")"
bk() { BK_TIMEOUT=110 ../tools/bk --run "$@"; }
node_ts=(node --experimental-strip-types)
swap() { ln -sfn "$1" dist.new && mv -T dist.new dist; }
if [ "${1:-}" = --back ]; then
  now=$(readlink dist); last=$(ls -d builds/2*/ | sed 's#/$##' | grep -vx "$now" | awk -v n="$now" '$0 < n' | tail -1)
  [ -n "$last" ] || { echo "There is no earlier build."; exit 1; }
  swap "$last"; echo "Visitors now get $last"; exit
fi
exec 8>.release.lock; flock -n 8 || { echo "Another release is running."; exit 1; }
trap 'echo "NOT RELEASED. Visitors keep the build they had. The failed one is in next/."' EXIT
case "${1:-}" in
  --no-import) ;;
  --speed)
    # Only a build that passed everything else, with the ship and program it was made from.
    [ -f next/index.html ] && [ -f next/checked ] || { echo "next/ has not passed the other checks."; exit 1; } ;;
  --baked)
    baked=$(realpath -e "$2"); [ -s "$baked/bake.log" ] || { echo "$baked is not baked to the end."; exit 1; }
    rsync -a --ignore-existing "$baked/cache/light/" cache/light/; [ ! -e "$baked/cache/shape.ok" ] || cp "$baked/cache/shape.ok" cache/
    rsync -a --delete "$baked/public/ship/" public/ship/; cp "$baked/public/ship-manifest.json" public/ ;;
  *) bk flock -s ../parts/release/work/import.lock node join.mjs ;;
esac
if [ "${1:-}" != --speed ]; then
# Changes to our own copy of the export, each safe to run twice. Then every stair and ladder is walked, before the long light bake.
node fill.mjs public; node planks.mjs public; node screen.mjs public
# The normal lane, which plain node commands only get through bash: the light one can be full of builders.
bk bash -c 'exec node --experimental-strip-types stairs.mjs public next-stairs.json 80'
./light.sh ship-manifest
bk env VERIFY_LIGHT=1 "${node_ts[@]}" sky.mjs public/ship-manifest.json
bk npm run build
fi
export SHIP_BUILD=next
ship=public/ship-manifest.json
walk=ship-route.json
# Two lanes, as many as bk allows: the walker in Node, and the app in a browser.
shapes() {
  bk npm run units &&
  bk "${node_ts[@]}" route.ts &&
  bash shape-check.sh
}
app() {
  for part in keys rides touch; do bk node check.mjs $part || return 1; done
  bk bash -c 'exec node far.mjs' && bk node idle-check.mjs || return 1
  if [[ "${CHECK_STARTS:-0}" == 1 ]]; then
    BK_TIMEOUT=185 ../tools/bk --run node release-3/starts.mjs next release-3/release-starts.json --gate
  fi
}
if [ "${1:-}" != --speed ]; then
shapes & a=$!
app & b=$!
ok=0; wait $a || ok=1; wait $b || ok=1
[ $ok = 0 ] || { echo "FAIL application or shape checks"; exit 1; }
touch next/checked
fi
if [ "${NO_SPEED:-0}" = 1 ]; then echo "SPEED NOT MEASURED, left out with NO_SPEED=1"; else
ok=0
# Frame rates only count while nothing else of the team runs.
# Each test takes its own slot. A failure in either holds the release.
round=speed-$(date +%Y%m%d-%H%M%S)
echo "Testing next in $round"
for test in walk pair; do
  BK_TIMEOUT=235 ../tools/bk --alone bash measure.sh "$round" "$test" || ok=1
done
[ "$ok" = 0 ] || exit 1
fi
if [ "${REVIEW_ONLY:-0}" = 1 ]; then
  echo "Tests passed. Holding next for review."
  trap - EXIT
  exit 0
fi
if [[ -n "${RELEASE_BEFORE:-}" && "$(date +%s)" -ge "$RELEASE_BEFORE" ]]; then
  echo "Release window closed. Holding next for review."
  exit 1
fi
trap - EXIT
mkdir -p builds
new=builds/$(date +%Y%m%d-%H%M%S)
rm -f next/checked; mv next "$new"
if [ -d dist ] && [ ! -L dist ]; then mv dist builds/00000000-before-releases; fi
swap "$new"; ./shots.sh "$new"
# Keep the last four, so an open visit still finds its files.
ls -d builds/[02]*/ | sed 's#/$##' | head -n -4 | while read -r old; do [ "$old" = "$(readlink dist)" ] || rm -r "$old"; done
echo "Released $new. Run ./visit.sh to see it."
