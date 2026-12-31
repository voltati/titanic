// SPDX-License-Identifier: GPL-3.0-or-later
// node --experimental-strip-types probe.mjs public/ship-manifest.json ddeck-saloon 124,0,19 124,0,18.5
// Each argument is one ship position in metres. Read Volume.at, before directional shading.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { Volume } from './light.ts'
import { ship } from './physics.ts'

const [manifest, id, ...points] = process.argv.slice(2)
if (!points.length) throw Error('Expected manifest path, zone id and one or more x,y,z points in metres')
const probe = JSON.parse(readFileSync(manifest, 'utf8')).zones.find(z => z.id === id)?.probe
if (!probe) throw Error('No baked grid for ' + id)
const { min, dims, step } = probe
const n = dims[0] * dims[1] * dims[2]
const data = readFileSync(resolve(dirname(manifest), probe.file))
if (data.byteLength !== 18 * n) throw Error('Unexpected grid size for ' + id)
const volume = new Volume()
volume.probe = probe
volume.lamp = new Uint16Array(data.buffer, data.byteOffset, 4 * n)
volume.sky = new Uint16Array(data.buffer, data.byteOffset + 8 * n, n)
for (const point of points) {
  const pos = point.split(',').map(v => v.trim() ? Number(v) : NaN)
  if (pos.length !== 3 || !pos.every(Number.isFinite)) throw Error('Invalid ship position ' + point)
  const p = ship(pos)
  const cell = p.toArray().map((v, k) => Math.floor((v - min[k]) / step))
  if (cell.some((i, k) => i < 0 || i >= dims[k])) throw Error('Outside the grid at ' + point)
  console.log(JSON.stringify({ id, pos, cell, step, ...volume.at(p) }))
}
