#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
# Build and compact the release 9 stair. Run from the project root.
set -e
R=parts/stair/r9
tools/bk --light node --max-old-space-size=1300 $R/node/build.mjs $R/src $R/out
rm -rf $R/out/c1
tools/bk --light node --max-old-space-size=1300 $R/node/compact.mjs $R/out/raw $R/out/c1 5.55
