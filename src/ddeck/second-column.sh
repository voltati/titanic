#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# viewer/shot.mjs appends portrait pairs horizontally. tools/overlay expects vertical pairs.
set -eu
prefix=${1:-reviews/ddeck-crops/second}/column
if [ "$(magick identify -format %w "$prefix-pair.png")" = 2720 ]; then
 magick "$prefix-pair.png" -crop 1360x1530 +repage -append "$prefix-vertical.png"
 mv "$prefix-vertical.png" "$prefix-pair.png"
fi
tools/overlay "$prefix-pair.png" "$prefix"
