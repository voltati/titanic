# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
r=$(python3 src/ddeck/galley-walk.py)
(cd parts/ddeck/services; tools/bk --light env SERVICE_TEST=1 node --experimental-strip-types src/ddeck/join-test.mjs $r) >parts/ddeck/galley/walk2.log || grep -v PASS parts/ddeck/galley/walk2.log
grep -c PASS parts/ddeck/galley/walk2.log
