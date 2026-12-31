#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=reviews/adeck-crops/$1
m=${3:-parts/adeck/snapshot/public/lit.json}
tools/bk --run node viewer/shot.mjs --data "$m" --cameras parts/adeck/cameras.json --batch "$d/$2.json" >"parts/adeck/$1-$2-shot.log" 2>&1
tools/bk --light bash src/adeck/overlays.sh "$d/$2.json"
