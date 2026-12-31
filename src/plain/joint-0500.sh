#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
export PLAIN_POOP=join PLAIN_LIFT_0500=1 PLAIN_READING=0
export PLAIN_HULL_MANIFEST=parts/hull/trial-0500/export/hull/hull-manifest.json
for variant in joint-0500 reading-0500; do
  d=parts/plain/$variant
  mkdir -p "$d/plain"
  base=parts/plain/poop-join
  deck=E
  if [[ "$variant" == reading-0500 ]]; then
    export PLAIN_READING=1
    base=parts/plain/joint-0500
    deck=A
  fi
  cp "$base"/zones-*.json "$d/"
  cp "$base"/plain/*.glb "$d/plain/"
  node src/plain/gen.mjs "$deck"
  if [[ "$deck" == E ]]; then
    cp "$base"/plain/plain-S[014567]-E-*.glb "$d/plain/"
    node --input-type=module <<'JS'
import {J,ROOT} from './src/plain/rooms.mjs'
import {metadata} from './src/plain/variant.mjs'
import {writeFileSync} from 'node:fs'
const f=metadata+'zones-E.json',fresh=J(f.slice(ROOT.length))
const zones=J('parts/plain/poop-join/zones-E.json').map(z=>[2,3].includes(z.i)?fresh.find(r=>r.i===z.i):z)
writeFileSync(f,JSON.stringify(zones))
JS
  fi
  node src/plain/poop-boundaries.mjs
  node src/plain/manifest.mjs
  (cd "$d" && sha256sum detailed.json shared-boundaries.json plain/*.glb plain/plain-manifest.json >SHA256SUMS)
done
