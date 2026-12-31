// SPDX-License-Identifier: GPL-3.0-or-later
import {J,ROOT} from './rooms.mjs'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {Box3,Vector3 as V,Triangle,Ray,DoubleSide,MeshBasicMaterial} from '../../viewer/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../viewer/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {collider,ship,coords} from '../../viewer/physics.ts'
const base=process.env.SHIP_OUT||ROOT+'parts/plain/check/snapshot/public'
const {zones,places}=JSON.parse(readFileSync(base+'/ship-manifest.json'))
const details=zones.filter(z=>!['plain','hull'].includes(z.source)),plain=zones.filter(z=>z.source==='plain')
const box=z=>new Box3().setFromPoints(z.bounds.map(ship)),bounds=details.map(box)
const loader=new GLTFLoader().register(()=>({name:'collisionOnly',loadMaterial:()=>Promise.resolve(new MeshBasicMaterial())}))
const load=async file=>(await loader.parseAsync(Uint8Array.from(readFileSync(base+'/'+file)).buffer,'')).scene
const save=(name,rows)=>writeFileSync(ROOT+'parts/plain/'+name+'.csv',rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
const solids=[]
for(const z of [...plain,...details]){
 if(!bounds.some(b=>b.intersectsBox(box(z))))continue
 const tree=collider(await load(z.collision))
 solids.push({id:z.id,plain:z.source==='plain',tree,bb:tree.getBoundingBox(new Box3())})
}
const pts=new Map()
function point(src,p){
 const v=ship(p)
 if(bounds.some(b=>b.distanceToPoint(v)<.2))pts.set(p.map(n=>n.toFixed(3)).join(','),{src,v})
}
for(const [d,n,x,y,h] of places)point(n,[x,y,h])
for(const f of ['viewer/ship-route.json','parts/stair/route-corridor.json',...readdirSync(ROOT+'parts/ddeck').filter(f=>/^route-.*json$/.test(f)).map(f=>'parts/ddeck/'+f)])for(const p of J(f))point(f,p)
const hits=[]
for(const {src,v} of pts.values())for(const h of [.4,1,1.7])for(let i=0;i<72;i++){
 const a=i*Math.PI/36,r=new Ray(v.clone().add(new V(0,h,0)),new V(Math.cos(a),0,-Math.sin(a)))
 let before,own
 for(const s of solids){
  if(!r.intersectsBox(s.bb))continue
  const p=s.tree.raycastFirst(r,DoubleSide)
  if(!p)continue
  const hit={id:s.id,d:p.distance,p:p.point}
  if(s.plain){if(!before||before.d>hit.d)before=hit}
  else if(!own||own.d>hit.d)own=hit
 }
 if(before&&own&&before.d+.001<own.d)hits.push([src,...coords(v),h,i*5,before.id,before.d,...coords(before.p),own.id,own.d])
}
save('ray-hits',[['source','x','y','z','height','degrees','plain','distance','hit_x','hit_y','hit_z','detail','detail_distance'],...hits.sort((a,b)=>a[7]-b[7]).map(r=>r.map(n=>typeof n==='number'?+n.toFixed(4):n))])
console.log('Walk points',pts.size,'rays',pts.size*216,'earlier hits',hits.length)
const grid=new Map(),tri=new Triangle(),bb=new Box3(),n=new V()
const index=(x,y,z)=>x*1000000+y*1000+z
function cells(b,fn){
 const a=b.min,c=b.max
 for(let x=Math.floor(a.x);x<=c.x;x++)for(let y=Math.floor(a.y);y<=c.y;y++)for(let z=Math.floor(a.z);z<=c.z;z++)fn(index(x,y,z))
}
async function scan(z,fn){
 const g=await load(z.full)
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh)return
  const {index:ix,attributes:{position:p}}=o.geometry
  const pt=(i,v)=>v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld)
  for(let i=0;i<(ix?.count??p.count);i+=3){
   pt(i,tri.a);pt(i+1,tri.b);pt(i+2,tri.c)
   bb.setFromPoints([tri.a,tri.b,tri.c])
   if(!bounds.some(b=>b.intersectsBox(bb)))continue
   tri.getNormal(n)
   if(n.lengthSq()>.9)fn(o.name)
  }
 })
}
for(const z of plain)if(bounds.some(b=>b.intersectsBox(box(z))))await scan(z,name=>{
 const t={name,id:z.id,t:tri.clone(),n:n.clone(),b:bb.clone().expandByScalar(.005)}
 cells(t.b,k=>{if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)})
})
function clip(P,f){
 const Q=[]
 for(let i=0;i<P.length;i++){
  const a=P[i],b=P[(i+1)%P.length],u=f(a),v=f(b)
  if(u>=0)Q.push(a)
  if((u<0)!==(v<0))Q.push(a.clone().lerp(b,u/(u-v)))
 }
 return Q
}
const overlaps=new Map()
let seq=0
for(const z of details)await scan(z,name=>{
 seq++
 cells(bb,k=>{
  const list=grid.get(k)
  if(!list)return
  for(const s of list){
   if(s.seq===seq)continue
   s.seq=seq
   if(!bb.intersectsBox(s.b)||s.n.dot(n)<.999)continue
   const {a,b,c}=s.t,dist=p=>s.n.dot(p)-s.n.dot(a)
   let P=[tri.a,tri.b,tri.c]
   if(P.every(p=>dist(p)>.005)||P.every(p=>dist(p)<-.005))continue
   P=clip(clip(P,p=>.005-dist(p)),p=>.005+dist(p))
   for(const [u,v] of [[a,b],[b,c],[c,a]]){
    const norm=s.n.clone().cross(v.clone().sub(u))
    P=clip(P,p=>norm.dot(p)-norm.dot(u))
    if(P.length<3)break
   }
   if(P.length<3)continue
   let area=0
   for(let i=2;i<P.length;i++)area+=Math.abs(P[i-1].clone().sub(P[0]).cross(P[i].clone().sub(P[0])).dot(s.n))/2
   if(area<1e-8)continue
   const label=[s.id,s.name,z.id,name],key=JSON.stringify(label)
   if(!overlaps.has(key))overlaps.set(key,{label,area:0,b:new Box3(),largest:0})
   const r=overlaps.get(key)
   r.area+=area;r.largest=Math.max(r.largest,area)
   for(const p of P)r.b.expandByPoint(p)
  }
 })
})
const conflicts=[...overlaps.values()].filter(r=>r.area>.05).sort((a,b)=>b.area-a.area)
save('face-hits',[['plain','mesh','detail','face','total_m2','largest_pair_m2','x_min','x_max','y_min','y_max','z_min','z_max'],...conflicts.map(({label,area,largest,b:{min:a,max:b}})=>[...label,...[area,largest,a.x,b.x,-b.z,-a.z,a.y,b.y].map(v=>v.toFixed(5))])])
console.log('Same-facing pairs by mesh over 0.05 square metres',conflicts.length)
