# SPDX-License-Identifier: GPL-3.0-or-later
# repair, generate, measure, check for the decks given; the order keeps one heavy job at a time. Result lines only
cd "$(dirname "$0")/../.."; for d in "$@"; do BK_TIMEOUT=110 tools/bk --light bash -c "node src/plain/repair.mjs $d | cut -c1-600; node src/plain/gen.mjs $d | cut -c1-110; node src/plain/measure.mjs $d; node --no-warnings --experimental-strip-types src/plain/check.mjs $d | cut -c1-700"; echo "exit $?"; done
