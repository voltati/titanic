#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
d=$PWD/parts/stair/after
bash src/stair/after/join.sh
status=0
JOINED=1 bash src/stair/after/test.sh after forward aft || status=1
bash src/stair/after/lower.sh after
exit "$status"
