// SPDX-License-Identifier: GPL-3.0-or-later
import {parse,walk,triangles,survey} from '../../viewer/glb.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const f=.3048,J=p=>JSON.parse(readFileSync(p)),zones=J('export/ddeck-manifest.json').zones
let full=0,light=0,shared={},instances=[],ung=0
for(const z of zones){
 const g=parse('export/'+z.full),s=survey(g)
 ung+=s.ungraded
 if(z.id.startsWith('ddeck-saloon')){full+=s.triangles;light+=survey(parse('export/'+z.light)).triangles}
 walk(g.json,(o,m,e)=>{
  if(o.mesh==null||!o.translation)return
  const p=[m[12]/f,-m[14]/f,m[13]/f]
  const vertices=g.json.meshes[o.mesh].primitives.map(a=>g.json.accessors[a.attributes.POSITION])
  const box=[0,1,2].map((i)=>{const j=[0,2,1][i];return vertices.reduce((r,v)=>[Math.min(r[0],v.min[j]/f),Math.max(r[1],v.max[j]/f)],[Infinity,-Infinity])})
  instances.push([z.id,o.name,e.label,e.conf,...p,box])
  if(o.name.startsWith('dining_chair_leather_')){const a=shared[z.id]??=new Set();a.add(o.mesh)}
 })
}
const verts=(file,re)=>{let p=[];triangles(file,re,t=>{for(const q of t)p.push(q.map(x=>Math.round(x/f*1e4)/1e4))});return p}
const hull=[3,4].flatMap(n=>verts('parts/hull/export/hull-S'+n+'-D-full.glb',/casings/))
const room=(n,r)=>verts('export/ddeck/ddeck-'+n+'-full.glb',r)
const extent=(p)=>[0,1,2].map(i=>p.reduce(([a,b],q)=>[Math.min(q[i],a),Math.max(q[i],b)],[Infinity,-Infinity]))
const boxes={trunk2:extent(hull.filter(p=>p[0]>337&&p[0]<400)),trunk3:extent(hull.filter(p=>p[0]>450&&p[0]<500)),tapestry:extent(room('reception',/^Tapestry_tapestry/)),after:extent(room('saloon',/^Carved_oak_sideboard.*_D_/)),fore:extent(room('saloon',/^Carved_oak_sideboard.*_B_/))}
const glass=['reception','saloon'].map(n=>room(n,/^Leaded_windows/))
const deck=['entrance','reception','saloon'].map(n=>extent(room(n,/^Floor_behind/)))
const points={};for(const xyz of hull)if(xyz[0]>337&&xyz[0]<490)(points[xyz[0]]??=new Set()).add(xyz[1])
const chairs=instances.filter(q=>q[1].startsWith('dining_chair_leather_')).length
console.log({full,light,ung,chairs,sharedWithinEveryGroup:Object.values(shared).every(a=>a.size===1)})
console.log(JSON.stringify({boxes,deck}),Object.entries(points).map(([x,s])=>[x,...s]).slice(0,20))
writeFileSync('parts/ddeck/readback.json',JSON.stringify({full,light,ung,chairs,boxes,glass,deck,instances}))
if(full>300000||ung||chairs!==532)process.exitCode=1
