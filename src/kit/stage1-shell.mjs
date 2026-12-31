// SPDX-License-Identifier: GPL-3.0-or-later
// Run from ROOT, one deck at a time. Read only, CSV on stdout.
// Archived JSON coordinates are the proposals, including the original sidelight y.
import fs from 'node:fs'
import {S,hullY,BX} from '../../parts/release/work/20261231-021511/src/hull/model.mjs'
import {Room} from './room.mjs'
const F='parts/release/work/20261231-021511',K='parts/kit'
const ft=.3048,cache=new Map()
function read(file){
 const b=fs.readFileSync(file),l=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+l))
 function acc(i){
  const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=28+l+v.byteOffset+(a.byteOffset||0)
  if(v.byteStride)throw Error('interleaved')
  return a.componentType===5126?new Float32Array(b.buffer,b.byteOffset+o,a.count*3):
    a.componentType===5123?new Uint16Array(b.buffer,b.byteOffset+o,a.count):new Uint32Array(b.buffer,b.byteOffset+o,a.count)
 }
 return j.nodes.map(n=>({...n,pr:j.meshes[n.mesh].primitives.map(p=>[acc(p.attributes.POSITION),acc(p.indices)])}))
}
function part(id,lod){
 const k=id+'-'+lod
 if(!cache.has(k)){
  const [m]=read(K+'/glb/'+k+'.glb')
  if(m.rotation||m.translation||m.scale)throw Error(k)
  cache.set(k,m.pr)
 }
 return cache.get(k)
}
// Independent export check at the worst vertex or edge sample. Skip holes.
let last='',shell
function plate(d,x,y,z){
 const key='S'+BX.findIndex((a,k)=>a<=x&&x<BX[k+1])+'-'+d
 if(last!==key){
  shell=read(F+'/export/hull/hull-'+key+'-full.glb').find(m=>m.name.endsWith('-shell'))
  last=key
 }
 let best=-Infinity
 for(const [p,idx] of shell.pr)for(let k=0;k<idx.length;k+=3){
  const a=3*idx[k],b=3*idx[k+1],c=3*idx[k+2],dx=x*ft-p[a],dz=z*ft-p[a+1]
  const u=p[b]-p[a],v=p[b+1]-p[a+1],s=p[c]-p[a],t=p[c+1]-p[a+1],det=u*t-v*s
  if(Math.abs(det)<1e-12)continue
  const i=(dx*t-dz*s)/det,j=(dz*u-dx*v)/det
  if(i>=-1e-6&&j>=-1e-6&&i+j<1.000001)best=Math.max(best,-Math.sign(y)*(p[a+2]*(1-i-j)+p[b+2]*i+p[c+2]*j)/ft)
 }
 return best>0?(Math.abs(y)-best).toFixed(5):'no face'
}
function inspect(d,id,index,partName,lod,pr,xyz,angle=0){
 let max=-Infinity,n=0,bad=0,X,Y,Z
 function test(x,y,z){
  const delta=Math.max(Math.abs(y)-hullY(x,z),x-S.sternX(z),S.stemX(z)-x)
  if(delta>max){max=delta;X=x;Y=y;Z=z}
  n++
  if(delta>.0002)bad++
 }
 for(const [p] of pr)for(let i=0;i<p.length;i+=3)test(...xyz(p[i]/ft,-p[i+2]/ft,p[i+1]/ft))
 if(max>-.6)for(const [p,idx] of pr)for(let k=0;k<idx.length;k++){
  const a=3*idx[k],b=3*idx[k%3===2?k-2:k+1]
  if(a>b)continue
  const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2],l=Math.ceil(Math.sqrt(u*u+v*v+w*w)/ft/.15)
  for(let i=1;i<l;i++)test(...xyz((p[a]+u*i/l)/ft,-(p[a+2]+w*i/l)/ft,(p[a+1]+v*i/l)/ft))
 }
 if(!Number.isFinite(max))throw Error(id+' '+partName)
 const glb=max>-.25?plate(d,X,Y,Z):''
 return [id,index,partName,lod,angle,n,bad,...[max,X,Y,Z].map(x=>x.toFixed(5)),glb]
}
console.log('room,index,part,lod,swing_deg,points,outside,max_ft,x_ft,y_ft,z_ft,export_at_peak_ft')
const deck=process.argv[2]
if(deck==='samples'){
 for(const name of ['c15','c9alley','b54','f286','e438','e86','c74'])for(const lod of ['full','light']){
  for(const [i,m] of read(K+'/view/dist/kit-'+name+'-'+lod+'.glb').entries()){
   if(!m.extras?.part)continue
   const [x,y,z,w]=m.rotation||[0,0,0,1],t=m.translation||[0,0,0]
   const xyz=(a,c,b)=>{
    c=-c
    const u=2*(y*c-z*b),v=2*(z*a-x*c),s=2*(x*b-y*a)
    return [t[0]/ft+a+w*u+y*s-z*v,-(t[2]/ft+c+w*s+x*v-y*u),t[1]/ft+b+w*v+z*u-x*s]
   }
   console.log(inspect(name[0].toUpperCase(),name,i,m.extras.part,lod,m.pr,xyz).join(','))
  }
 }
}else{
 const R=new Room('',deck); R.z=(x,y)=>S.deckZ(deck,x,y)
 for(const r of JSON.parse(fs.readFileSync(K+'/placements/'+deck+'.json')).rooms){
  function put(index,id,x,y,rot,h=0,swing=0){
   const z=R.z(x,y)
   if(h==='ceiling')h=S.deckZ(R.up,x,y)-z-.12-(r.class==='second'?0:1.16)
   for(const lod of ['full','light']){
    let best
    for(let i=0;i<=(swing?10:0);i++){
     const angle=i*swing/10,[u,v,w]=R.basis(x,y,rot+angle)
     const xyz=(a,b,c)=>[x+a*u[0]+b*v[0]+(c+h)*w[0],y+a*u[1]+b*v[1]+(c+h)*w[1],z+a*u[2]+b*v[2]+(c+h)*w[2]]
     const row=inspect(deck,r.id,index,id,lod,part(id,lod),xyz,+angle.toFixed(3))
     if(!best||+row[7]>+best[7])best=row
     if(!i&&+row[7]<-7&&x>100&&x<760)break
    }
    console.log(best.join(','))
   }
  }
  r.items.forEach((t,i)=>put(i,t.part,t.x,t.y,t.rot,t.h))
  r.doors.forEach((t,i)=>{put('frame'+i,t.frame,...t.frame_at,t.frame_rot);put('leaf'+i,t.leaf,...t.at,t.rot,0,t.swing)})
 }
}
