#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Run through tools/bk --light after join-stage.sh.
set -euo pipefail
cd "$(dirname "$0")/../.."
export JOINED=1
node --experimental-strip-types src/plain/route.mjs A B C D E F G O T
node --experimental-strip-types src/plain/doors.mjs boat A B C D E F G orlop tank
