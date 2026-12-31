// SPDX-License-Identifier: GPL-3.0-or-later
// Copies the staircase export into the viewer and computes its light: ../tools/bk --run node import-stair.mjs [manifest]
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { compose } from './compose.mjs'
import { resolve, dirname, relative } from 'node:path'
const source = resolve(process.argv[2] ?? '../export/stair-manifest.json')
const data = JSON.parse(readFileSync(source, 'utf8'))
if (!data.zones?.length || !data.places?.length)
  throw Error('Provide zones and at least one named foot position in places')
data.zones = compose(data.zones)
for (const zone of data.zones) {
  for (const key of ['full', 'light', 'collision', 'lightmap']) {
    if (key === 'lightmap' && !zone[key]) continue
    const file = resolve(dirname(source), zone[key])
    const path = relative(dirname(source), file)
    if (!path || path.startsWith('..'))
      throw Error('Expected asset inside the export folder')
    zone[key] = 'stair/' + path
    const dest = 'public/' + zone[key]
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(file, dest)
  }
}
writeFileSync('public/stair-manifest.json', JSON.stringify(data, null, 2))
console.log('Staged', data.zones.length, 'zones. Computing their light grids.')
execFileSync(process.execPath, ['--experimental-strip-types', 'sky.mjs', 'public/stair-manifest.json'], { stdio: 'inherit' })
console.log('Now build, then open /?data=stair-manifest')
