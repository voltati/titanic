#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
node src/plain/gen.mjs T
node src/plain/manifest.mjs
node --experimental-strip-types src/plain/check.mjs T
node src/plain/measure.mjs T
bash src/plain/join-stage.sh
JOINED=1 node --experimental-strip-types src/plain/check.mjs T
