// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,writeFileSync} from 'node:fs'
import {ROOT,J} from './rooms.mjs'
import {Box3,Vector3,MeshBasicMaterial,Triangle} from '../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const root=process.env.SHIP_OUT||ROOT+'parts/plain/check/snapshot/public'
const {zones}=JSON.parse(readFileSync(root+'/ship-manifest.json'))
const detailed=zones.filter(z=>!['plain','hull'].includes(z.source))
const loader=new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const b=z=>new Box3().setFromPoints(z.bounds.map(([x,y,h])=>new Vector3(x,h,-y)))
const records=new Set(Object.values(J('src/plain/detailed.json')).flat().map(x=>x.by))
const rows=[['plain','file','node','detail','footprint','x_min_m','x_max_m','y_min_m','y_max_m','z_min_m','z_max_m','triangles_in_box']]
const counts={},seen=new Set()
let nodes=0
for(const z of zones.filter(z=>z.source==='plain'))for(const k of ['full','light','collision']){
 const g=(await loader.parseAsync(Uint8Array.from(readFileSync(root+'/'+z[k])).buffer,'')).scene
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh)return
  nodes++
  const bb=new Box3().setFromObject(o,true),geo=o.geometry,idx=geo.index,pos=geo.attributes.position
  const tri=new Triangle(),pt=(i,v)=>v.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(o.matrixWorld)
  for(const d of detailed){
   const box=b(d)
   if(!box.intersectsBox(bb))continue
   const {min:a,max:c}=bb.clone().intersect(box)
   let n=0
   for(let i=0;i<(idx?.count??pos.count);i+=3){
    pt(i,tri.a);pt(i+1,tri.b);pt(i+2,tri.c)
    if(box.intersectsTriangle(tri))n++
   }
   const owner=d.id.split('-seats-')[0]
   rows.push([z.id,k,o.name,d.id,records.has(owner)?owner===d.id?'record':'seat group':'missing',...[a.x,c.x,-c.z,-a.z,a.y,c.y].map(v=>v.toFixed(4)),n])
   if(n){seen.add(z.id+' '+d.id);counts[d.id]=(counts[d.id]||0)+1}
  }
 })
}
writeFileSync(ROOT+'parts/plain/overlaps.csv',rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
console.log({nodes,detail:detailed.length,intersections:rows.length-1,zonePairs:seen.size,counts})
