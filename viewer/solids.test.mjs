// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,BoxGeometry,Mesh} from 'three'
import {World,collider} from './physics.ts'
test('A cached column includes the full capsule on both edges and tracks replacement floors',()=>{
 const box=(x,y,z)=>{const m=new Mesh(new BoxGeometry(.1,.1,.1));m.position.set(x,y,z);return collider(m)}
 const w=new World()
 for(let i=0;i<15;i++)w.solids.add(box(100+i,1,1))
 const step=box(-.01,0,-.01), wall=box(.12,1,.12)
 w.solids.add(step)
 const p=new Vector3(-.01,.05,-.01)
 assert.ok(Math.abs(w.floor(p,.1,.1)-.05)<1e-4)
 w.solids.add(wall)
 assert.ok(w.resolve(p.clone()).distanceTo(p)>.01)
 w.solids.delete(wall)
 assert.ok(w.resolve(p.clone()).distanceTo(p)<1e-4)
 w.solids.delete(step)
 assert.equal(w.floor(p,.1,.1),-Infinity)
 w.solids.add(step)
 assert.ok(Math.abs(w.floor(p,.1,.1)-.05)<1e-4)
 w.solids.clear()
 assert.equal(w.floor(p,.1,.1),-Infinity)
})
