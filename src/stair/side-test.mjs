// SPDX-License-Identifier: GPL-3.0-or-later
import {load} from '../../viewer/world.ts'
import {ship,collider} from '../../viewer/physics.ts'
import {Ray,DoubleSide} from '../../viewer/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const root='../../parts/stair/joinE/public/',m=JSON.parse(fs.readFileSync('../parts/stair/joinE/public/ship-manifest.json')),ft=.3048
for(const b of m.zones){
 if([295.55,0,84].some((v,i)=>v*ft+(i===1?8:2)<b.bounds[0][i]||v*ft-(i===1?8:2)>b.bounds[1][i]))continue
 const scene=await load(root+b.collision),tree=collider(scene)
 for(const s of [-1,1]){
  const hits=[]
  for(let i=0;i<16;i++){
   const x=294+i*.2,r=(p,n,d)=>tree.raycast(new Ray(ship(p.map(a=>a*ft)),ship(n)),DoubleSide,0,d*ft).map(h=>(h.distance/ft))
   const walls=[...new Set(r([x,s*16,87],[0,s,0],6).map(t=>(t+16).toFixed(2)))]
   const floors=[17.5,18.75,19.25,20.5].map(y=>r([x,y*s,87],[0,0,-1],4).map(t=>(87-t).toFixed(2))[0]||'-')
   if(walls.length||floors.some(f=>f!=='-'))hits.push([x,walls.join(','),floors.join('/')].join(' '))
  }
  if(hits.length)console.log(b.id,s,hits.join(' | '))
 }
 tree.geometry.dispose()
}
