#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/skin-0500
h=${SKIN_HULL:-parts/hull/export}
cp "$d"/source/* "$d/plain/"
sha256sum "$h"/*.glb >"$d/hull.sha256"
node src/plain/skin-fit.mjs "$d/source" "$d/plain" "$h" "${1:-full,light,collision}" >"$d/fit.log"
node parts/hull/work/skin/skin.mjs "$d/plain" "$d/audit" "$h" >"$d/audit.log"
sha256sum --quiet -c "$d/hull.sha256"
