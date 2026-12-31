#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Computes the light of every zone that changed, in slices of a minute, so other jobs get their turn on the team lock.
#   ./light.sh [manifest name]
cd "$(dirname "$0")"
# Only another completed slice with fewer unfinished zones warrants a retry.
remaining=$(mktemp)
trap 'rm -f "$remaining"' EXIT
last=2147483647
while true; do
  # Several workers build ray trees at the same time. Use the normal lane.
  SKY_JOBS=${SKY_JOBS:-3} BK_TIMEOUT=170 ../tools/bk --run bash -c 'exec node --experimental-strip-types sky.mjs "$@"' sky "public/${1:-ship-manifest}.json" --seconds 45 | tee "$remaining"
  code=${PIPESTATUS[0]}
  [ $code = 75 ] || exit $code
  left=$(awk '/^[0-9]+ zones still to compute/ {print $1}' "$remaining")
  if [[ -z "$left" ]] || { [[ "$left" -ge "$last" ]] && ! grep -q "^Saved cells " "$remaining"; }; then
    echo "FAIL light job made no progress"
    exit 1
  fi
  last=$left
done
