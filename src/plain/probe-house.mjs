// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync} from 'node:fs'
import {S} from './rooms.mjs'
import {obstacles} from './obstacles.mjs'
import {collider} from '../../viewer/physics.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
const root=process.env.SHIP_OUT||'parts/plain/check/snapshot/public'
const {zones}=JSON.parse(readFileSync(root+'/ship-manifest.json'))
for(const z of zones){
 const f=root+'/'+z.collision
 const scene=(await new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())})).parseAsync(Uint8Array.from(readFileSync(f)).buffer,'')).scene
 const segments=new Set()
 obstacles(collider(scene).geometry,(x,y)=>S.deckZ('boat',x,y),(a,b)=>{
   for(const [x,y] of [[344.05,28.6],[488.5,18.65],[492.9,18.4]]){
    const dx=b[0]-a[0],dy=b[1]-a[1]
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)))
    if(Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<2)segments.add([...a,...b].map(n=>n.toFixed(2)).join(' '))
   }
 })
 if(segments.size)console.log(f,segments.size,[...segments].slice(0,30))
}
