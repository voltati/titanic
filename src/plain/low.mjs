// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {S,J,KEY} from './rooms.mjs'
import {ship,collider} from '../../viewer/physics.ts'
import {Ray,Vector3,DoubleSide,Box3,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
const joined=await joinedModel(),loader=new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const probes=['G','O','T'].flatMap(d=>J('parts/plain/check/joined-'+d+'.json').lowList.map(([id,x,y])=>{
 x=Math.floor(x*4)/4+.125;y=Math.floor(y*4)/4+.125
 return {id,x,y,p:ship([x*.3048,y*.3048,S.deckZ(KEY[d],x,y)*.3048+.01])}
}))
for(const z of joined.zones){
 const g=(await loader.parseAsync(Uint8Array.from(readFileSync(joined.root+'/'+z.collision)).buffer,'')).scene
 g.updateMatrixWorld()
 const box=new Box3().setFromObject(g),test=probes.filter(t=>box.distanceToPoint(t.p)<1.8)
 if(!test.length)continue
 const tree=collider(g)
 for(const t of test){
 const h=tree.raycastFirst(new Ray(t.p,new Vector3(0,1,0)),DoubleSide)
 if(h&&h.distance<(t.dist??1.8)){t.dist=h.distance;t.owner=z.id}
 }
}
for(const id of new Set(probes.map(p=>p.owner))){
const a=probes.filter(t=>t.owner===id)
console.log(id,a.length,a.slice(0,3).map(t=>[t.id,t.x,t.y]))
}
