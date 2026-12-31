#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/skin-0500
base=parts/plain/lift-0500
if [[ -d parts/plain/pre-skin-0500 ]]; then base=parts/plain/pre-skin-0500; fi
mkdir -p "$d"/{plain,source,audit}
cp "$base"/{zones-*.json,detailed.json,shared-boundaries.json} "$d/"
cp "$base"/plain/* "$d/source/"
for deck in F T; do cp "$base/zones-$deck.json" "$d/base-zones-$deck.json"; done
export PLAIN_SKIN=1
for deck in F T;do node src/plain/gen.mjs "$deck";done
cp "$d"/plain/{plain-S0-F,plain-S3-tank}-*.glb "$d/source/"
node --input-type=module <<'JS'
import {J} from './src/plain/rooms.mjs'
import {writeFileSync} from 'node:fs'
for(const [d,ids] of [['F',[0]],['T',[3]]]){
 const f='zones-'+d+'.json',dst='parts/plain/skin-0500/'+f,fresh=J(dst)
 const zones=J('parts/plain/skin-0500/base-'+f).map(z=>ids.includes(z.i)?fresh.find(q=>q.i===z.i):z)
 writeFileSync(dst,JSON.stringify(zones))
}
JS
