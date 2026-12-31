#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Keep each check in the light queue. Use the same private join throughout.
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/plain/stern-0300"
export PLAIN_STERN=1 JOINED=1 SHIP_OUT="$d/snapshot/public"
for task in "$@"; do
  case "$task" in
    doors) cmd=(doors.mjs C D E F G orlop tank);;
    stairs) cmd=(route.mjs A B C D E F G O T);;
    *) cmd=(check.mjs "$task");;
  esac
  tools/bk --light node --experimental-strip-types "src/plain/${cmd[0]}" "${cmd[@]:1}" >"$d/test-$task.log" 2>&1
  tail -4 "$d/test-$task.log"
done
