// SPDX-License-Identifier: GPL-3.0-or-later
// Run with node --experimental-strip-types. Use the same hinge, floor tests and collision state as walk mode.
import { readFileSync, readdirSync } from 'node:fs'
import { GLTFLoader } from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { World, collider } from '../../viewer/physics.ts'
import { Door } from '../../viewer/zones.ts'
const joined=process.env.JOINED?await (await import('./join-model.mjs')).joinedModel():null
const load = async f => (await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync((joined?joined.root+'/':'export/plain/')+f)).buffer,'')).scene
for(const d of process.argv.slice(2)){
 const world = new World(), doors = [], fail = []
 if(joined){
  joined.requireDeck(d)
  world.solids.add(joined.solid)
  for(const z of joined.zones)if(z.source==='plain'&&z.deck===d){
   (await load(z.full)).traverse(o=>{if(o.userData.door)doors.push(new Door(o,world))})
  }
 }else{
 if(d==='A')world.solids.add(collider(await load('../adeck/adeck-corridor-collision.glb')))
 for(const f of readdirSync('export/plain')){
  if(f.endsWith('-'+d+'-collision.glb')) world.solids.add(collider(await load(f)))
  if(f.endsWith('-'+d+'-full.glb')) (await load(f)).traverse(o=>{if(o.userData.door)doors.push(new Door(o,world))})
 }
 }
 for(const door of doors){
  if(!door.leads)fail.push(door.object.name)
  if(door.object.name!=='door_F-384')continue
  for(const sign of [-1,1]){
   const p=door.sill.clone().addScaledVector(door.through,sign*.36)
   p.y=world.floor(p,.3,.45)
   world.teleport(p)
   door.settle()
   const push=world.resolve(p.clone()).distanceTo(p)
   for(const expected of [true,false,true,false]){
    door.toggle(); door.animate(1,true); door.settle()
    if(door.open!==expected)throw Error('toggle failed '+sign)
   }
   console.log(door.object.name,sign,'closed position correction m',push,'reopened',door.leads)
  }
 }
 console.log(d,doors.length,'doors, missing floor',fail.length,fail.join(', '))
}
