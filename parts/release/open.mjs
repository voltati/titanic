// SPDX-License-Identifier: GPL-3.0-or-later
// Confirm a clear cut at the centre and four interior points of every shell opening in the exported GLBs.
import {pipeRays} from './pipe-rays.mjs'
import {triangles} from '../../viewer/glb.mjs'
import {readFileSync} from 'node:fs'
const root=process.argv[2]
const read=f=>JSON.parse(readFileSync(root+'/'+f))
const records=read('records/openings.json').openings
const cuts=records.filter(o=>o.xyz_ft&&o.owner==='hull')
const holes=records.filter(o=>o.owner==='hull'&&o.side&&o.width_ft)
const blocked=new Set(),bins=new Map()
for(const o of holes){
 for(const [a,b] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){
  const v=(o.rise_ft||o.height_ft)*b,x=(o.x_ft+(o.along_ft||o.width_ft)*a+(o.skew||0)*v)*.3048,z=(o.z_ft+v)*.3048
  if(!Number.isFinite(x+z))throw Error(o.id)
  const k=Math.floor(x)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push([o,x,z])
 }
}
let faces=0
for(const zone of read('export/hull/hull-manifest.json').zones){
 triangles(root+'/export/'+zone.full,/shell$/,([a,b,c])=>{
  faces++
  const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
  if(Math.abs(den)<1e-10)return
  const lo=Math.min(a[2],b[2],c[2]),hi=Math.max(a[2],b[2],c[2])
  for(let i=Math.floor(Math.min(a[0],b[0],c[0]));i<=Math.max(a[0],b[0],c[0]);i++){
   for(const [o,x,z] of bins.get(i)||[]){
    if(z<lo||z>hi)continue
    const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den
    const v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den
    if(u< -1e-6||v< -1e-6||u+v>1.000001)continue
    const y=u*a[1]+v*b[1]+(1-u-v)*c[1]
    if((o.side==='port'?-y:y)>0)blocked.add(o.id)
   }
  }
 })
}
// Polygonal cuts have no width_ft. Probe the projected centre and
// four points 60 percent of the way to the extreme vertices.
for(const o of cuts){
 const centre=o.id==='hawse-centre',axis=centre?1:0
 const zones=centre||o.kind==='mooring pipe'?['S0-C','S0-D']:o.id.startsWith('freeing-')?['S1-C']:['S0-D','S0-E']
 const loop=o.xyz_ft.map(p=>[p[axis]*.3048,p[2]*.3048])
 if(loop.length<3||loop.some(([x,z])=>!Number.isFinite(x+z)))throw Error(o.id)
 const mid=[0,1].map(k=>loop.reduce((v,p)=>v+p[k],0)/loop.length)
 const probes=[mid]
 for(const k of [0,1])for(const sign of [-1,1]){
  const end=loop.reduce((a,b)=>sign*a[k]>sign*b[k]?a:b)
  probes.push(mid.map((x,j)=>x+.6*(end[j]-x)))
 }
 for(const zone of zones){
 let seen=0
 triangles(root+'/export/hull/hull-'+zone+'-full.glb',new RegExp('^hull-'+zone+'-shell$'),([a,b,c])=>{
  seen++
  const dx=a[axis]-c[axis],ex=b[axis]-c[axis],dz=a[2]-c[2],ez=b[2]-c[2]
  const den=dx*ez-ex*dz
  if(Math.abs(den)<1e-12)return
  for(const [x,z] of probes){
   const u=((x-c[axis])*ez-(z-c[2])*ex)/den,v=((z-c[2])*dx-(x-c[axis])*dz)/den
   if(u< -1e-6||v< -1e-6||u+v>1.000001)continue
   const y=a[1]*u+b[1]*v+c[1]*(1-u-v)
   if(centre||(o.id.includes('port')?-y:y)>0)blocked.add(o.id)
  }
 })
 if(!seen)throw Error('Missing '+zone+' shell for '+o.id)
 }
}
console.log('polygon cuts',cuts.length,'samples',5*(holes.length+cuts.length))
console.log('shell triangles',faces,'apertures',holes.length+cuts.length,'blocked',blocked.size,[...blocked].join(' '))
if(!faces||!holes.length||blocked.size)process.exitCode=1
pipeRays(root,records)
