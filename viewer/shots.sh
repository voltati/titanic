#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Puts the program of a build, without the ship, in shots/ for shot.mjs --data <path>.   ./shots.sh [build, next by default]
set -euo pipefail
cd "$(dirname "$0")"
new=builds/shots-$(date +%H%M%S); from=$(realpath "${1:-next}")
mkdir -p "$new"; cp -r "$from"/{index.html,assets,style.css,fonts,sheet} "$new"/ 2>/dev/null || cp -r "$from"/{index.html,assets,fonts,sheet} "$new"/
old=$(readlink shots || true); ln -sfn "$new" shots.new; mv -T shots.new shots
for d in builds/shots-*; do [ "$d" = "$new" ] || [ "$d" = "$old" ] || rm -r "$d"; done
