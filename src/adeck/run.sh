#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# run.sh SCRIPT [extra json params]   runs one Psychoscript of this folder in the `adeck` session
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"
tools/bk --session adeck script - --root "$R" --module_paths "$R/src" --params "{\"root\":\"$R\"${2:+,$2}}" --max_heap_mb 2048 --timeout_ms 600000 < "src/adeck/$1"
