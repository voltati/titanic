#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/ddeck/join/check"
mkdir -p "$d"
ln -sfn ../public "$d/public"
ln -sf "$PWD/viewer/ship-route.json" "$d/ship-route.json"
r=$PWD
cd "$d"
"$r/tools/bk" --light node --experimental-strip-types "$r/viewer/seams.mjs" ../public/ship-manifest.json seams.json ddeck-entrance,ddeck-reception,ddeck-saloon >seams.log
tail -10 seams.log
