// SPDX-License-Identifier: GPL-3.0-or-later
import {load} from '../../../viewer/world.ts'
import {World,ship,collider} from '../../../viewer/physics.ts'
import {makeShip} from '../../lib/ship.js'
import {Vector3,Raycaster,DoubleSide} from '../../../viewer/node_modules/three/build/three.module.js'
import fs from 'node:fs'
const S=makeShip(JSON.parse(fs.readFileSync('records/datum.json')),JSON.parse(fs.readFileSync('records/exterior-hull-offsets.json'))),ft=.3048
process.chdir('viewer')
const points=[[343,28],[344,28],[385,-44],[385,-43],[409,-43],[407,-40],[211,-34],[211,-33]].map(([x,y])=>[x+.375,y+.375])
for(const dir of ['20261231-021511/joined-wOHLeZ','lift05-FmAq/joined-YGeBls']){
 const D='../../parts/release/work/'+dir+'/public/',m=JSON.parse(fs.readFileSync('public/'+D+'ship-manifest.json')),cache=new Map()
 console.log(dir)
 for(const [x,y] of points){
  const pt=ship([x*ft,y*ft,S.deckZ(x>300?'boat':'A',x,y)*ft]),w=new World(),groups=[]
  for(const z of m.zones){
   if(![pt.x,-pt.z,pt.y].every((v,i)=>z.bounds[0][i]<=v+(i===2?3:.1)&&z.bounds[1][i]>=v-.6))continue
   if(!cache.has(z.id))cache.set(z.id,[await load(D+z.collision),await load(D+z.full)])
   const [c,f]=cache.get(z.id);w.solids.add(collider(c));groups.push([z.id,f])
  }
  const fl=w.floor(pt,.3,.4),h=w.clearance(pt.clone().setY(fl)),hits=[]
  for(const [id,f] of groups){
   f.updateMatrixWorld(true);f.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())m.side=DoubleSide})
   const rc=new Raycaster(pt.clone().setY(pt.y-.4),new Vector3(0,1,0),0,3.8)
   for(const hit of rc.intersectObject(f,true)){
    const o=hit.object,lev=hit.point.y-pt.y
    if(Math.abs(lev)<.08||Math.abs(lev-h)<.28||Math.abs(lev-(fl-pt.y))<.24)hits.push([id,o.userData.label||o.name,+lev.toFixed(3)])
   }
  }
  console.log(x,y,'floor delta',+(fl-pt.y).toFixed(4),'clear',+h.toFixed(4),JSON.stringify(hits.slice(0,8)))
 }
}
