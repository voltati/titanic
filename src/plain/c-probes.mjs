// SPDX-License-Identifier: GPL-3.0-or-later
// Recheck the original one-foot samples at their unrounded grid centres.
import {ROOT,S,J} from './rooms.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import {ship,collider} from '../../viewer/physics.ts'
import {Ray,Vector3,DoubleSide,Box3,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const root=ROOT+'parts/plain/check/snapshot/public/',ft=.3048
const original=J('parts/exterior-ends/row42/joined-C.json')
const loader=new GLTFLoader().register(()=>({name:'noTexture',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const rows=[...original.lowList,...original.gapList].map(([id,x,y,z])=>{
 x=Math.floor(x)+.375;y=Math.floor(y)+.375
 const p=ship([x*ft,y*ft,S.deckZ('C',x,y)*ft]),floor=z===undefined
 const ray=new Ray(p.clone().add(new Vector3(0,floor?.3:.01,0)),new Vector3(0,floor?-1:1,0))
 return {id,x,y,z,ray,floor,best:Infinity,zone:'none',part:'',kind:floor?'floor':z===null?'sky':'low'}
})
for(const z of JSON.parse(readFileSync(root+'ship-manifest.json')).zones){
 const b=readFileSync(root+z.collision),scene=(await loader.parseAsync(Uint8Array.from(b).buffer,'')).scene
 scene.updateMatrixWorld()
 scene.traverse(m=>{
  if(!m.isMesh)return
  const box=new Box3().setFromObject(m);let tree
  for(const r of rows){
   if(r.kind==='sky'||!r.ray.intersectsBox(box))continue
   tree??=collider(m)
   for(const hit of tree.raycast(r.ray,DoubleSide,0,r.floor?1:2)){
    if(hit.distance>=r.best||r.floor&&hit.face.normal.y<=.7)continue
    r.best=hit.distance;r.zone=z.id;r.part=m.name
   }
  }
 })
}
const grouped={},lines=['type,space,x_ft,y_ft,original_m,zone,node,current_m']
for(const r of rows){
 const v=r.floor?.3-r.best:r.best+.01
 const key=[r.kind,r.id,r.zone,r.part].join(' ')
 const a=grouped[key]??=[0,999,0,100,-100];a[0]++;a[1]=Math.min(a[1],r.x);a[2]=Math.max(a[2],r.x);a[3]=Math.min(a[3],r.y);a[4]=Math.max(a[4],r.y)
 lines.push([r.kind,r.id,r.x,r.y,r.z,r.zone,r.part,Number.isFinite(v)?v.toFixed(3):''].join(','))
}
writeFileSync(ROOT+'parts/plain/check/C-probes.csv',lines.join('\n')+'\n')
for(const [k,v] of Object.entries(grouped))console.log(k,...v)
