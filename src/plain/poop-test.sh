#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
case "${1:-}" in
  '') export PLAIN_POOP=1; d=parts/plain/poop-test;;
  join) export PLAIN_POOP=join; d=parts/plain/poop-join;;
  *) exit 2;;
esac
mkdir -p "$d/plain"
if [[ "$PLAIN_POOP" == join ]]; then
  cp parts/plain/stern-0300/zones-*.json "$d/"
  cp parts/plain/stern-0300/plain/*.glb "$d/plain/"
  node src/plain/poop-boundaries.mjs
else
  cp parts/plain/zones-*.json "$d/"
  cp export/plain/*.glb "$d/plain/"
fi
node src/plain/gen.mjs C
node src/plain/manifest.mjs
