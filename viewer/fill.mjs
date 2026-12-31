// SPDX-License-Identifier: GPL-3.0-or-later
// Fill light for the bake where the recorded lamps leave a room dark. No fitting is drawn, and none is claimed.
// Runs after join.mjs and before sky.mjs; a second run changes nothing. Usage: node fill.mjs <public>
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
const file = (process.argv[2] ?? 'public') + '/ship-manifest.json', m = JSON.parse(readFileSync(file))
// Middle of the B and C landings of the forward grand staircase: 1.8 lux measured, all lamps 4.3 m or more to the sides.
// Floor heights 22.73 and 19.98 m, fill 1.3 m above them.
const at = [24.03, 21.28].flatMap(z => [98.2, 100.4, 102.6].flatMap(x => [-1.3, 1.3].map(y => [x, y, z, 5])))
const same = (a, b) => a.every((v, i) => v === b[i]), old = m.landingFill?.lights ?? []
m.lights = [...m.lights.filter(l => !old.some(o => same(o, l))), ...at]
m.landingFill = { note: 'bake only, no fitting drawn. Not historical lamps. Stands for light the two bounces of the bake miss on the B and C stair landings.', lights: at }
writeFileSync(file + '.new', JSON.stringify(m)); renameSync(file + '.new', file)
console.log(`Fill: ${at.length} points, ${m.lights.length} lamps in all.`)
