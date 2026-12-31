// SPDX-License-Identifier: GPL-3.0-or-later
import {load} from '../../viewer/world.ts'
import {ship,collider} from '../../viewer/physics.ts'
import {Ray,DoubleSide} from '../../viewer/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const root='../../parts/stair/join/public/',m=JSON.parse(fs.readFileSync('../parts/stair/join/public/ship-manifest.json')),ft=.3048,d=JSON.parse(fs.readFileSync('../records/datum.json'))
const openings=JSON.parse(fs.readFileSync('../records/openings.json')).openings
for(const o of openings.filter(o=>o.owner==='stair'&&(/-corridor-|boat-gym/.test(o.id)))){
 const x=o.x_ft[0],y=(o.y_ft[0]+o.y_ft[1])/2,z=d.decks_amidships[o.deck].z_side_ft+d.sheer.k.CBA.fwd*((x-426)/425)**2+3
 const dir=x<310?-1:1,pts=[0,.2,.4,.7,1,1.5,2.7],results=pts.map(()=>[-50,50])
 for(const b of m.zones){
  if([x,y,z].some((v,i)=>v*ft+2<b.bounds[0][i]||v*ft-2>b.bounds[1][i]))continue
  const scene=await load(root+b.collision),tree=collider(scene)
  for(const [i,t] of pts.entries())for(const s of [-1,1]){
    const p=[x+dir*t,y,z],hit=tree.raycastFirst(new Ray(ship(p.map(a=>a*ft)),ship([0,s,0])),DoubleSide,0,6*ft)
    if(hit){const r=y+s*hit.distance/ft,k=+(s>0);if(s*r<s*results[i][k])results[i][k]=r}
  }
  if(o.id==='boat-gym'){
   const hit=tree.raycastFirst(new Ray(ship([338*ft,y*ft,z*ft]),ship([1,0,0])),DoubleSide,0,6*ft)
   if(hit)console.log('gym barrier',b.id,338+hit.distance/ft)
  }
  tree.geometry.dispose()
 }
 console.log(o.id,results.map(a=>a.map(v=>v.toFixed(2)).join('/')).join(' '))
}
