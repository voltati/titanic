// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync } from 'node:fs'
import { ship, coords, height, FOOT } from './physics.ts'
import { loadWorld } from './world.ts'
const world = await loadWorld(process.argv[3] || 'public/manifest.json')
const route = JSON.parse(readFileSync(process.argv[2] || 'route.json', 'utf8'))
if (process.argv[5] === 'back') route.reverse()
world.teleport(ship(route[0]))
// Third argument: walking speed. Fourth: 'back' walks it the other way. A foot must keep the floor.
// Covers the inferred stair counts (D) and the 0.22701 m A to Boat
// treads. Leave the controller's 0.231 m clearance independent of this test.
const pace = Number(process.argv[4] || 1.5), RISER = 0.229
let ticks = 0
for (const point of route.slice(1)) {
  const end = ship(point),
    p = world.feet
  let limit = Math.ceil(p.distanceTo(end) * 120) + 200,
    issue = ''
  while (limit-- > 0) {
    const d = end.clone().sub(p).setY(0)
    if (d.length() < 0.025 && Math.abs(p.y - end.y) < 0.06) break
    const probe = p.clone().add(d.clone().normalize().multiplyScalar(FOOT))
    const floor = world.floor(probe, 0.24, 0.25)
    if (isFinite(floor)) {
      const q = probe.setY(floor)
      const clear = world.clearance(q)
      if (clear < height) {
        issue = 'headroom ' + clear.toFixed(3) + ' m'
        break
      }
    }
    const before = p.y
    world.step(d.clampLength(0, pace / 90), 1 / 90)
    ticks++
    if (!world.grounded || Math.abs(p.y - before) > RISER + 1e-6) {
      issue = world.grounded ? `${p.y > before ? 'rise' : 'drop'} ${Math.abs(before - p.y).toFixed(3)} m` : 'lost the floor'
      break
    }
    if (p.y < Math.min(end.y, ship(route[route.indexOf(point) - 1]).y) - 0.5) {
      issue = 'fall'
      break
    }
  }
  if (limit < 0) issue = 'stuck'
  console.log(JSON.stringify({ point, at: coords(p), ticks, issue }))
  if (issue) {
    process.exitCode = 1
    break
  }
}
