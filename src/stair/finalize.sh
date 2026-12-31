#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
tools/bk --light bash -ec 'node src/stair/compact.mjs parts/stair/raw parts/stair/model "$0" >parts/stair/compact.log; cat parts/stair/compact.log; node src/stair/audit.mjs parts/stair/model >parts/stair/audit.log; cat parts/stair/audit.log' "${1:-5.55}"
dest=${STAIR_DEST:-export}
mkdir -p "$dest"
for f in parts/stair/model/*.glb parts/stair/model/stair-manifest.json; do
  cp "$f" "$dest/$(basename "$f").new"
  mv "$dest/$(basename "$f").new" "$dest/$(basename "$f")"
done
