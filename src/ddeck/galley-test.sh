# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
d="$PWD/parts/ddeck/services"
for f in export/*;do case "$f" in export/ddeck*|export/hull|export/plain)continue;;esac;ln -sfn "$PWD/$f" "$d/$f";done
ln -sfn "$PWD/parts/plain/second-test/plain" "$d/export/plain"
routes=$(python3 src/ddeck/galley-walk.py)
cp src/ddeck/join-test.mjs "$d/src/ddeck/"
cd "$d"
tools/bk --light bash -ec 'bash src/ddeck/join.sh && SERVICE_TEST=1 node --experimental-strip-types src/ddeck/join-test.mjs "$@"' test $routes
