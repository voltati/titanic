#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Release 9 in one go: check the freezes, join, run the gates. usage: bash parts/release/r9-build.sh [--trial]
# Trial: parts that are not ready stay as in release 8. NO_BROWSER=1 leaves the red floor gate out and says so.
set -euo pipefail
cd "$(dirname "$0")/../.."; t=$SECONDS
new=parts/release/work/$(date +%Y%m%d-%H%M%S)-r9${1:+-trial}
tools/bk --light python3 -I parts/release/r9-join.py "$new" "$@"
PLAIN_POOP=join bash parts/release/joined.sh "$PWD/$new" > "$new/join-run.log" 2>&1 && e=0 || e=$?
tail -8 "$new/join-run.log"; echo "join exit $e, $((SECONDS - t)) s"; [ $e = 0 ] || exit $e
HULL_FROZEN=$(cat "$new/hull-source") RED_MAX=0 bash parts/release/after-join.sh "$new"/joined-*
