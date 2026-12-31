#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
out=$1
shift
magick montage "$@" -tile 2x -geometry '510x680+4+4' -background '#353535' "$out"
