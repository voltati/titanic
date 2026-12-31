#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p parts/stair/{raw,model}
src/stair/run.sh export.js
tools/bk --session stair session.shutdown
python3 src/stair/finish.py
bash src/stair/finalize.sh
