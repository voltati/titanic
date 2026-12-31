#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eo pipefail
export PLAIN_READING=1 ADECK_PREVIEW=1
node src/adeck/daylight.mjs |tee parts/adeck/reading-windows.log || true
node src/adeck/bow.mjs >parts/adeck/bow.tsv
bash src/adeck/access.sh >parts/adeck/access-reading.log
