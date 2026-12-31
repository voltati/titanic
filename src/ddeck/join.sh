#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Called through bk. Build a private viewer snapshot. Never write into release.
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/ddeck/join"
mkdir -p "$d"
input=$(mktemp -d "$d/input.XXXXXX")
trap 'find "$input" -type l -delete; rmdir "$input"' EXIT
for f in export/*; do
  [[ "$f" == export/hull ]] || ln -sfn "$PWD/$f" "$input/"
done
ln -sfn "$PWD/parts/hull/export" "$input/hull"
cd viewer
SHIP_EXPORT="$input" SHIP_GOOD="$d/good" SHIP_OUT="$d/public" node join.mjs >"$d/join.log"
tail -1 "$d/join.log"
! grep -q '^FAULT' "$d/join.log" || exit 1
