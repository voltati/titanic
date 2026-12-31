#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# repair and generate decks: src/plain/deck.sh E F
cd "$(dirname "$0")/../.."; for d in "$@"; do BK_TIMEOUT=110 tools/bk --run node src/plain/repair.mjs $d; done; node src/plain/gen.mjs "$@" | cut -c1-420
