// SPDX-License-Identifier: GPL-3.0-or-later
// Orthographic samples through each reading-room aperture. Ignore transparent exterior glazing.
// Each count is a line of sight that reaches the exterior window, not a measure of brightness.
import {triangles,parse,walk} from '../../viewer/glb.mjs'
import {makeShip} from '../lib/ship.js'
import {readFileSync as read} from 'node:fs'
const root='parts/adeck/'+(process.env.ADECK_SNAPSHOT||'snapshot')+'/public/',json=p=>JSON.parse(read(p)),S=makeShip(json('records/datum.json'),json('records/exterior-hull-offsets.json'))
const openings=json('records/openings.json').openings.filter(o=>o.id.startsWith('A-reading-win-'))
const N=35,eps=.0001
const rays=openings.map(o=>{
 const x=o.x_ft,y=o.y_ft
 const a=o.wall==='across'?-Math.PI/2:o.wall==='slanted'?Math.atan((x-397.95)/11.45):0
 return {x,y,u:Math.cos(a),v:Math.sin(a),w:o.width_ft,id:o.id,m:new Uint8Array(N*N)}
})
const zones=json(root+'room.json').zones.filter(z=>/^(adeck-reading|(?:plain|hull)-S[34]-A)$/.test(z.id))
if(!zones.some(q=>q.id==='adeck-reading'))throw Error('Detailed reading room absent')
for(const q of zones){
 const bit=q.id.startsWith('hull')?4:q.id.startsWith('plain')?2:1
 const path=root+q.full
 function opaque(use){
 if(bit!==4)return triangles(path,/.*/,use)
 const {json:j,bin:b}=parse(path)
 const reader=i=>{
  const a=j.accessors[i],v=j.bufferViews[a.bufferView],offset=(a.byteOffset||0)+(v.byteOffset||0),size=({5121:1,5123:2,5125:4,5126:4})[a.componentType]
  return (k,c=0)=>{const at=offset+(v.byteStride||size*(a.type==='VEC3'?3:1))*k+size*c;return a.componentType===5126?b.readFloatLE(at):b.readUIntLE(at,size)}
 }
 walk(j,(n,m)=>{
 if(n.mesh==null)return
 for(const p of j.meshes[n.mesh].primitives){
 if(j.materials[p.material]?.alphaMode==='BLEND')continue
 const pos=reader(p.attributes.POSITION),ix=p.indices==null?k=>k:reader(p.indices)
 const end=j.accessors[p.indices??p.attributes.POSITION].count
 for(let k=0;k<end;k+=3)use([0,1,2].map(d=>{
 const i=ix(k+d),a=pos(i),b=pos(i,1),c=pos(i,2),v=r=>m[r]*a+m[4+r]*b+m[8+r]*c+m[12+r]
 return [v(0),-v(2),v(1)]
 }))
 }
 })
 }
 opaque(t=>{
 const p=t.map(a=>a.map(v=>v/.3048))
 if(p.every(v=>v[0]>410)||p.every(v=>v[0]<369)||p.every(v=>v[1]>-13)||p.every(v=>v[1]<-33))return
 const P=p.map(([x,y,z])=>[x,y,z-S.deckZ('A',x,y)])
 for(const r of rays){
 const T=P.map(([x,y,z])=>[((x-r.x)*r.u+(y-r.y)*r.v)/r.w+.5,(z-3.45)/5.65,(y-r.y)*r.u-(x-r.x)*r.v])
 if(T.every(x=>x[0]>1)||T.every(x=>x[0]<0)||T.every(x=>x[2]>1.55)||T.every(x=>x[2]<-.9))continue
 const [[a,b,c],[d,e,f],[g,h,l]]=T,det=(d-a)*(h-b)-(e-b)*(g-a)
 if(Math.abs(det)<1e-10)continue
 for(let i=Math.max(0,Math.floor(Math.min(a,d,g)*N));i<Math.min(N,Math.ceil(Math.max(a,d,g)*N));i++)
 for(let j=Math.max(0,Math.floor(Math.min(b,e,h)*N));j<Math.min(N,Math.ceil(Math.max(b,e,h)*N));j++){
 const x=(i+.5)/N-a,y=(j+.5)/N-b,u=(x*(h-b)-y*(g-a))/det,v=(y*(d-a)-x*(e-b))/det
 if(u< -eps||v< -eps||u+v>1+eps)continue
 const depth=c+(f-c)*u+(l-c)*v
 if(depth>=-.9&&depth<=1.55)r.m[i*N+j]|=bit
 }
 }
 })
}
for(const r of rays){
 const count=fn=>r.m.filter(fn).length
 const n=count(v=>v===0)
 console.log(r.id,n,'of',N*N,'clear. Blocked by plain',count(v=>v&2),'inner',count(v=>v&1),'hull',count(v=>v&4))
 if(n===0||count(v=>v&2))process.exitCode=1
}
