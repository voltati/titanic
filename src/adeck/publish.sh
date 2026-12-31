#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/adeck/raw
export ADECK_OUTPUT=${2:-export}
dst=$ADECK_OUTPUT/adeck
if [[ $ADECK_OUTPUT != export ]]; then
  mkdir -p "$dst"
  for f in export/adeck/*.glb; do
    [[ ${f##*/} == adeck-"$1"-* ]] || ln -sfn "$PWD/$f" "$dst/${f##*/}"
  done
fi
node src/adeck/mesh.mjs "$1" "$d" "$dst" |tee "parts/adeck/$1-mesh.log"
for f in "$d/adeck-$1"-*collision.glb; do cp "$f" "$dst/${f##*/}.tmp"; mv "$dst/${f##*/}.tmp" "$dst/${f##*/}"; done
python3 src/adeck/finish.py "adeck-$1"
python3 src/adeck/inventory.py "$1"
