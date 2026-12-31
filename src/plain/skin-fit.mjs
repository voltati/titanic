// SPDX-License-Identifier: GPL-3.0-or-later
// Plate grid and XZ intersection adapted from parts/hull/work/skin/skin.mjs.
// For each plain triangle, find the maximum transverse excess over each
// overlapping plating triangle in XZ. The difference is affine on the
// clipped polygon, so the extremum occurs at a clipped vertex.
import {readFileSync as file,readdirSync as ls,writeFileSync as save} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {meshes} from '../../parts/exterior-rigging/glb.mjs'
const {build,hullY,S}=await import(pathToFileURL(resolve(process.env.SKIN_ROOT||'.','src/hull/model.mjs')))
const [plain,dir,hull='parts/hull/export',select='']=process.argv.slice(2)
const ft=.3048,bin=x=>Math.floor(x/2),tag=(x,z)=>x*128+z
function clip(P,s){
 let A=s.c
 for(const B of [s.a,s.b,s.c]){
  const u=(B[0]-A[0])*s.sgn,v=(B[2]-A[2])*s.sgn
  let L=P.at(-1),d=u*(L[2]-A[2])-v*(L[0]-A[0])
  const R=[]
  for(const Q of P){
   const f=u*(Q[2]-A[2])-v*(Q[0]-A[0])
   if((d>=0)!==(f>=0)){const t=d/(d-f);R.push(L.map((v,k)=>v+t*(Q[k]-v)))}
   if(f>=0)R.push(Q)
   L=Q;d=f
  }
  if(!R.length)return R
  P=R;A=B
 }
 return P
}
function grid(lod){
 const bins=new Map(),coll=lod==='collision'?build('coll'):null
 let ns=0,flat=0
 for(const {P,I,name} of meshes(s=>s.endsWith(coll?'-collision':'-shell'),lod,pathToFileURL(resolve(hull)+'/'))){
  const id=name.replace(/-(shell|collision)$/,'')
  let limit=I.length
  if(coll){
   const first=coll.get(id)[0]
   if(!first.name.endsWith('-shell'))continue
   limit=0
   for(const p of Object.values(first.mesh.parts))for(const i of p.idx){
    const q=P[I[limit++]]
    for(let k=0;k<3;k++)assert(Math.abs(q[k]-p.pos[i*3+k])<.00006,id)
   }
  }
  for(let n=0;n<limit;n+=3){
   ns++
   const a=P[I[n]],b=P[I[n+1]],c=P[I[n+2]],u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],t=c[2]-a[2],det=u*t-r*v
   if(Math.abs(det)<1e-12){flat++;continue}
   const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2])
   const dy=b[1]-a[1],cy=c[1]-a[1],side=Math.sign(a[1]+b[1]+c[1])||1
   const s={a,b,c,x0,x1,z0,z1,id,side,sgn:Math.sign(det),dx:(dy*t-cy*v)/det,dz:(u*cy-r*dy)/det,low:Math.min(side*a[1],side*b[1],side*c[1]),seen:0}
   for(let x=bin(x0);x<=bin(x1);x++)for(let z=bin(z0);z<=bin(z1);z++){
    const k=tag(x,z)
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(s)
   }
  }
 }
 console.log(lod,ns,'plate triangles',flat,'edge-on')
 return bins
}
// The last three coordinates carry barycentric weights through the clipping.
// At a contact, solve for the least total squared transverse displacement
// of the three corners. Coincident corners on separate faces move together.
const clearance=.022
let serial=0
function fit(f,bins){
 const bytes=file(plain+'/'+f),len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+len))
 const data=i=>{
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],T=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType]
  return new T(bytes.buffer,bytes.byteOffset+len+28+v.byteOffset,a.count*(a.type==='VEC3'?3:1))
 }
 const groups=[],points=new Map()
 for(const node of doc.nodes){
  if(node.extras?.door)continue
  assert(!node.rotation&&!node.translation)
  for(const p of doc.meshes[node.mesh].primitives){
   const pos=data(p.attributes.POSITION),norm=data(p.attributes.NORMAL),I=data(p.indices),P=[]
   for(let j=0;j<pos.length;j+=3){
    const x=pos[j]/ft,y=-pos[j+2]/ft,z=pos[j+1]/ft
    const k=x+','+y+','+z
    if(!points.has(k))points.set(k,[x,y,z,0])
    P.push(points.get(k))
   }
   groups.push({P,I,pos,norm,acc:doc.accessors[p.attributes.POSITION]})
  }
 }
 let count=0,peak=0
 for(const {P,I} of groups)for(let i=0;i<I.length;i+=3){
  const tri=[P[I[i]],P[I[i+1]],P[I[i+2]]]
  const [a,b,c]=tri
  const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2])
  const right=Math.max(a[1],b[1],c[1]),left=-Math.min(a[1],b[1],c[1])
  serial++
  let poly
  for(let x=bin(x0);x<=bin(x1);x++)for(let z=bin(z0);z<=bin(z1);z++){
   const bucket=bins.get(tag(x,z))
   if(!bucket)continue
   for(const s of bucket){
    if(s.seen===serial||s.x0>x1||s.x1<x0||s.z0>z1||s.z1<z0)continue
    s.seen=serial
    if((s.side===1?right:left)<=s.low-clearance)continue
    poly??=tri.map(([x,y,z],j)=>[x,y,z,+(j===0),+(j===1),+(j===2)])
    for(const q of clip(poly,s)){
     const gap=(q[1]-s.a[1]-s.dx*(q[0]-s.a[0])-s.dz*(q[2]-s.a[2]))*s.side+clearance
     if(gap<=0)continue
     const w=tri.map((v,j)=>Math.sign(v[1])===s.side?q[j+3]:0)
     const sum=w.reduce((n,t)=>n+t*t,0)
     if(!sum)continue
     for(let j=0;j<3;j++)tri[j][3]=Math.max(tri[j][3],gap*w[j]/sum)
    }
   }
  }
 }
 for(const v of points.values()){
  // A corner inside a sidelight has no intersecting plate.
  if(!/-(boat|A|B)-/.test(f)&&Math.abs(v[1])>1&&Math.abs(v[1])>hullY(v[0],v[2]))
   v[3]=Math.max(v[3],Math.abs(v[1])-hullY(v[0],v[2])+clearance)
  if(v[3]>0){count++;peak=Math.max(peak,v[3])}
 }
 if(!count){save(dir+'/'+f,bytes);return}
 for(const {P,I,pos,norm,acc} of groups){
  if(!P.some(v=>v[3]>0))continue
  acc.min[2]=Infinity;acc.max[2]=-Infinity
  const changed=new Set()
  for(let i=0;i<P.length;i++){
   const [x,y,z,m]=P[i],j=i*3+2
   if(m>0){pos[j]+=Math.sign(y)*m*ft;changed.add(i)}
   acc.min[2]=Math.min(acc.min[2],pos[j]);acc.max[2]=Math.max(acc.max[2],pos[j])
  }
  // Recompute normals only for faces incident on a shifted corner.
  const normals=new Map()
  for(let i=0;i<I.length;i+=3){
   const ids=[I[i],I[i+1],I[i+2]]
   if(!ids.some(j=>changed.has(j)))continue
   const edge=j=>[0,1,2].map(k=>pos[3*ids[j]+k]-pos[3*ids[0]+k])
   const [x,y,z]=edge(1),[u,v,w]=edge(2),n=[y*w-z*v,z*u-x*w,x*v-y*u]
   for(const j of ids){
    if(!normals.has(j))normals.set(j,[0,0,0])
    const a=normals.get(j)
    for(let k=0;k<3;k++)a[k]+=n[k]
   }
  }
  for(const [j,n] of normals){
   const l=Math.hypot(...n)
   if(l>1e-10)norm.set(n.map(v=>v/l),3*j)
  }
 }
 const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32)
 const out=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(20+len)])
 out.writeUInt32LE(out.length,8);out.writeUInt32LE(json.length+pad.length,12)
 save(dir+'/'+f,out)
 console.log(f,count,peak.toFixed(5))
}
for(const lod of (select||'full,collision').split(',')){
 const bins=grid(lod)
 for(const f of ls(plain).filter(f=>f.endsWith('-'+lod+'.glb')))fit(f,bins)
}
