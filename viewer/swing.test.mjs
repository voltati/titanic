// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, BoxGeometry, Vector3, Ray, DoubleSide } from 'three'
import { doorPose, collider } from './physics.ts'

for (const swing of [-110, 0, 90])
  for (const axis of [0, Math.PI / 2]) {
    test('hinge swing ' + swing + ' with rest angle ' + axis, () => {
      const parent = new Group(),
        door = new Group()
      parent.rotation.x = 0.37
      parent.add(door)
      door.position.set(6, 2, -3)
      door.rotation.y = axis
      door.userData = { door: 'hinge', swing }
      const panel = new Mesh(new BoxGeometry(1, 2, 0.08))
      panel.position.x = 0.5
      door.add(panel)
      const pos = (o) => o.getWorldPosition(new Vector3())
      const start = pos(door),
        offset = pos(panel).sub(start)
      for (const t of [0, 0.5, 1, 0.2, 0]) {
        doorPose(door, t)
        const expected = offset
          .clone()
          .applyAxisAngle(new Vector3(0, 1, 0), (t * swing * Math.PI) / 180)
          .add(start)
        assert(pos(door).distanceTo(start) < 1e-8)
        assert(pos(panel).distanceTo(expected) < 1e-8)
        const tree = collider(door)
        assert(
          tree.raycastFirst(
            new Ray(expected, new Vector3(0, 1, 0)),
            DoubleSide,
            0,
            1.2,
          ),
        )
        tree.geometry.dispose()
      }
    })
  }

import { joinDoorParts } from './zones.ts'
test('One leaf opens as a unit even when its ironwork is too high for a sill', () => {
  const root = new Group()
  const make = (high, swing) => {
    const m = new Mesh(new BoxGeometry(1, .7, .05).translate(.5, high, 0))
    m.position.set(112, 16, -3.4)
    m.userData = {door:'hinge',swing,conf:'B',src:'1911'}
    m.rotation.y = Math.PI / 2
    root.add(m)
    return m
  }
  const oak=make(.35,85), iron=make(1.7,85), other=make(.35,-85)
  root.updateMatrixWorld(true)
  const before=iron.matrixWorld.clone()
  joinDoorParts(root)
  root.updateMatrixWorld(true)
  assert.equal(root.children.length,2)
  assert.equal(iron.parent,oak.parent)
  assert.notEqual(iron.parent,other.parent)
  assert.ok(iron.matrixWorld.equals(before))
  assert.equal(iron.userData.src,'1911')
  assert.equal(iron.userData.door,undefined)
  doorPose(iron.parent,1)
  assert.ok(iron.matrixWorld.equals(oak.matrixWorld))
  assert.ok(!iron.matrixWorld.equals(before))
})
