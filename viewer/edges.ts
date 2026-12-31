// SPDX-License-Identifier: GPL-3.0-or-later
// Tries to walk off the ship: hurries in random directions from every place, with all doors open, and must never leave a floor.
// node --experimental-strip-types edges.ts public/x-manifest.json [seconds of walking per place] [seed] [1/2, only this part of the places]
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { ship, coords } from './physics.ts'
import { loadWorld } from './world.ts'
const [manifest, seconds = '300', seed = '1', part = '1/1'] = process.argv.slice(2)
const world = await loadWorld(manifest), { places } = JSON.parse(readFileSync(manifest, 'utf8'))
let s = Number(seed) >>> 0
const random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
let bad = 0, ticks = 0
const [turn, of] = part.split('/').map(Number)
for (const q of places.filter((_: unknown, i: number) => i % of === turn - 1)) {
  const start = ship(q.slice(2, 5))
  world.teleport(start)
  world.feet.y = world.floor(start, 0.3, 0.5)
  const seen = new Set<string>()
  let edges = 0
  const way = new Vector3()
  for (let i = 0; i < Number(seconds) * 60; i++, ticks++) {
    if (random() < 0.012) { const a = random() * Math.PI * 2; way.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(2.94 / 60) }
    const was = world.feet.clone()
    world.step(way, 1 / 60)
    seen.add(world.feet.toArray().map((v) => Math.round(v)).join())
    if (world.feet.distanceTo(was) < 1e-4 && way.lengthSq()) edges++
    const fell = was.y - world.feet.y
    if (world.grounded && fell > 0.2 && fell < 0.3) {
      // A high sill or step. It is only a fault if the visitor cannot walk back up.
      const low = world.feet.clone(), back = was.clone().sub(low).setY(0).normalize().multiplyScalar(1.4 / 60)
      for (let k = 0; k < 40; k++) world.step(back, 1 / 60)
      if (world.grounded && Math.abs(world.feet.y - was.y) < 0.05) {
        console.log('note', JSON.stringify({ place: q[1], issue: 'high step, passable both ways', height: +fell.toFixed(3), from: coords(was), to: coords(low) }))
        continue
      }
      // Stepped off a bench or a basin: no fault while the visitor can walk on.
      const here = world.feet.clone()
      let far = 0
      for (let k = 0; k < 8 && far < 0.6; k++) {
        const go = new Vector3(Math.cos(k * 0.785), 0, Math.sin(k * 0.785)).multiplyScalar(1.4 / 60)
        world.teleport(here)
        for (let n = 0; n < 60; n++) world.step(go, 1 / 60)
        far = Math.max(far, Math.hypot(world.feet.x - here.x, world.feet.z - here.z))
      }
      if (world.grounded && far >= 0.6) {
        console.log('note', JSON.stringify({ place: q[1], issue: 'stepped down, can walk on', height: +fell.toFixed(3), from: coords(was), to: coords(low) }))
        continue
      }
    }
    if (!world.grounded || fell > 0.2) {
      bad++
      console.log(JSON.stringify({ place: q[1], issue: world.grounded ? 'drop' : 'lost the floor', from: coords(was), to: coords(world.feet) }))
      world.teleport(start)
    }
  }
  console.log(q[1], '| square metres visited', seen.size, '| held still', edges)
}
console.log(JSON.stringify({ ticks, bad }))
process.exitCode = bad ? 1 : 0
