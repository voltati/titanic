#!/bin/bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Run under bk. Keep plain's test and output intact. Walk back along each route before leaving it.
set -euo pipefail
cd "$(dirname "$0")/../.."
export SHIP_OUT="$PWD/parts/adeck/${ADECK_SNAPSHOT:-snapshot}/public" JOINED=1
p=$(mktemp "$PWD/src/adeck/access-XXXX.mjs")
trap 'rm -f "$p"' EXIT
sed -e "s|'\./|'../plain/|g;s|for (const p of way.slice(1))|for (const p of [...way.slice(1),...way.slice(0,-1).reverse()])|;s/writeFileSync,/writeFileSync as saveFile,/" src/plain/check.mjs >"$p"
grep -q 'reverse()' "$p"
grep -q 'writeFileSync as saveFile' "$p"
cat >>"$p" <<'JS'
function writeFileSync(path,...args) {
 const file=path.split('/').pop()
 if (!/^(joined-[a-zA-Z]+|C-classes)\.json$/.test(file)) throw Error('Unexpected plain output '+file)
 const dir=process.env.ADECK_SNAPSHOT==='combined'?'combined/':''
 saveFile(ROOT+'parts/adeck/'+dir+file,...args)
}
JS
node --experimental-strip-types "$p" "${@:-A}"
