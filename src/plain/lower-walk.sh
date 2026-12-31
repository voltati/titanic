#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/plain/lower-test"
export PLAIN_LOWER=1 JOINED=1 SHIP_OUT="$d/snapshot/public"
for task in "$@"; do
  case "$task" in
    build) tools/bk --light bash src/plain/lower-private.sh >"$d/build.log"; continue;;
    leaves) cmd=(skin-doors.mjs);;
    doors) cmd=(doors.mjs G orlop);;
    stairs) cmd=(route.mjs G O T);;
    *) cmd=(check.mjs "$task");;
  esac
  tools/bk --light node --experimental-strip-types "src/plain/${cmd[0]}" "${cmd[@]:1}" >"$d/test-$task.log" 2>&1
  tail -4 "$d/test-$task.log"
done
