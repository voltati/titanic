#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/skin-0500
node src/plain/aft-shell.mjs "$d/plain" "$d/aft-shell.csv"
cp parts/plain/stern-0300/measurements.csv "$d/measurements.csv"
PLAIN_SKIN=1 PLAIN_LIFT_0500=1 node src/plain/measure.mjs C D E F G O T
cp "$d"/{aft-shell.csv,measurements.csv} parts/plain/lift-0500/
