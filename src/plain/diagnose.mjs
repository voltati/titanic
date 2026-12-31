// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {S,J,ROOT} from './rooms.mjs'
import {World,collider,ship,coords} from '../../viewer/physics.ts'
import {Door} from '../../viewer/zones.ts'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Line3,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
const ft=.3048,joined=await joinedModel(),world=new World()
world.solids.add(joined.solid)
const pos=p=>coords(p).map(v=>+(v/ft).toFixed(2))
const probes=[]
for(const d of 'EFG')for(const s of J('parts/plain/check/joined-stairs-'+d+'.json')){
 for(const [k,D] of [['up',d],['down',s.to]]){
 const m=s[k].match(/X ([-.\d]+) Y ([-.\d]+), ([-.\d]+) ft/)
 if(!m)continue
 const [,x,y,z]=m.map(Number)
 const p=ship([x*ft,y*ft,(S.deckZ(D,x,y)+z)*ft])
 probes.push({id:s.id+k,p,near:[]})
 }}
const load=async file=>(await new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())})).parseAsync(Uint8Array.from(readFileSync(joined.root+'/'+file)).buffer,'')).scene
for(const z of joined.zones)if(z.source==='plain'&&['D','G'].includes(z.deck)){
 const scene=await load(z.full)
 scene.updateMatrixWorld()
 scene.traverse(o=>{if(!o.userData.door)return
 const d=new Door(o,world)
 if(!d.leads)for(const l of [-.6,.6]){
 const p=d.sill.clone().addScaledVector(d.through,l)
 console.log(o.name,pos(d.sill),pos(p),'floor delta ft',((world.floor(p,.3,5)-p.y)/ft).toFixed(2))
 }
 })
}
for(const z of joined.zones){
 const g=await load(z.collision)
 g.updateMatrixWorld()
 g.traverse(o=>{
 if(!o.isMesh)return
 const b=new Box3().setFromObject(o),hits=probes.filter(({p})=>b.distanceToPoint(p)<2.1)
 if(!hits.length)return
 const tree=collider(o)
 for(const {p,near} of hits){
 const a=p.clone(),c=p.clone();a.y+=.476;c.y+=1.555
 const axis=new Line3(a,c),box=new Box3(a,c).expandByScalar(.35)
 let best=.35,point,tri
 tree.shapecast({intersectsBounds:b=>b.intersectsBox(box),intersectsTriangle:t=>{
 const q=new Vector3(),d=t.closestPointToSegment(axis,q,new Vector3())
 if(d<best){best=d;point=pos(q);tri=[t.a,t.b,t.c].map(pos)}
 }})
 if(point)near.push([z.id,o.name,+best.toFixed(3),point,tri])
 }
 })
}
for(const {id,p,near} of probes)console.log(id,pos(p),JSON.stringify(near))
