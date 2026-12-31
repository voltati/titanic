#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'node src/plain/titanic-b.mjs
node src/plain/repair.mjs B
node src/plain/gen.mjs B
node src/plain/manifest.mjs
node --experimental-strip-types src/plain/route.mjs C B
node --experimental-strip-types src/plain/doors.mjs B'
bash src/plain/joined.sh B A BOAT
