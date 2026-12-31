#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# build.sh ROOM   build, save and export in one Blender call, free the memory, then evidence and manifest. Tries again when the machine is busy (exit 75)
cd "$(dirname "$0")/../.."; mkdir -p export/adeck parts/adeck/raw; T=$(mktemp parts/adeck/script.XXXXXX)
sed -e "s/^return await Z\.finish\(.*\);\$/const exportResult=await Z.finish\1;return {tris:exportResult.tris,objects:exportResult.objects,EX:await exportZone('$1')};/" -e "0,/^import {/s//import {exportZone,/" src/adeck/$1.js > $T
# Check the generated program before joining the Blender queue. The builder wraps the final return.
sed 's/;return {tris:exportResult.tris/;void {tris:exportResult.tris/' "$T" | node --input-type=module --check || exit 1
for i in 1 2 3; do
 tools/bk --session adeck script - --root "$PWD" --module_paths "$PWD/src" --params "{\"root\":\"$PWD\"}" --max_heap_mb 2048 --timeout_ms 600000 < $T > $T.out; c=$?
 grep -oE '"result".*|"error":\{.*' $T.out | cut -c1-900; [ $c = 75 ] || break; done
tools/bk --session adeck session.shutdown >/dev/null 2>&1
if [ "$c" != 0 ] || [ ! parts/adeck/raw/adeck-$1-collision.glb -nt "$T" ]; then echo "build failed, code $c"; tail -c 900 "$T.out"; exit 1; fi
rm "$T" "$T.out"
tools/bk --light bash src/adeck/publish.sh "$1" "${2:-export}"
