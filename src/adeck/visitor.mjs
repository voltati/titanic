// SPDX-License-Identifier: GPL-3.0-or-later
// Run through tools/bk --run. Normal visitor detail selection with the same private
// join used for physics and the local grids used by the stills. No shotDetail flag.
import {open} from '../../viewer/browser.mjs'
import {makeShip} from '../lib/ship.js'
import {readFileSync as read,existsSync,writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
const json=f=>JSON.parse(read(f)),root='parts/adeck/snapshot/public/'
const ship=makeShip(json('records/datum.json'),json('records/exterior-hull-offsets.json'))
const m=json(root+'ship-manifest.json'), local=new Map(json(root+'lit.json').zones.map(z=>[z.id,z]))
for (const z of m.zones) {
 for (const key of ['full','light','collision']) {
   const path=root+z[key]
   if(!existsSync(path))throw Error(path)
   z[key]='@/'+path
 }
 if(local.has(z.id))z.probe=local.get(z.id).probe
}
const poses=[
 ['corridor aft',343,13.25,411,13.25],['corridor forward',408,13.25,343,13.25],
 ['reading door',394.25,13.4,394.25,0],['reading inside',394.25,7,398,-25],
 ['recess',388,-16.2,380,-18],['reading bow',398.9,-26,398,2],
 ['lounge entrance',416,10.5,435,10],['lounge centre',432,-6.2,431,21],
 ['lounge aft',462,-13.4,417,-13.4]
].map(([label,x,y,a,b])=>[label,x*.3048,y*.3048,ship.deckZ('A',x,y)*.3048,Math.atan2(x-a,b-y)])
const files={'/adeck-visitor.json':JSON.stringify(m)}
const b=await open({width:960,height:540,extra:{build:'../parts/adeck/visitor-build',folder:resolve('.'),files}})
try {
 await b.go('?data=adeck-visitor')
 await b.page.evaluate(()=>document.getElementById('aboard').click())
 const results=[]
 for (const pose of poses){
  const r=await b.page.evaluate(async ([label,x,y,z,yaw])=>{
   const {world,state,zones,T,stats}=window.app
   state.ready=false
   world.teleport(new T.Vector3(x,z,-y))
   state.yaw=yaw
   state.pitch=0
   await zones.settle(world.feet)
   state.ready=true
   for(let i=0;i<9;i++)await new Promise(requestAnimationFrame)
   return {label,calls:stats.calls,triangles:stats.triangles,current:zones.current?.id,
     feet:world.feet.toArray(),modes:[...zones.active].filter(([id,e])=>e.root.visible).map(([id,e])=>id+'/'+e.mode)}
  },pose)
  console.log(r.label,r.current,r.calls,r.triangles)
  results.push(r)
 }
 write('parts/adeck/visitor.json',JSON.stringify({results,problems:b.problems},null,1))
 if(b.problems.length)throw Error(b.problems.slice(0,2).join('\n'))
} finally {await b.close()}
