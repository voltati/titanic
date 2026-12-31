#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/lower-test
mkdir -p "$d/plain"
cp parts/plain/zones-*.json "$d/"
cp export/plain/*.glb "$d/plain/"
export PLAIN_LOWER=1
for deck in D E F G O T; do node src/plain/gen.mjs "$deck"; done
node src/plain/manifest.mjs
bash src/plain/join-stage.sh
