// SPDX-License-Identifier: GPL-3.0-or-later
import {load} from '../../../viewer/world.ts'
import {World,ship,collider} from '../../../viewer/physics.ts'
import {Raycaster,Vector3} from '../../../viewer/node_modules/three/build/three.module.js'
import fs from 'node:fs'
process.chdir('viewer')
const D='../../parts/stair/after/public/',m=JSON.parse(fs.readFileSync('public/'+D+'ship-manifest.json')),ft=.3048
const link=m.links.find(l=>l.id==='second-waygood'),h=link.stops.find(s=>s.deck==='B').foot[2]
for(const z of m.zones.filter(z=>['plain-S6-B','hull-S6-B','forward-B','forward-C'].includes(z.id))){
 const w=new World(),o=await load(D+z.collision);o.updateMatrixWorld(true)
 w.solids.add(collider(o))
 for(const y of [22.7,17,14.4,10.2,9.68,6.6,0,-13,-22.7]){
  let a=[]
  for(const x of [651,655.4,657.2,660.5,663.5]){
   const p=ship([x*ft,y*ft,h+4*ft]),rc=new Raycaster(p,new Vector3(1,0,0))
   const hits=rc.intersectObject(o,true)
   const f=w.floor(p,.01,1.8)
   a.push([(f-h)/ft,w.clearance(p)/ft+4,hits.length?hits[0].distance/ft+x:Infinity].map(v=>isFinite(v)?v.toFixed(2):'-').join('/'))
  }
  console.log(z.id,y,a.join(' '))
 }
}
console.log(m.lights.filter(([x,y,a])=>x/ft>643&&x/ft<668&&Math.abs(y/ft)<27&&Math.abs((a-h)/ft-7)<2).map(p=>p.slice(0,3).map((v,i)=>((v-(i===2?h:0))/ft).toFixed(2))))
