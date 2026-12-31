#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# The walk and the alternating comparison each fit in one bk --alone slot.
set -eu
cd "$(dirname "$0")"
out=${1:?output directory}
part=${2:-all}
case "$part" in walk|pair|all) ;; *) echo "Unknown test $part" >&2; exit 2 ;; esac
mkdir -p "$out"
export AUTO=1
printf '%s started %s\n' "$part" "$(date -Is)" >> "$out/when.txt"
trap 'printf "%s ended %s\n" "$part" "$(date -Is)" >> "$out/when.txt"' EXIT
code=0
export ROUND_START=$(date +%s)
if [ "$part" != pair ]; then
  node bench.mjs ship-manifest ship-route.json "$out/walk.json" || { echo 'FAIL interior walk'; code=1; }
fi
if [ "$part" != walk ]; then
  PL1_WAIT=${PL1_WAIT:-90} node paired.mjs "$out" || { echo 'FAIL exterior flight'; code=1; }
fi
exit "$code"
