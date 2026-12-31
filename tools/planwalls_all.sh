#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# all decks, minimum wall length 30 px (about 2.7 ft)
cd "$(dirname "$0")/.."; P=refs/below/plates; W=refs/below/walls
r(){ python3 -I tools/planwalls.py $P/$2.png $3 $4 $5 $6 30 $W/$1.json & }
r B p319 300 400 10750 1600; r C p319 300 1700 10750 2900; wait
r D p319 400 2920 10750 4100; r E p319 500 4200 10550 5420; wait
r F p321 400 440 10450 1640; r G p321 400 1750 10450 2900; wait
r O p321 400 3000 10450 4160; r T p321 400 4340 10350 5500; wait
r BOAT p317 2600 2930 8650 4250; r A p317 2000 4260 8650 5460; wait
