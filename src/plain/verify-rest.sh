#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Continue on the exact snapshot staged by verify-lower.sh.
set -euo pipefail
cd "$(dirname "$0")/../.."
export JOINED=1
for decks in 'C D' 'E F' 'BOAT A B'; do
  read -ra args <<< "$decks"
  tools/bk --light node --experimental-strip-types src/plain/check.mjs "${args[@]}"
done
tools/bk --light bash -ec 'node --experimental-strip-types src/plain/route.mjs A B C D; node --experimental-strip-types src/plain/doors.mjs boat A B C'
tools/bk --light bash -ec 'node src/plain/coverage.mjs; node src/plain/inventory.mjs'
