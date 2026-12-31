#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# chain.sh VIEWS  textures, build, triangle table, then the named views one at a time. Stops at the first failure of the build
cd "$(dirname "$0")/../.."
tools/bk --run bash src/stair/tex.sh >/dev/null || exit 1
src/stair/run.sh build.js > renders/stair/build.log 2>&1 || { tail -c 1500 renders/stair/build.log; exit 1; }
tail -c 700 renders/stair/build.log; exec src/stair/look.sh "$1"
