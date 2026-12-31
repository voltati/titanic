#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'node src/plain/gen.mjs E; node src/plain/manifest.mjs; bash src/plain/join-stage.sh; export JOINED=1; node --experimental-strip-types src/plain/route.mjs E; node --experimental-strip-types src/plain/check.mjs G O T'
tools/bk --light bash -ec 'node --experimental-strip-types src/plain/check.mjs D G O T; node --experimental-strip-types src/plain/route.mjs E G; node src/plain/measure.mjs D E G T; node src/plain/coverage.mjs'
