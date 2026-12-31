// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {World,coords,height} from '../../viewer/physics.ts'
import {Door} from '../../viewer/zones.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
const joined=await joinedModel(),world=new World()
world.solids.add(joined.solid)
const lower=process.env.PLAIN_LOWER==='1'
const names=new Set(['door_F-5','door_T-73','door_T-109'])
let pass=0
for(const z of joined.zones.filter(z=>lower?z.id==='plain-S5-G':['plain-S0-F','plain-S3-tank'].includes(z.id))){
 const scene=(await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(joined.root+'/'+z.full)).buffer,'')).scene
 scene.traverse(m=>{
  if(lower?!m.userData.src?.startsWith('PLAN-G'):!names.has(m.name))return
  const door=new Door(m,world)
  for(const sign of [-1,1]){
   const point=s=>door.sill.clone().addScaledVector(door.through,s*.6)
   const start=point(-sign),end=point(sign)
   start.y=world.floor(start,.3,.45)
   world.teleport(start)
   door.settle()
   door.toggle();door.animate(1,true);door.settle()
   if(!door.open)throw Error(m.name+' failed to open')
   let result='stuck',min=Infinity
   for(let i=0;i<110;i++){
    const d=end.clone().sub(world.feet).setY(0)
    if(d.length()<.025){result='passed';pass++;break}
    min=Math.min(min,world.clearance(world.feet))
    if(min<height){result='low';break}
    world.step(d.clampLength(0,1.45/60),1/60)
    if(!world.grounded){result='no floor';break}
   }
   console.log(m.name,sign,result,min,coords(world.feet).map(v=>+(v/.3048).toFixed(3)))
   door.toggle();door.animate(1,true);door.release()
  }
 })
}
if(pass!==6)throw Error(pass+' of 6')
