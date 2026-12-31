// SPDX-License-Identifier: GPL-3.0-or-later
// Finds where the zones of different builders do not meet. From standing places in every room it looks round with rays:
//   IN FRONT  something of another builder stands before the room's own wall, floor or ceiling
//   OPEN      the room has no surface of its own there, so the visitor sees another builder's part or the sky
//   STEP      the floor changes height where one builder's floor meets another's
// ../tools/bk --run node --experimental-strip-types seams.mjs [manifest] [out.json] [zone id,zone id]
import { readFileSync, writeFileSync } from 'node:fs'
// Places are reached on foot from ship-route.json and the named places, with all doors open.
import { Vector3 as V, Mesh } from 'three'
import { load as glb } from './world.ts'
import { ship, coords } from './physics.ts'
import { Rays } from './rays.mjs'
const [file = 'public/ship-manifest.json', out = 'seams.json', only] = process.argv.slice(2)
const data = JSON.parse(readFileSync(file, 'utf8'))
const inner = data.zones.filter((z) => !z.outside && (!only || only.split(',').includes(z.id)))
const near = data.zones.filter((z) => inner.some((r) => [0, 1, 2].every((k) => z.bounds[0][k] < r.bounds[1][k] + 3 && z.bounds[1][k] > r.bounds[0][k] - 3)))
const tri = [], names = [], corner = new V(), solid = [], solidOwner = []
const add = (list, tags, o, tag) => {
  const at = o.geometry.attributes.position, ix = o.geometry.index, n = (ix ?? at).count
  for (let i = 0; i < n; i++) { corner.fromBufferAttribute(at, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld); list.push(corner.x, corner.y, corner.z) }
  for (let i = 0; i < n; i += 3) tags.push(tag)
}
for (const z of near) {
  for (const [form, list, tags] of [['full', tri, names], ['collision', solid, solidOwner]]) {
    const root = await glb(`../good/${z.source}/${z.id}-${form}.glb`) // the full model, also where the light one stands in
    root.updateMatrixWorld(true)
    root.traverse((o) => { if (o instanceof Mesh) add(list, tags, o, { source: z.source, zone: z.id, name: o.name }) })
  }
}
const all = new Rays(tri), floors = new Rays(solid)
// Rooms of two builders may stand inside each other, such as the stairs in the reception room. Between them only double surfaces count:
// parallel and less than 0.3 m apart. Anything of the hull that stands in a room counts.
const bySource = Object.fromEntries([...new Set(near.map((z) => z.source)), 'rooms'].map((s) => {
  const mine = [], tags = []
  for (let i = 0; i < names.length; i++) if (names[i].source === s || (s === 'rooms' && names[i].source !== 'hull')) { for (let k = 0; k < 9; k++) mine.push(tri[i * 9 + k]); tags.push(names[i]) }
  return [s, { rays: new Rays(mine), tags }]
}))
const N = 300, dirs = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new V(Math.cos(a) * r, y, Math.sin(a) * r) })
const down = new V(0, -1, 0), up = new V(0, 1, 0), found = new Map(), p = new V(), at = new V()
const note = (kind, zone, other, where, size) => {
  const c = coords(where), key = [kind, zone, other.name, ...c.map((v) => Math.round(v / 1.5))].join('/')
  const f = found.get(key) ?? found.set(key, { kind, zone, other: other.name, source: other.source, lo: [...c], hi: [...c], size: 0, rays: 0 }).get(key)
  c.forEach((v, k) => { f.lo[k] = Math.min(f.lo[k], v); f.hi[k] = Math.max(f.hi[k], v) })
  if (Math.abs(size) > Math.abs(f.size)) f.size = size
  f.rays++
}
let spots = 0
const G = 0.6, reached = new Map(), H = [0.35, 1, 1.6], dir = new V()
const cellOf = (x, y, h) => [Math.round(x / G), Math.round(y / G), Math.round(h / 0.5)].join()
{
  const box = [0, 1].map((side) => [0, 1, 2].map((k) => (side ? Math.max : Math.min)(...inner.map((z) => z.bounds[side][k]))))
  const todo = [...JSON.parse(readFileSync('ship-route.json', 'utf8')), ...data.places.map((p) => p.slice(2, 5))]
  while (todo.length) {
    const [x0, y0, h] = todo.pop(), x = Math.round(x0 / G) * G, y = Math.round(y0 / G) * G
    if (x < box[0][0] - 1 || x > box[1][0] + 1 || Math.abs(y) > 15) continue
    p.copy(ship([x, y, h + 0.45]))
    if (!floors.cast(p, down, 0.95) || Math.abs(floors.normal[1]) < 0.7) continue
    const t = solidOwner[floors.triangle], base = p.y - floors.distance, key = cellOf(x, y, base)
    if (reached.has(key)) continue
    p.y = base + 0.05
    if (floors.cast(p, up, 1.75)) continue
    reached.set(key, { x, y, base, t })
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      dir.copy(ship([a, b, 0]))
      if (H.every((e) => { p.copy(ship([x, y, base + e])); return !floors.cast(p, dir, G, true) })) todo.push([x + a * G, y + b * G, base])
    }
  }
}
for (const z of inner) {
  const [lo, hi] = z.bounds, own = bySource[z.source]
  const floorAt = new Map([...reached].filter(([, s]) => s.x > lo[0] - G && s.x < hi[0] + G && s.y > lo[1] - G && s.y < hi[1] + G && s.base > lo[2] - 0.5 && s.base < hi[2]))
  for (const { x, y, base, t } of floorAt.values()) {
    if (t.zone !== z.id) continue
    p.copy(ship([x, y, base]))
    // Standing room of this zone: look round from there, at two heights.
    for (const e of [1.6, 0.6]) {
      p.y = base + e
      spots++
      for (const d of dirs) {
        const hit = all.cast(p, d, 40), dist = all.distance, tag = hit ? names[all.triangle] : null
        const cos = hit ? Math.abs(d.x * all.normal[0] + d.y * all.normal[1] + d.z * all.normal[2]) : 0
        if (tag?.source === z.source) continue
        const hull = tag?.source === 'hull', o = hull ? bySource.rooms.rays : own.rays, nx = all.normal[0], ny = all.normal[1], nz = all.normal[2]
        const mine = o.cast(p, d, 40), deep = (o.distance - dist) * cos
        if (hit && !hull) {
          if (mine && deep > 0.002 && deep < 0.3 && Math.abs(nx * o.normal[0] + ny * o.normal[1] + nz * o.normal[2]) > 0.98) note('DOUBLE', z.id, tag, at.copy(p).addScaledVector(d, dist), deep)
        } else if (hit && mine && o.distance - dist < 1.5) {
          if (deep > 0.02) note('IN FRONT', z.id, tag, at.copy(p).addScaledVector(d, dist), deep)
        } else {
          // Where does the look leave the room? That is the edge of the opening.
          const b = [ship(lo), ship(hi)], t = Math.min(...['x', 'y', 'z'].map((k) => { const s = d[k] > 0 ? Math.max(b[0][k], b[1][k]) : Math.min(b[0][k], b[1][k]); return d[k] ? (s - p[k]) / d[k] : Infinity }))
          note('OPEN', z.id, tag ?? { name: 'nothing', source: '-' }, at.copy(p).addScaledVector(d, Math.max(0, Math.min(t, dist))), hit ? dist - t : 0)
        }
      }
    }
  }
  for (const { x, y, base, t } of floorAt.values()) for (const [a, b] of [[G, 0], [0, G]]) for (const k of [-1, 0, 1]) {
    const o = floorAt.get([Math.round((x + a) / G), Math.round((y + b) / G), Math.round(base / 0.5) + k].join())
    if (!o || o.t.source === t.source) continue
    // Follow the floor in steps of 1 cm to the border and measure the step there.
    let last = null
    for (let s = 0; s <= G; s += 0.01) {
      p.copy(ship([x + (a ? s : 0), y + (b ? s : 0), Math.max(base, o.base) + 0.3]))
      const h = floors.cast(p, down, 0.8) ? p.y - floors.distance : null, q = h === null ? null : solidOwner[floors.triangle]
      if (h === null) { note('STEP', z.id, { name: 'no floor', source: '-' }, p, 0.8); continue }
      if (last && last.q.source !== q.source && Math.abs(h - last.h) > 0.02) note('STEP', z.id, { name: q.zone + ' against ' + last.q.zone, source: q.source }, p.setY(h), h - last.h)
      last = { h, q }
    }
  }
}
const list = [...found.values()].filter((f) => f.rays > 1 || f.kind === 'STEP').sort((a, b) => b.rays - a.rays)
writeFileSync(out, JSON.stringify(list, null, 1))
// Neighbouring patches of the same part are one line in the summary.
const lines = new Map()
for (const f of list) {
  const key = [f.kind, f.zone, f.source, f.other.replace(/[_.]\d+$/, '')].join('/'), l = lines.get(key) ?? lines.set(key, { ...f, rays: 0, size: 0, lo: [...f.lo], hi: [...f.hi] }).get(key)
  f.lo.forEach((v, k) => { l.lo[k] = Math.min(l.lo[k], v); l.hi[k] = Math.max(l.hi[k], f.hi[k]) })
  l.rays += f.rays; if (Math.abs(f.size) > Math.abs(l.size)) l.size = f.size
}
const r = (a) => a.map((v) => v.toFixed(2)).join(' ')
for (const l of [...lines.values()].sort((a, b) => (a.kind + a.zone < b.kind + b.zone ? -1 : 1))) console.log(`${l.kind} ${l.zone}: ${l.other}  [${r(l.lo)}] to [${r(l.hi)}]  up to ${(l.size * 1000).toFixed(0)} mm, ${l.rays} rays`)
console.log(spots, 'standing places')
