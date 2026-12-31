#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/skin-0500
target=parts/plain/lift-0500
sha256sum --quiet -c "$d/hull.sha256"
(cd "$d" && sha256sum --quiet -c SHA256SUMS)
if [[ ! -d parts/plain/pre-skin-0500 ]]; then cp -a "$target" parts/plain/pre-skin-0500; fi
cp "$d"/plain/* "$target/plain/"
cp "$d"/{zones-*.json,detailed.json,shared-boundaries.json,SHA256SUMS,hull.sha256} "$target/"
(cd "$target" && sha256sum --quiet -c SHA256SUMS)
sha256sum "$target/SHA256SUMS"
