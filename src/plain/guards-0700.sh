#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/guards-0700
base=parts/plain/lift-0500
mkdir -p "$d/plain"
export PLAIN_POOP=join PLAIN_LIFT_0500=1 PLAIN_GUARDS_0700=1
cp "$base"/zones-*.json "$d/"
cp "$base"/plain/*.glb "$d/plain/"
node src/plain/gen.mjs C
cp "$base"/plain/plain-S[0-6]-C-*.glb "$d/plain/"
node --input-type=module <<'JS'
import {J} from './src/plain/rooms.mjs'
import {writeFileSync} from 'node:fs'
const f='parts/plain/guards-0700/zones-C.json',aft=J(f).find(z=>z.i===7)
writeFileSync(f,JSON.stringify(J('parts/plain/lift-0500/zones-C.json').map(z=>z.i===7?aft:z)))
JS
node src/plain/poop-boundaries.mjs
node src/plain/manifest.mjs
(cd "$d" && sha256sum detailed.json shared-boundaries.json plain/*.glb plain/plain-manifest.json >SHA256SUMS)
