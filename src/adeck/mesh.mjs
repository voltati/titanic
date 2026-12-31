// SPDX-License-Identifier: GPL-3.0-or-later
// Final index reduction on each shared GLB mesh. Unused vertices stay in place to preserve the light-map and texture seams.
import {MeshoptSimplifier as M} from '../../viewer/node_modules/meshoptimizer/meshopt_simplifier.js'
import {parse,survey} from '../../viewer/glb.mjs'
import {writeFileSync as write,renameSync,mkdirSync,readdirSync as ls} from 'node:fs'
await M.ready
const [room='lounge',src='export/adeck',dst='parts/adeck/trial']=process.argv.slice(2)
mkdirSync(dst,{recursive:true})
const total={full:0,light:0}
for(const f of ls(src).filter(f=>f.startsWith('adeck-'+room+'-')&&/-(full|light).glb$/.test(f))){
 const g=parse(src+'/'+f),{json:j,bin:b}=g,light=f.endsWith('light.glb'),group=f.includes('-seats-'),old=survey(g),used=new Set()
 const buf=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],T=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[a.componentType]
 if(v.byteStride)throw Error('interleaved')
 return new T(b.buffer,b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))}
 const clean=(xyz,idx)=>{
 const out=[]
 for(let i=0;i<idx.length;i+=3){
 const a=3*idx[i],d=3*idx[i+1],e=3*idx[i+2],x=xyz[d]-xyz[a],y=xyz[d+1]-xyz[a+1],z=xyz[d+2]-xyz[a+2],u=xyz[e]-xyz[a],v=xyz[e+1]-xyz[a+1],w=xyz[e+2]-xyz[a+2]
 if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>2e-10)out.push(idx[i],idx[i+1],idx[i+2])
 }return Uint32Array.from(out)}
 let defects=0,err=0
 for(const n of j.nodes){
 if(n.mesh==null||used.has(n.mesh))continue
 used.add(n.mesh)
 for(const p of j.meshes[n.mesh].primitives){
 const xyz=buf(p.attributes.POSITION),before=buf(p.indices),a=j.accessors[p.indices]
 let idx=clean(xyz,before)
 defects+=(before.length-idx.length)/3
 const carving=/Carved|cartouche|Cartouche|Foliage/.test(n.name)
 const keep=room==='reading'&&/Dentils|Fluted|Column.flutes|Glass.ceiling.bowl.*cutglass|Window.curtains.*curtain/.test(n.name)||/^Glass_ceiling_bowl_opal|Oak_panel_quirks|Oak_column_soffit|Oak_ceiling_beams|Oak_panel_fields|Mirrors_|ground|ceiling_white|Carpet|Lino|glass|[Dd]oor_reveals|[Ww]indow_frames|[Ww]indow_reveals|Trellis_cove/.test(n.name)
 // Preserve silhouettes and all glass. The small repeated panel relief also has a normal map.
 const shallow=/Carved_panel|Carved_pilaster|Carved_ceiling_corner|Dado_panels|Oak_dado_panels|Oak_panel_mouldings|Shaped_oak_panels|Mirror_frames/.test(n.name)
 const profile=/Oak_panel_mouldings|Oak_pilaster_mouldings|Oak_column_oak|Oak_ceiling_beams|Mirror_frames|Oval_mouldings_on_the_beams|Loose_cushion|Shaped_oak_panels|Oak_dado_panels/.test(n.name)
 const writing=room==='reading'&&/^Writing_chair/.test(n.name)
 const ratio=writing?(light?.33:.20):light?(group?.54:carving?.12:.49):profile?.52:shallow?.08:group?.23:carving?.2:.43
 if(!keep&&idx.length>72){
 const limit=writing?(light?.021:.0085):light?.019:profile?.0026:shallow?.014:group?.009:carving?.007:.006
 const [simple,error]=M.simplify(idx,xyz,3,3*Math.floor(idx.length/3*ratio),limit,['ErrorAbsolute','Permissive'])
 const valid=clean(xyz,simple)
 if(valid.length>=9){idx=valid;err=Math.max(err,error)}
 }
 if(!idx.length)throw Error(n.name)
 before.set(idx);a.count=idx.length
 if(a.min||a.max){a.min=[idx.reduce((a,b)=>Math.min(a,b))];a.max=[idx.reduce((a,b)=>Math.max(a,b))]}
 }}
 const data=Buffer.from(JSON.stringify(j)),size=(data.length+3)&~3,H=Buffer.alloc(28+size,32)
 H.write('glTF');H.writeUInt32LE(2,4);H.writeUInt32LE(H.length+b.length,8);H.writeUInt32LE(size,12);H.write('JSON',16);data.copy(H,20);H.writeUInt32LE(b.length,20+size);H.write('BIN\0',24+size)
 const path=dst+'/'+f;write(path+'.tmp',Buffer.concat([H,b]));renameSync(path+'.tmp',path)
 const res=survey(parse(path));total[light?'light':'full']+=res.triangles
 console.log(f,old.triangles,res.triangles,'degenerate removed',defects,'meshopt error mm',+(err*1000).toFixed(2))
}
console.log(total)
