// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 as V, Ray } from 'three'
import { Rays } from './rays.mjs'
test('the tree finds what a plain search finds', () => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  const tri = [], v = (k) => [0, 1, 2].map(() => k + r() * (r() < 0.05 ? 9 : 1.5))
  for (let i = 0; i < 900; i++) { const c = r() * 10; tri.push(...v(c), ...v(c), ...v(c)) }
  const tree = new Rays(tri), a = new V(), b = new V(), c = new V(), at = new V()
  let hits = 0
  for (let i = 0; i < 4000; i++) {
    const o = new V(r() * 14 - 1, r() * 14 - 1, r() * 14 - 1), d = i % 5 ? new V(r() - 0.5, r() - 0.5, r() - 0.5).normalize() : new V(0, i % 2 ? 1 : -1, 0)
    const ray = new Ray(o, d), far = 12
    let best = Infinity
    for (let q = 0; q < tri.length; q += 9) if (ray.intersectTriangle(a.fromArray(tri, q), b.fromArray(tri, q + 3), c.fromArray(tri, q + 6), false, at)) best = Math.min(best, at.distanceTo(o))
    if (best >= far) best = Infinity
    tree.cast(o, d, far)
    if (best < Infinity) hits++
    assert.ok(best === tree.distance || Math.abs(best - tree.distance) < 1e-3, `${best} ${tree.distance}`)
    assert.equal(tree.cast(o, d, far, true), best < Infinity)
  }
  assert.ok(hits > 500, `only ${hits} hits`)
})
test('A cached blocker only skips a ray when the same triangle still blocks it',()=>{
 const r=new Rays([0,0,0,1,0,0,0,1,0]), d=new V(0,0,-1), p=new V(.25,.25,1)
 assert.equal(r.cast(p,d,2,true),true)
 assert.equal(r.blockedBy(r.lastIndex,p,d,2),true)
 assert.equal(r.blockedBy(r.lastIndex,p,d,.8),false)
 assert.equal(r.blockedBy(r.lastIndex,p.setX(2),d,2),false)
})
