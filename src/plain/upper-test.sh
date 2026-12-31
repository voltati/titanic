#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'node src/plain/gen.mjs A BOAT
node src/plain/manifest.mjs
node --experimental-strip-types src/plain/route.mjs B A
node --experimental-strip-types src/plain/doors.mjs A boat
node src/plain/measure.mjs A BOAT'
bash src/plain/joined.sh A BOAT
