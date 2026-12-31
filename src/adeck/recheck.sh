#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
bash src/adeck/join.sh
node --experimental-strip-types src/adeck/junctions.mjs |tee parts/adeck/junctions.log
bash src/adeck/access.sh |tee parts/adeck/access.log
