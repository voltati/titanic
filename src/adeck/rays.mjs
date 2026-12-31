// SPDX-License-Identifier: GPL-3.0-or-later
import {parse,walk} from '../../viewer/glb.mjs'
import {Vector3 as V, Ray, Matrix4} from '../../viewer/node_modules/three/build/three.module.js'
import {readFileSync as read} from 'node:fs'
const root='parts/adeck/snapshot/public/'
const f=JSON.parse(read('parts/adeck/lounge-cam.json')),q=k=>f['r.'+k]*Math.PI/180
const [h,p,r]=['h','pitch','roll'].map(q),c=Math.cos,s=Math.sin
const Y=new V(-c(h)*c(p),-s(h)*c(p),s(p)),U=new V(c(h)*s(p),s(h)*s(p),c(p)),R=new V(-s(h),c(h),0)
const rays=[[925,477],[938,516],[954,536],[867,379],[955,612],[951,525]].map(([x,y])=>{
const a=(x*4903/1500-f['r.cx'])/f['r.f'],b=(f['r.cy']-y*4903/1500)/f['r.f']
return {x,y,list:[],ray:new Ray(new V(f['r.x'],f['r.y'],87.80863),Y.clone().addScaledVector(U,b*c(r)+a*s(r)).addScaledVector(R,a*c(r)-b*s(r)).normalize())}})
for(const z of JSON.parse(read(root+'room.json')).zones){
 if(!/S4|^adeck-lounge$/.test(z.id))continue
 const {json:j,bin:b}=parse(root+z.full)
 const buf=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],T=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[a.componentType];return new T(b.buffer,b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))}
 walk(j,(n,m)=>{
 if(n.mesh==null)return
 for(const pr of j.meshes[n.mesh].primitives){
 const xyz=buf(pr.attributes.POSITION),idx=buf(pr.indices),mat=new Matrix4().fromArray(m),vs=[]
 for(let i=0;i<xyz.length;i+=3){const v=new V().fromArray(xyz,i).applyMatrix4(mat);vs.push(new V(v.x,-v.z,v.y).multiplyScalar(1/.3048))}
 const t=new V()
 for(let i=0;i<idx.length;i+=3){
 const a=vs[idx[i]],b=vs[idx[i+1]],c=vs[idx[i+2]]
 if(Math.max(a.x,b.x,c.x)<442||Math.min(a.y,b.y,c.y)>-9)continue
 for(const {list,ray} of rays)if(ray.intersectTriangle(a,b,c,false,t))list.push([+t.x.toFixed(3),+t.y.toFixed(3),+t.z.toFixed(3),n.name])
 }
 }
 })
}
for(const {x,y,list} of rays)console.log(x,y,list.sort((a,b)=>a[0]-b[0]).slice(0,4))
