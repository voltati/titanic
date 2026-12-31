#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/lower-test
base=parts/plain/skin-0500
export PLAIN_LOWER=1
mkdir -p "$d"/{plain,source}
cp "$base"/zones-*.json "$d/"
cp "$base"/plain/* "$d/plain/"
for deck in G O; do node src/plain/gen.mjs "$deck"; done
cp "$d"/plain/plain-S*-{G,orlop}-*.glb "$d/source/"
node src/plain/skin-fit.mjs "$d/source" "$d/plain" parts/hull/export full,light,collision >"$d/fit.log"
node src/plain/manifest.mjs
bash src/plain/join-stage.sh
