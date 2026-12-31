// SPDX-License-Identifier: GPL-3.0-or-later
// Confirm that the fibre axis survives export and the mesh reduction. Sample long edges in the actual file.
import {parse,walk} from '../../viewer/glb.mjs'
import {readdirSync} from 'node:fs'
const root=process.argv[2]||'export/adeck'
let examples=0,failures=0,seen=new Set(),ranges={}
for(const f of readdirSync(root).filter(n=>/^adeck-lounge.*-full.glb$/.test(n))){
 const {json:g,bin:b}=parse(root+'/'+f)
 for(const m of g.materials||[]){
  const name=m.name.split('.')[0]
  if(!['oak','soffit','ornoak','trelliso','cloth','net','cord','curtain','pleat','baize','carpet'].includes(name))continue
  if(m.extras?.conf!=='D')throw Error('Missing D colour for '+m.name)
  seen.add(name)
 }
 function reader(i,k) {
  const a=g.accessors[i],v=g.bufferViews[a.bufferView],offset=(a.byteOffset||0)+(v.byteOffset||0),size=({5121:1,5123:2,5125:4,5126:4})[a.componentType]
  return (j,c=0)=>{const at=offset+(v.byteStride||k*size)*j+c*size;return a.componentType===5126?b.readFloatLE(at):b.readUIntLE(at,size)}
 }
 walk(g,(n,m)=>{
   const match=n.name.match(/^(Oak_ceiling_beams|Oak_column_oak|Oak_panel_fields|Oak_wall_ground)/)
   if(!match||n.mesh==null)return
   const label=match[1],t=ranges[label]??=[0,0]
   for(const p of g.meshes[n.mesh].primitives){
    const ij=reader(p.indices,1),point=reader(p.attributes.POSITION,3),uv=reader(p.attributes.TEXCOORD_0,2)
    for(let i=0;i<g.accessors[p.indices].count;i+=3)for(let k=0;k<3;k++){
      const a=ij(i+k),b=ij(i+(k+1)%3)
      const [x,y,z]=[0,1,2].map(j=>Math.abs(point(a,j)-point(b,j)))
      const axial=label==='Oak_ceiling_beams'?Math.max(x,z)>.65&&Math.min(x,z)+y<.01:y>.5&&x+z<.01
      if(!axial)continue
      t[0]++
      if(Math.abs(uv(a,1)-uv(b,1))>Math.abs(uv(a,0)-uv(b,0)))t[1]++;else if(examples++<5)console.log(label,[x,y,z,uv(a,0)-uv(b,0),uv(a,1)-uv(b,1)].map(v=>+v.toFixed(5)))
    }
   }
 })
}
console.log('Colour D',...seen)
for(const [label,[n,aligned]] of Object.entries(ranges)){
 console.log(label,aligned,'of',n,'long edges follow image Y')
 if(!n||aligned/n<.94)failures++
}
if(Object.keys(ranges).length!==4||failures)process.exitCode=1
