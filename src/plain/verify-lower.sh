#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'bash src/plain/join-stage.sh; export JOINED=1; node --experimental-strip-types src/plain/route.mjs F E G O T'
tools/bk --light bash -ec 'export JOINED=1; node --experimental-strip-types src/plain/check.mjs T G O; node --experimental-strip-types src/plain/doors.mjs D E F G orlop tank; node src/plain/coverage.mjs; node src/plain/inventory.mjs'
