// SPDX-License-Identifier: GPL-3.0-or-later
// Permanent gate: nothing of the hull or the plain rooms may hang below a detailed room's ceiling.
//   tools/bk --light node parts/release/lookup.mjs <joined public folder>
// A 1 m grid of upward rays starts 1.65 m over the floor of every detailed room, stair well and landing.
// The hull and plain zones are tested twice, all in their full form and all in their light form: the viewer
// (viewer/detail.ts useFine) draws a hull zone light unless the visitor is inside and within 0.6 to 1.5 m of it.
// Ceiling of a room: its own highest face over the ray. Stair well: the next flight or the dome, the first
// stair face over the ray. Only faces that show from below count. Exit 1 on any hit.
import {readFileSync} from 'node:fs'
import {parse,triangles} from '../../viewer/glb.mjs'
const root=process.argv[2]+'/', EYE=1.65, STEP=1, TOL=.01
const {zones}=JSON.parse(readFileSync(root+'ship-manifest.json'))
const rooms=zones.filter(z=>!['plain','hull'].includes(z.source)&&!z.id.includes('-seats-')&&z.id!=='stair-lifts')
const rays=new Map(), cells=new Map()
for(const z of rooms){
  const [a,b]=z.bounds, list=[]
  for(let x=Math.ceil(a[0]-.5)+.5;x<b[0];x+=STEP)for(let y=Math.ceil(a[1]-.5)+.5;y<b[1];y+=STEP){
    const r={room:z.id,x:x+.0013,y:y+.0017,lo:a[2]-.3,hi:b[2]+.1,floor:Infinity,own:[],other:{full:[],light:[]}}
    list.push(r)
    const k=Math.floor(r.x)+','+Math.floor(r.y)
    ;(cells.get(k)||cells.set(k,[]).get(k)).push(r)
  }
  rays.set(z.id,list)
}
/** Call use(ray, height, normal z) for every ray that crosses a triangle of this file. */
function cast(file,use){
  const {json}=parse(file), two=new Map()
  for(const n of json.nodes??[])if(n.mesh!==undefined)two.set(n.name??'',json.meshes[n.mesh].primitives.some(p=>json.materials?.[p.material]?.doubleSided))
  let node
  triangles(file,{test(n){node=n;return true}},([a,b,c])=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
    const det=ux*vy-uy*vx, len=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,det)
    if(!len||Math.abs(det)/len<.05)return
    for(let i=Math.floor(Math.min(a[0],b[0],c[0]));i<=Math.floor(Math.max(a[0],b[0],c[0]));i++)
    for(let j=Math.floor(Math.min(a[1],b[1],c[1]));j<=Math.floor(Math.max(a[1],b[1],c[1]));j++)
    for(const r of cells.get(i+','+j)??[]){
      const s=((r.x-a[0])*vy-(r.y-a[1])*vx)/det, t=(ux*(r.y-a[1])-uy*(r.x-a[0]))/det
      if(s<-1e-9||t<-1e-9||s+t>1+1e-9)continue
      use(r,a[2]+s*uz+t*vz,det/len,node,two.get(node))
    }
  })
}
const byId=new Map(zones.map(z=>[z.id,z]))
for(const z of rooms)cast(root+z.collision,(r,h,nz)=>{if(r.room===z.id&&nz>.7&&h>r.lo&&h<r.hi)r.floor=Math.min(r.floor,h)})
// A space without any floor of its own, such as a stair well (C-stair0 under the poop), is measured from the room's middle floor.
const level=new Map()
for(const [id,list] of rays){
  const f=list.map(r=>r.floor).filter(Number.isFinite).sort((a,b)=>a-b); if(!f.length)throw Error('No floor found in '+id)
  level.set(id,f[f.length>>1]);
  for(const {box:[a,b]} of byId.get(id).spaces??[]){
    const inside=list.filter(r=>r.x>=a[0]&&r.x<=b[0]&&r.y>=a[1]&&r.y<=b[1])
    if(!inside.some(r=>Number.isFinite(r.floor)&&!r.hole))for(const r of inside){r.hole=true;r.floor=level.get(id)}
  }
}
const stair=id=>id.startsWith('stair-')
for(const z of zones.filter(z=>!['plain','hull'].includes(z.source)&&!z.id.includes('-seats-')))
  cast(root+z.full,(r,h)=>{if(z.id===r.room||(stair(z.id)&&stair(r.room)))r.own.push(h)})
for(const form of ['full','light'])for(const z of zones.filter(z=>['plain','hull'].includes(z.source)))
  cast(root+z[form],(r,h,nz,node,both)=>{if((nz<0||both)&&h>r.floor+EYE)r.other[form].push([h,z.id,node])})
const found=new Map(); let total=0, open=0
for(const [id,list] of rays){
  for(const r of list){
    const above=r.own.filter(h=>h>r.floor+EYE&&(stair(id)||h<r.hi))
    r.ceil=above.length?(stair(id)?Math.min(...above):Math.max(...above)):undefined
  }
  const stood=list.filter(r=>Number.isFinite(r.floor)&&(!r.hole||r.ceil!==undefined)), tops=stood.filter(r=>r.ceil!==undefined).map(r=>r.ceil-r.floor).sort((a,b)=>a-b), usual=tops[tops.length>>1]
  if(!stood.length||usual===undefined)throw Error('No floor or ceiling found in '+id)
  total+=stood.length
  for(const r of stood){
    // A hole in the room's own ceiling is where a plate behind it shows, so the usual height applies there.
    if(r.ceil===undefined){open++;r.ceil=Math.min(r.floor,level.get(id))+usual}
    for(const form of ['full','light'])for(const [h,zone,node] of r.other[form]){
      if(h>=r.ceil-TOL)continue
      const k=[id,form,zone,node].join(' | ')
      const f=found.get(k)||found.set(k,{at:new Set(),lo:Infinity,hi:-Infinity,ex:r}).get(k)
      f.at.add(r);f.lo=Math.min(f.lo,h-r.floor);f.hi=Math.max(f.hi,h-r.floor)
    }
  }
}
for(const [k,f] of [...found].sort())console.log(k,'| rays',f.at.size,'| over floor m',f.lo.toFixed(2),f.hi.toFixed(2),'| e.g. ft',(f.ex.x/.3048).toFixed(1),(f.ex.y/.3048).toFixed(1))
console.log('rooms',rooms.length,'rays',total,'without own ceiling',open,'faults',found.size)
if(found.size)process.exitCode=1
