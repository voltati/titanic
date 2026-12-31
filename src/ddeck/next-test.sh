#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/parts/ddeck/next"
for f in export/*;do case "$f" in export/ddeck*|export/hull)continue;;esac;ln -sfn "$PWD/$f" "$d/$f";done
cd "$d"
bash src/ddeck/walk-joined.sh >parts/ddeck/next-walk.log
bash src/ddeck/seam-detail.sh after
