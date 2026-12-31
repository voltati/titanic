#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# compare.sh NAME CROP OUT  Photograph left, render right, both cut at CROP (WxH+X+Y in 1500 px wide coordinates), then a half and half blend below.
set -e; cd "$(dirname "$0")/../../.."; n=$1; c=$2; img=$(python3 -c "import json;print('refs/exterior/cal/'+json.load(open('parts/hull/cameras.json'))['$n']['image'])")
f=${4:-2}; magick "$img" -resize 1500x -colorspace Gray -crop "$c" +repage -resize "$((100*f))%" /tmp/a-$n.png
magick "renders/hull/match/$n.png" -crop "$c" +repage -resize "$((100*f))%" /tmp/b-$n.png
magick /tmp/a-$n.png \( /tmp/b-$n.png -background black -flatten \) -append "$3"
