#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# stairs of the given lower decks, side by side: src/plain/walk.sh F E
cd "$(dirname "$0")/../.."; for d in "$@"; do BK_TIMEOUT=100 tools/bk --light node --no-warnings --experimental-strip-types src/plain/route.mjs $d; done
