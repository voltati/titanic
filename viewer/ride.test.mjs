// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Rides } from './ride.ts'
import { World, ship } from './physics.ts'

test('A raked ladder follows every rung waypoint in either direction and ends on the landing', () => {
  const link = { type:'ladder', bottom:[35,0,20], top:[36.4,0,36], face:[-1,0],
    path:[[35.3,0,20],[35.8,.01,25],[36.9,0,36]] }
  const world = new World(), rides = new Rides(world, {active:new Map()})
  world.teleport(ship(link.bottom))
  for (const down of [false,true]) {
    rides.climb(link,down)
    assert.equal(rides.look,Math.PI/2)
    const points = []
    let steps=0
    while (rides.active && ++steps<5000) {
      const n = rides.legs.length, prev=world.feet.clone()
      rides.step(1/90)
      assert.ok(world.feet.distanceTo(prev)<.017)
      if (n !== rides.legs.length) points.push(world.feet.toArray())
    }
    const route=[link.bottom,...link.path,link.top].map(p=>ship(p).toArray())
    assert.deepEqual(points,down ? route.reverse() : route)
    assert.ok(world.grounded)
    assert.ok(rides.climbed>16)
  }
})
