// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]??'export', M=JSON.parse(fs.readFileSync(dir+'/stair-manifest.json'))
const audit={}
for(const lod of ['full','light']){
 let bad=0,tris=0,meshes=0,nodes=0,tiny=0,bytes=0,worst=[],unique=0
 for(const z of M.zones.filter(z=>z.id!=='ext-boat')){
  const b=fs.readFileSync(dir+'/'+z[lod]),sz=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+sz))
  assert.equal(b.length,b.readUInt32LE(8));bytes+=b.length
  const get=id=>{const a=d.accessors[id],v=d.bufferViews[a.bufferView],T=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];assert.ok(v.byteOffset+v.byteLength<=b.length-sz-28);return new T(b.buffer,b.byteOffset+sz+28+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)}
  const use=d.meshes.map(()=>0)
  for(const n of d.nodes)if(n.mesh!==undefined){use[n.mesh]++;nodes++;assert.ok(n.extras?.src&&/^[ABCD]$/.test(n.extras?.conf),n.name)}
  let count=0
  for(const [k,m] of d.meshes.entries()){
   meshes++
   for(const p of m.primitives){
    const ix=get(p.indices),pos=get(p.attributes.POSITION),norm=get(p.attributes.NORMAL)
    for(const id of Object.values(p.attributes))assert.ok(get(id).every(Number.isFinite))
    assert.ok(ix.every(t=>t<pos.length/3))
    count+=use[k]*ix.length/3;unique+=ix.length/3
    for(let i=0;i<ix.length;i+=3){
     const u=ix[i]*3,v=ix[i+1]*3,w=ix[i+2]*3
     const A=pos[v]-pos[u],B=pos[v+1]-pos[u+1],C=pos[v+2]-pos[u+2],D=pos[w]-pos[u],E=pos[w+1]-pos[u+1],F=pos[w+2]-pos[u+2]
     const c=[B*F-C*E,C*D-A*F,A*E-B*D]
     if(!Math.hypot(...c))tiny++
     if(c.reduce((s,t,j)=>s+t*(norm[u+j]+norm[v+j]+norm[w+j]),0)<0)bad+=use[k]
    }
   }
  }
  tris+=count;console.log(z.id,lod,count,b.length)
 }
 audit[lod]={bad,tris,meshes,nodes,tiny,bytes,worst,unique}
 console.log(audit[lod]);assert.equal(bad+tiny,0)
}
fs.writeFileSync(process.argv[3]??'parts/stair/audit.json',JSON.stringify(audit,null,2))
assert.ok(audit.full.tris<=740000) // release 9, allowed by the captain on 31 December 2026
