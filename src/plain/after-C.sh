# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
bash src/plain/second-test.sh
node --experimental-strip-types src/plain/prom-walk.mjs >parts/plain/check/prom-walk.log || cat parts/plain/check/prom-walk.log
node --experimental-strip-types src/plain/compare-grid.mjs G O >parts/plain/check/grid-lower.log
node --experimental-strip-types src/plain/grid-hits.mjs G >parts/plain/check/g-obstructions.log
