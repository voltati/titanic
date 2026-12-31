#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=renders/stair/r3/$1
mkdir -p "$d"
trap 'if pgrep -f "ba-daemon.*--session stair " >/dev/null; then tools/bk --session stair session.shutdown > "$d/shutdown.log" 2>&1 || true; fi' EXIT
src/stair/run.sh build.js '"liftE":'${LIFT_E:-false} > "$d/build.log" 2>&1
src/stair/export.sh > "$d/export.log" 2>&1
tail -c 200 "$d/export.log"
