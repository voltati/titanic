#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called within the joined check's bk slot. Test both doors against the imported stair.
set -euo pipefail
dir=$(realpath -e "$1")
folder=$(realpath --relative-to=parts/stair "$dir")
cd viewer
node --experimental-strip-types ../src/stair/leaves.mjs "$folder" near > "$dir/doors-A.log" 2>&1
awk '/offset -?0\.1 /{ n++; if ($4!="true" || $5!="true") bad++ } END{exit(n!=4 || bad>0)}' "$dir/doors-A.log"
