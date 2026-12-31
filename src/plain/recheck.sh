#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
for deck in "$@"; do
  tools/bk --light env JOINED=1 node --experimental-strip-types src/plain/check.mjs "$deck" >"parts/plain/check/recheck-$deck.log"
done
