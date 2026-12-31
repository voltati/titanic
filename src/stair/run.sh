#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# run.sh SCRIPT  runs one Psychoscript of this folder in the `stair` session. A session that closed when idle is opened again from parts/stair.blend
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"
[ "$1" = build.js ] || pgrep -f "ba-daemon.*--session stair " >/dev/null || tools/bk --session stair session.open "$R/parts/stair.blend" >/dev/null
tools/bk --session stair script - --root "$R" --module_paths "$R/src" --params "{\"root\":\"$R\"${2:+,$2}}" --max_heap_mb 2048 --timeout_ms 600000 < "src/stair/$1"
