#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# look.sh ROOM VIEWS [CROPS]   preview views from the saved file, one view per call, memory freed after each
cd "$(dirname "$0")/../.."
one(){ src/adeck/run.sh render.js "\"room\":\"$1\",\"cams\":\"$1\",\"blend\":\"parts/adeck/$1.blend\",\"views\":\"$2\",\"crops\":\"$3\",\"exposure\":${EXP:-0.5}" | grep -oE '"error":.*|"mean.*' | cut -c1-300; tools/bk --session adeck session.shutdown >/dev/null; }
for v in ${2//,/ }; do one "$1" "$v" ""; done
[ -n "${3:-}" ] && one "$1" "" "$3"; true
