// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,writeFileSync} from 'node:fs'
import {S} from '../plain/rooms.mjs'
import {joinedModel} from '../plain/join-model.mjs'
import {World,ship,coords,height,doorPose,collider} from '../../viewer/physics.ts'
import {load} from '../../viewer/world.ts'
process.env.SHIP_OUT=process.cwd()+'/parts/ddeck/join/public'
const j=await joinedModel(),w=new World(),ft=.3048
j.requireDeck('D');j.requireDeck('E');w.solids.add(j.solid)
process.chdir(j.root+'/..')
let doors=0
for(const z of j.zones.filter(z=>(z.id.startsWith('ddeck-')&&!z.id.includes('-seats-'))||(process.env.SERVICE_TEST&&/^plain-S[456]-D$/.test(z.id)))){
 const scene=await load(z.full)
 scene.traverse(o=>{if(o.userData.door&&!o.parent?.userData.door){doorPose(o,1);w.solids.add(collider(o));doors++}})
}
console.log(j.files.length,'collision files, D deck doors open',doors)
const at=(x,y,d='D')=>[x,y,S.deckZ(d,x,y)].map(t=>t*ft)
const routes={stair19:[at(297,-20.6),at(307.4,-20.6,'E')],port:[at(311,-22.8),at(317,-22.8)],starboard:[at(311,22.8),at(317,22.8)]}
for(const e of [-1,1])for(const y of [13.9,27.5,32.1])routes['pantry'+e*y]=[at(481.5,e*y),at(484.3,e*y)]
for(const e of [-1,1])routes["passage"+e]=[at(280,e*20.55),at(282.2,e*20.55)]
for(const r of process.argv.slice(2))routes[r]=JSON.parse(readFileSync('../route-'+r+'.json'))
for(const [name,route] of Object.entries(routes))for(const back of [false,true]){
 const path=back?route.slice().reverse():route
 w.teleport(ship(path[0]))
 let min=10,drop=0,n=0,ticks=0,issue=''
 for(const p of path.slice(1)){
  const end=ship(p)
  let lim=Math.ceil(w.feet.distanceTo(end)*120)+200
  while(lim-->0){
   const v=end.clone().sub(w.feet).setY(0)
   if(v.length()<.025)break
   const z=w.feet.y
   min=Math.min(min,w.clearance(w.feet))
   w.step(v.clampLength(0,1.5/90),1/90);ticks++
   drop=Math.max(drop,z-w.feet.y)
   if(!w.grounded||drop>.24||min<height){issue='floor or clearance';break}
  }
  if(lim<0||Math.abs(w.feet.y-end.y)>.06)issue=issue||'stuck or wrong deck'
  if(issue)break
  n++
 }
 console.log(name,back?'back':'out',n+'/'+(path.length-1),ticks,'ticks, min clearance',min.toFixed(3),'m, max drop',drop.toFixed(3),issue||'PASS',coords(w.feet).map(t=>+(t/ft).toFixed(2)))
 if(issue)process.exitCode=1
}
