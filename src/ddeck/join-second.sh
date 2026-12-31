#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d="$PWD/parts/ddeck/${DDECK_STAGE:-next}"
for f in export/*;do case "$f" in export/ddeck*|export/hull|export/plain)continue;;esac;ln -sfn "$PWD/$f" "$d/$f";done
ln -sfn "$PWD/parts/plain/lift-saloon2/plain" "$d/export/plain"
routes=$(python3 src/ddeck/second-walk.py)
cp src/ddeck/join-test.mjs "$d/src/ddeck/"
cd "$d"
tools/bk --light bash -c 'bash src/ddeck/join.sh && node --experimental-strip-types src/ddeck/join-test.mjs "$@"' test $routes | tee parts/ddeck/second-walk.log
