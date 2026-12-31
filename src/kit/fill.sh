#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# fill.sh [decks]: runs the placement tool, four parts at a time, joins the parts and writes report.md
cd "$(dirname "$0")/../.."; for d in ${@:-C D E F G}; do case $d in C|E) n=4;; D|F) n=2;; *) n=1;; esac; for i in $(seq $n); do echo $d:$i/$n; done; done | xargs -P 4 -I{} node src/kit/place.mjs {} >/dev/null && node src/kit/report.mjs
