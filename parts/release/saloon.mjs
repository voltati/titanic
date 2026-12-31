// SPDX-License-Identifier: GPL-3.0-or-later
import {triangles} from '../../viewer/glb.mjs'
import {Box3,Vector3,Triangle} from '../../viewer/node_modules/three/build/three.module.js'
import {S} from '../../src/plain/rooms.mjs'
const root=process.argv[2], openings=[]
for(const sign of [-1,1]) for(const [a,b,h] of [[11.1,16.7,7.2],[25.9,29.1,7],[30.5,33.7,7]]){
 const y=sign*(a+b)/2, z=S.deckZ('D',482.7,y)
 openings.push(new Box3(new Vector3(478,y-(b-a)/2+.05,z+.1),new Vector3(482.85,y+(b-a)/2-.05,z+h-.1)))
}
for(const form of ['full','light','collision']){
 const hits=openings.map(()=>0)
 triangles(root+'/ship/plain-S4-D-'+form+'.glb',/.*/,t=>{
 const tri=new Triangle(...t.map(p=>new Vector3(...p).divideScalar(.3048)))
 openings.forEach((box,i)=>{if(box.intersectsTriangle(tri))hits[i]++})
 })
 console.log(form,hits)
 if(hits.some(Boolean))process.exitCode=1
}
