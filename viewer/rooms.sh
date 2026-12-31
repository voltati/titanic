#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Run after the release decision so the separate interior review cannot delay it.
set -eu
cd "$(dirname "$0")"
export SHIP_BUILD=${1:-dist}
walk=ship-route.json
bk() { BK_TIMEOUT=135 ../tools/bk --run "$@"; }
# Findings inside the ship are listed for the builders of the rooms and stop no release while the outside comes first (captain, 30 December).
# They are written to findings.txt. The release gate is in release.sh.
rooms() {
  for part in 1/2 2/2; do for kind in rooms plain; do bk node check.mjs doors - ship-manifest $kind $part || true; done; done
  for part in 1/8 2/8 3/8 4/8 5/8 6/8 7/8 8/8; do bk bash -c 'exec node hidden.mjs "$@"' hidden ship-manifest $walk $part || true; done
}
rooms >findings.txt 2>&1
grep -E '^(FAIL|FAULT)' findings.txt || true
