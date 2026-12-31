#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# plates_extract.sh pdf outdir page... : keep the 600 dpi bilevel line mask of each page as a 1-bit PNG (black on white)
set -euo pipefail; pdf=$1; out=$2; shift 2
t=$(mktemp -d "$out/.tmpXXXX"); trap 'rm -rf "$t"' EXIT
for p in "$@"; do
  pdfimages -f "$p" -l "$p" "$pdf" "$t/x"            # raw ppm/pbm: no slow PNG compression
  for f in "$t"/x-*.pbm; do
    magick "$f" -depth 1 -define png:compression-level=3 "$out/p$p.png"
    m=$(magick "$out/p$p.png" -format '%[fx:mean]' info:)
    awk "BEGIN{exit !($m<0.5)}" && magick "$out/p$p.png" -negate -depth 1 "$out/p$p.png"
  done; rm -f "$t"/x-*; done
