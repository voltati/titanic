#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# half-scale thirds of each deck strip for reading: view/<deck>_<n>.png  (crop origin printed)
cd "$(dirname "$0")/../refs/below/plates"
c(){ d=$1;p=$2;x0=$3;y0=$4;x1=$5;y1=$6;n=$7;w=$(( (x1-x0)/n+100 ))
 for i in $(seq 0 $((n-1)));do x=$((x0+i*(x1-x0)/n));echo $d$i $x $y0;magick p$p.png -crop ${w}x$((y1-y0))+$x+$y0 +repage -resize 50% view/${d}_$i.png;done;}
c D 319 400 2920 10750 4100 3;c C 319 300 1700 10750 2900 3;c B 319 300 400 10750 1600 3
c A 317 2000 4260 8650 5460 2;c BOAT 317 2600 2930 8650 4250 2;c G 321 400 1750 10450 2900 3;c O 321 400 3000 10450 4160 3
