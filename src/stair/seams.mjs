// SPDX-License-Identifier: GPL-3.0-or-later
import {load} from '../../viewer/world.ts'
import {ship,collider} from '../../viewer/physics.ts'
import {Ray,DoubleSide} from '../../viewer/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const root='../../parts/stair/join/public/',m=JSON.parse(fs.readFileSync('../parts/stair/join/public/ship-manifest.json')),ft=.3048,dat=JSON.parse(fs.readFileSync('../records/datum.json'))
const z=(d,x,y)=>dat.decks_amidships[d].z_side_ft+dat.sheer.k.CBA.fwd*((x-426)/425)**2+.25*(1-(y/46)**2)
const cast=(tree,p,n,d=4)=>tree.raycastFirst(new Ray(ship(p.map(a=>a*ft)),ship(n)),DoubleSide,0,d*ft)?.distance/ft
for(const d of ['boat','A','B','C']){
 const h=await load(root+'ship/hull-S3-'+d+'-full.glb');h.updateMatrixWorld(true)
 const tree=collider(h)
 const xx=[]
 for(let y=-7;y<=7;y+=.5){const x=330+cast(tree,[330,y,z(d,330,y)+4],[1,0,0],14);xx.push(Number(x.toFixed(2)))}
 console.log(d,'X hull at +4ft, Y -7 to +7 step .5',xx.join(' '))
 if(d!=='boat'&&d!=='A')continue
 const hull=collider(await load(root+'ship/hull-S3-'+d+'-collision.glb')),s=collider(await load('../../export/stair-'+d+'-collision.glb'))
 for(const o of JSON.parse(fs.readFileSync('../records/openings.json')).openings){
  if(o.owner!=='stair'||o.deck!==d||o.kind!=='door'||!/outer|side-/.test(o.id))continue
  const x=(o.x_ft[0]+o.x_ft[1])/2,y=(o.y_ft[0]+o.y_ft[1])/2,u=o.wall_plane==='x'?1:0,v=u?0:Math.sign(y)
  const heights=[-.3,.01,.3,.59,.65,1.3].map(t=>{const X=x+t*u,Y=y+t*v;return [s,hull].map(T=>Math.round((1-cast(T,[X,Y,z(d,X,Y)+1],[0,0,-1]))*304.8)).join('/')})
  console.log(o.id,'mm stair/hull relative to local datum',heights.join(' '))
 }
}
