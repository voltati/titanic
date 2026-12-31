#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# figs.sh page...: render book pages at 150 dpi grey for the figure crops
cd "$(dirname "$0")/../refs/below"; mkdir -p figs
for p in "$@"; do pdftoppm -r 150 -gray -jpeg -jpegopt quality=85 -f $p -l $p shipbuilder/the_shipbuilder_special_numbers.pdf figs/p; done
