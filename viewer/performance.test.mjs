// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Resolution } from './resolution.ts'
import { assess } from './rates.mjs'
import { Zones } from './zones.ts'
import { Scene, Frustum, PerspectiveCamera, Vector3 } from 'three'

test('Resolution ignores one missed frame, falls when that helps and recovers after sustained headroom', () => {
  const q = new Resolution(1)
  for (const ms of [250, ...Array(11).fill(16.7)]) q.sample(ms)
  assert.equal(q.ratio, 1)
  for (let i = 0; i < 12; i++) q.sample(50)
  const low = q.ratio
  assert.ok(low < 0.8 && low >= q.floor)
  for (let i = 0; i < 84; i++) q.sample(16.7)
  assert.equal(q.ratio, low)
  for (let i = 0; i < 400; i++) q.sample(16.7)
  assert.equal(q.ratio, 1)
})
test('Resolution gives the pixels back when a cut does not make frames faster', () => {
  const q = new Resolution(1)
  for (let i = 0; i < 12; i++) q.sample(40)
  assert.ok(q.ratio < 1)
  for (let i = 0; i < 12; i++) q.sample(39)
  assert.equal(q.ratio, 1)
  for (let i = 0; i < 240; i++) q.sample(39)
  assert.equal(q.ratio, 1)
})
test('Resolution never leaves its limits, and a phone keeps at least one pixel for each point', () => {
  for (const q of [new Resolution(1), new Resolution(3, true)]) {
    for (let i = 0, ms = 200; i < 2000; i++, ms = Math.max(35, ms * 0.99)) q.sample(ms)
    assert.ok(q.ratio >= q.floor && q.ratio <= q.ceiling)
  }
  assert.equal(new Resolution(3, true).ceiling, 2)
  assert.equal(new Resolution(3, true).floor, 1)
})
const frame=(ms,limited=false)=>({ms,width:1280,height:720,mhz:limited?100:500,throttle:limited?['pl1','status']:[],calls:400,triangles:100000})
test('Release uses separate power states, including the worst clear frame', () => {
  const clear=Array.from({length:60},()=>frame(16.7))
  const slow=Array.from({length:30},()=>frame(40,true))
  const good=assess([...clear,...slow,frame(100)],true)
  assert.deepEqual(good.failures,[])
  assert.equal(good.pl1.fps,25)
  assert.deepEqual(assess([...clear,...slow,frame(100.1)],true).failures,['over 100 ms with PL1 clear'])
  assert.deepEqual(assess([...clear,frame(50,true)],true).failures,['under 24 fps with PL1 active'])
  assert.ok(assess(slow,true).failures.length)
  assert.ok(assess([...clear,{...frame(10),calls:1001}],true).failures.length)
})
test('A hidden room and a zone behind the camera cannot invalidate the maps', () => {
  const room={id:'room',bounds:[[-1,4,-1],[1,6,1]]}
  const exterior={id:'hull',outside:true,bounds:[[-1,-6,-1],[1,-4,1]]}
  const zones=new Zones(new Scene(),{},[room,exterior],{shadowMap:{}})
  const cam=new PerspectiveCamera(65,1,.05,100)
  const fine=new Frustum()
  for (const plane of fine.planes) plane.constant=100
  zones.arrived=zones.changed=false
  for (const zone of [room,exterior]) {
    zones.active.set(zone.id,{root:{visible:!!zone.outside},zone})
    zones.dirty.add(zone.id)
  }
  zones.shadowChanges(cam,fine)
  assert.equal(zones.changed,false)
  assert.equal(zones.arrived,false)
  zones.active.get(room.id).root.visible=true
  zones.shadowChanges(cam,fine)
  assert.equal(zones.changed,true)
  assert.equal(zones.arrived,false)
  cam.lookAt(new Vector3(0,0,1))
  zones.shadowChanges(cam,fine)
  assert.equal(zones.arrived,true)
})

import { pack, rigging } from './pack.ts'
import * as T from 'three'
test('Packing distant hull parts preserves positions, normals, finishes and evidence by face', () => {
  const root = new T.Group(), section = new T.Group()
  section.userData = {conf:'C',src:'Builder study'}
  root.add(section)
  root.rotation.x = .5
  section.rotation.y = Math.PI / 3
  const mesh = (name,colour,roughness,metalness) => {
    const m = new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:colour,roughness,metalness,side:T.DoubleSide}))
    m.name=name
    section.add(m)
    return m
  }
  const a=mesh('paint',0xb6b8bf,.6,.1), b=mesh('brass',0x886633,.2,.9)
  a.userData={conf:'A',src:'Photograph'}
  b.position.x=2
  b.geometry=b.geometry.toNonIndexed()
  b.scale.set(2,.75,.9)
  const wire=mesh('rigging',0x222222,.9,0), glass=mesh('pane',0x111111,.2,0), door=mesh('door',0x123456,1,0)
  glass.material.transparent=true
  door.userData.door='hinge'
  root.updateMatrixWorld(true)
  pack(root)
  const merged=root.children.find(m=>m.userData.ranges)
  assert.ok(merged)
  for(const part of [wire,glass,door]) assert.equal(part.parent,section)
  root.updateMatrixWorld(true)
  const g=merged.geometry
  assert.deepEqual(merged.userData.ranges.map(r=>[r.end,r.data.name,r.data.conf,r.data.src]),[[2,'paint','A','Photograph'],[4,'brass','C','Builder study']])
  assert.equal(g.index.count,12)
  for (let i=0;i<12;i++){
    const source=i<6?a:b, orig=source.geometry, j=orig.index?.getX(i)??i-6, k=g.index.getX(i)
    for (const key of ['normal','position']){
      const get=(obj,index)=>{
        const v=new T.Vector3().fromBufferAttribute(obj.geometry.attributes[key],index)
        return key==='position'?v.applyMatrix4(obj.matrixWorld):v.applyNormalMatrix(new T.Matrix3().getNormalMatrix(obj.matrixWorld))
      }
      assert.ok(get(source,j).distanceTo(get(merged,k))<1e-6)
    }
    const finish=g.attributes.finish
    assert.ok(Math.abs(finish.getX(k)-source.material.roughness)<1e-6)
    assert.ok(Math.abs(finish.getY(k)-source.material.metalness)<1e-6)
    assert.equal(new T.Color().fromBufferAttribute(g.attributes.color,k).getHex(),source.material.color.getHex())
  }
})

test('Full rigging uses the wire shader. The mast and its fittings stay opaque.',()=>{
  assert.equal(rigging('hull-S1-B-RW-fore-shroud-D'),true)
  assert.equal(rigging('hull-S1-B-rig-fore-hardware-D_1'),false)
  assert.equal(rigging('hull-S1-B-rig-foremast-D_1'),false)
})
test('The closest hull zone stays light when the camera is far out at sea',()=>{
  const hull={id:'hull-S1-B',bounds:[[0,0,0],[20,10,30]],outside:true,neighbours:[]}
  const zones=new Zones(new Scene(),{},[hull],{shadowMap:{}})
  zones.active.set(hull.id,{mode:'light',doors:[],zone:hull})
  zones.update(new Vector3(30,34,-125))
  assert.equal(zones.current,hull)
  assert.equal(zones.wanted.get(hull.id),'light')
  assert.equal(zones.pending.size,0)
})
test('A projecting A deck room cannot hide the hull in a distant broadside',()=>{
  const room={id:'plain-S4-A',bounds:[[128,-14.86,25],[157,14.86,29]],neighbours:[]}
  const hull={id:'hull-S4-A',bounds:[[128,-14.33,25],[157,14.33,29]],outside:true,neighbours:[]}
  const bow={...hull,id:'hull-S0-B',bounds:[[0,-7,23],[30,7,26]]}
  const zones=new Zones(new Scene(),{},[room,hull,bow],{shadowMap:{}})
  for(const z of [room,hull,bow]) zones.active.set(z.id,{zone:z,root:{visible:false}})
  zones.show(new Vector3(135,25,330))
  assert.deepEqual([...zones.active.values()].map(e=>e.root.visible),[false,true,true])
})
test('A turn after drawing both maps needs no new shadows for previously hidden parts',()=>{
 const zones=new Zones(new Scene(),{},[],{shadowMap:{}})
 for(const [id,outside] of [['deck',true],['room',false]]){
   zones.active.set(id,{zone:{id,outside}})
   zones.dirty.add(id)
 }
 zones.shadowDrawn(false)
 assert.deepEqual([...zones.dirty],['deck'])
 zones.shadowDrawn(true)
 assert.equal(zones.dirty.size,0)
 assert.equal(zones.arrived,false)
})

test('A laptop and a phone start sharp, and a large screen starts with the pixels of 1080p', () => {
  const laptop = new Resolution(1)
  laptop.start(1920,1080)
  assert.equal(laptop.ratio,1)
  assert.equal(laptop.ceiling,1)
  const phone = new Resolution(3,true)
  phone.start(390,844)
  assert.equal(phone.ratio,2)
  const large = new Resolution(1)
  large.start(3840,2160)
  assert.equal(large.ratio,.6)
  assert.equal(large.ceiling,1)
})

test('Empty plain cells over an open deck use the hull light without brightening enclosed rooms', () => {
  const box = [[93,-14,28],[128,14,31]]
  const plain = {id:'plain-S3-boat', detail:'plain', bounds:box, spaces:[{box:[[100,-3,28],[120,3,31]]}]}
  const hull = {id:'hull-S3-boat', outside:true, bounds:box}
  const zones = new Zones(new Scene(),{},[plain,hull],{shadowMap:{}})
  const cabin = {at:()=>({sky:0,lamp:0})}, deck = {at:()=>({sky:1,lamp:0})}
  zones.active.set(plain.id,{volume:cabin})
  zones.active.set(hull.id,{volume:deck})
  const open = new Vector3(108.5,29.9,11.5)
  assert.equal(zones.volume(open),deck)
  assert.equal(zones.volume(new Vector3(108.5,29.9,0)),cabin)
  deck.at=()=>({sky:.08,lamp:0})
  assert.equal(zones.volume(open),cabin)
  deck.at=()=>({sky:1,lamp:0})
  cabin.at=()=>({sky:0,lamp:12})
  assert.equal(zones.volume(open),cabin)
})

import { landing } from './landing.ts'
test('A replacement landing preserves metadata and yields to a corrected export', () => {
  const original = Object.freeze(['boat','amidships',127.559,0,28.195,37])
  const safe = landing(original)
  assert.deepEqual(safe,['boat','amidships',124.86221,5.30376,28.18806,37])
  for(const other of [safe, ['B',...original.slice(1)], ['boat','amidships',127.56,0,28.195,37]])
    assert.equal(landing(other),other)
})
