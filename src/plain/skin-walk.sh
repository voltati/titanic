#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/plain/skin-0500"
export PLAIN_SKIN=1 PLAIN_LIFT_0500=1 JOINED=1 SHIP_OUT="$d/snapshot/public"
for task in "$@"; do
  case "$task" in
    join) tools/bk --light bash src/plain/join-stage.sh; continue;;
    edge) cmd=(skin-edge.mjs);;
    probes) cmd=(skin-probes.mjs T F D);;
    leaves) cmd=(skin-doors.mjs);;
    doors) cmd=(doors.mjs C D E F G orlop tank);;
    stairs) cmd=(route.mjs A B C D E F G O T);;
    *) cmd=(check.mjs "$task");;
  esac
  tools/bk --light node --experimental-strip-types "src/plain/${cmd[0]}" "${cmd[@]:1}" >"$d/test-$task.log" 2>&1
  tail -4 "$d/test-$task.log"
done
