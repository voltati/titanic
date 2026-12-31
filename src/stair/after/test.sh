#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
d=parts/stair/after
status=0
for k in "$@"; do
 node --experimental-strip-types src/stair/after/check.mjs "$k" > "$d/${JOINED:+joined-}$k-walk.log" 2>&1 || status=1
 tail -10 "$d/${JOINED:+joined-}$k-walk.log"
done
exit "$status"
