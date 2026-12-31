// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import {load} from '../../../viewer/world.ts'
import {World,ship,collider} from '../../../viewer/physics.ts'
process.chdir('viewer')
const D='../../parts/stair/after/public/',m=JSON.parse(fs.readFileSync('public/'+D+'ship-manifest.json')),ft=.3048
const link=m.links.find(l=>l.id==='second-waygood')
for(const d of ['F','E','D','C','B','boat']){
 const a=link.stops.find(s=>s.deck===d).foot[2]
 for(const z of m.zones){
  if(![652,0,a/ft].every((v,i)=>z.bounds[0][i]<=ft*v+2&&z.bounds[1][i]>=ft*v-.6))continue
  const w=new World()
  w.solids.add(collider(await load(D+z.collision)))
  for(const y of [0,1.36,-1.36]){
   let pieces=[],prev=null
   for(let i=0;i<350;i++){
    const x=654.505+i/100,h=w.floor(ship([x*ft,y*ft,a]),.15,.18)
    if(!isFinite(h)){prev=null;continue}
    const dh=(h-a)/ft
    if(!prev||Math.abs(dh-prev[3])>.03)pieces.push(prev=[x,x,dh,dh])
    prev[1]=x;prev[3]=dh
   }
   if(pieces.length)console.log(d,z.id,y,pieces.map(v=>v.map(q=>q.toFixed(3)).join(' ')).join(' | '))
  }
 }
}
