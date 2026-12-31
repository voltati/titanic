#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck
bash src/adeck/light.sh >"$d/reading-sky.log" 2>&1
python3 src/adeck/verify-light.py >"$d/reading-lit-check.log"
bash src/adeck/plates.sh reading batch
tools/bk --light python3 src/adeck/grid.py F81
bash src/adeck/plates.sh corridor batch
