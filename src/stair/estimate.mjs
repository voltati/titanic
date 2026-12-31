// SPDX-License-Identifier: GPL-3.0-or-later
import {MeshoptSimplifier as S} from '../../viewer/node_modules/meshoptimizer/index.js'
import fs from 'node:fs'
await S.ready
const stats={}
for(const z of ['boat','A','BC','D','lifts']){
 const b=fs.readFileSync('export/stair-'+z+'-full.glb'), len=b.readUInt32LE(12), g=JSON.parse(b.toString('utf8',20,20+len))
 const data=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView]; return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(b.buffer,b.byteOffset+len+28+v.byteOffset,a.count*(a.type==='VEC3'?3:1))}
 for(const [k,m] of g.meshes.entries()){
  const ns=g.nodes.filter(n=>n.mesh===k),tag=ns[0].extras.label
  for(const p of m.primitives){
   const ix=new Uint32Array(data(p.indices)),pos=data(p.attributes.POSITION)
   const counts=[ix.length]
   for (const flags of [[],['Permissive']]) for(const er of [.0015,.003,.005]) {
    const [i,e]=S.simplify(ix,pos,3,Math.floor(ix.length/12)*3,er,['ErrorAbsolute',...flags]);counts.push(i.length)
   }
   for(const name of [tag,'total']) {const a=stats[name]??=counts.map(()=>0);counts.forEach((v,i)=>a[i]+=v/3*ns.length)}
  }
 }
}
console.table(Object.entries(stats).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30).reduce((a,[k,v])=>({...a,[k]:v}),{}))
