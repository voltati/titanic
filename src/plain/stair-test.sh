#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
case "${1:-}" in
  aft) decks=(A B C);;
  dog) decks=(BOAT A B C D E F G);;
  *) exit 2;;
esac
export PLAIN_STAIRS=$1
d=parts/plain/$1-test
mkdir -p "$d/plain"
cp parts/plain/zones-*.json "$d/"
cp export/plain/*.glb "$d/plain/"
for deck in "${decks[@]}"; do node src/plain/gen.mjs "$deck"; done
node src/plain/manifest.mjs
