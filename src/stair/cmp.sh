#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# cmp.sh OUT.jpg   photo above, render below, same wall grid (parts/stair-cal, needs renders/stair/grid-photo-wall.png)
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"
tools/bk --run python3 tools/grid.py draw parts/stair-cal/rau-render-wall.json renders/stair/grid-render-wall.png >/dev/null
tools/bk --run magick \( renders/stair/grid-photo-wall.png -gamma 1.6 \) renders/stair/grid-render-wall.png -crop 1350x620+0+0 +repage -append -quality 88 "$1"
