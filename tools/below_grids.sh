#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# below_grids.sh: draw the labelled grids for deck plans, sections and room photographs
cd "$(dirname "$0")/.."
for d in BOAT A B C D E F G O T; do echo refs/below/plans/PLAN-$d.json refs/below/grids/PLAN-$d-grid.png 4400; done > /tmp/bg.$$
for f in refs/below/sections/*.json; do echo $f refs/below/grids/$(basename $f .json)-grid.png 2400; done >> /tmp/bg.$$
xargs -P3 -L1 sh -c 'python3 tools/grid.py draw $0 $1 --max $2 >/dev/null || echo FAIL $0' < /tmp/bg.$$; rm /tmp/bg.$$
