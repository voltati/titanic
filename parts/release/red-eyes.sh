#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Red floor gate, 0 red pixels wanted. usage: bash parts/release/red-eyes.sh <joined dir> <out dir>
set -euo pipefail
j=$(realpath -e "$1"); mkdir -p "$2"; o=$(realpath "$2"); cd "$(dirname "$0")/../.."
tools/bk --light python3 -I parts/release/red-eyes.py "$j" "$o"
tools/bk --run node parts/release/red-eyes.mjs "$j" "$o"
