#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/reading-test
mkdir -p "$d/plain"
cp parts/plain/zones-*.json "$d/"
cp export/plain/*.glb "$d/plain/"
export PLAIN_READING=1
node src/plain/gen.mjs A
node src/plain/manifest.mjs
