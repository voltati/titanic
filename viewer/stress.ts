// SPDX-License-Identifier: GPL-3.0-or-later
// Walks a route many times with uneven frame times, small detours and the app's own easing, and reports falls.
// node --experimental-strip-types stress.ts route.json public/x-manifest.json [runs] [seed] [speed]
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { ship, coords } from './physics.ts'
import { loadWorld } from './world.ts'
const [file, manifest, runs = '20', seed = '1', speed = '1.4'] = process.argv.slice(2)
const world = await loadWorld(manifest), route = JSON.parse(readFileSync(file, 'utf8')).map(ship)
let s = Number(seed) >>> 0
const random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
let bad = 0, steps = 0
for (let run = 0; run < Number(runs); run++) {
  if (run % 2) route.reverse() // every other run goes the other way
  world.teleport(route[0])
  const velocity = new Vector3()
  walk: for (let i = 1; i < route.length; i++) {
    const goal = route[i].clone(), low = Math.min(goal.y, route[i - 1].y) - 0.5
    let left = world.feet.distanceTo(goal) * 200 + 600
    const trail: number[][] = []
    while (Math.hypot(world.feet.x - goal.x, world.feet.z - goal.z) > 0.12) {
      const dt = random() < 0.05 ? 0.0333 : 0.0167 + (random() - 0.5) * 0.001
      const want = goal.clone().sub(world.feet).setY(0).clampLength(0, 1).multiplyScalar(Number(speed))
      velocity.lerp(want, 1 - Math.exp(-dt * 11))
      trail.push(coords(world.feet)); steps++
      const before = world.feet.y
      world.step(velocity.clone().multiplyScalar(dt), dt)
      const lost = !world.grounded || before - world.feet.y > 0.2
      if (lost || world.feet.y < low || left-- < 0) {
        bad++
        const k = trail.findIndex((p, j) => j && trail[j - 1][2] - p[2] > 0.05 && j > trail.length - 80)
        console.log(JSON.stringify({ run, leg: i, issue: left < 0 ? 'stuck' : lost ? 'lost the floor or dropped more than a riser' : 'fall', from: trail.slice(Math.max(0, k - 3), k + 3).map((p) => p.map((v) => +v.toFixed(3))), at: coords(world.feet).map((v) => +v.toFixed(3)) }))
        break walk
      }
    }
  }
}
console.log(JSON.stringify({ runs: Number(runs), steps, bad }))
process.exitCode = bad ? 1 : 0
