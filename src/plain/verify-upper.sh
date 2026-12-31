#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'bash src/plain/join-stage.sh
export JOINED=1
node --experimental-strip-types src/plain/check.mjs BOAT
bash src/plain/join-routes.sh'
tools/bk --light bash -ec 'JOINED=1 node --experimental-strip-types src/plain/check.mjs A B
node src/plain/coverage.mjs'
