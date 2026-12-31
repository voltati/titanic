#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/../.."
d=parts/plain/stern-0300
mkdir -p "$d/plain"
export PLAIN_STERN=1
if [[ ! -e "$d/plain/plain-manifest.json" ]]; then
  cp parts/plain/zones-*.json "$d/"
  cp export/plain/*glb "$d/plain/"
fi
for deck in "$@"; do
  node src/plain/gen.mjs "$deck"
  case "$deck" in O) tag=orlop;; T) tag=tank;; *) tag=$deck;; esac
  for f in export/plain/plain-S[0-6]-"$tag"-*.glb; do cp "$f" "$d/plain/"; done
  node --input-type=module - "$deck" <<'JS'
import {J} from './src/plain/rooms.mjs'
import {writeFileSync} from 'node:fs'
const f='zones-'+process.argv[2]+'.json',p='parts/plain/stern-0300/'+f
const fresh=J(p).find(z=>z.i===7)
if(!fresh)throw Error('Missing aft zone')
writeFileSync(p,JSON.stringify(J('parts/plain/'+f).map(z=>z.i===7?fresh:z)))
JS
done
node src/plain/manifest.mjs
node src/plain/aft-shell.mjs "$d/plain" "$d/aft-shell.csv"
bash src/plain/join-stage.sh
