// SPDX-License-Identifier: GPL-3.0-or-later
import {readFileSync,readdirSync} from 'node:fs';
import {addv,sub,cross,dot} from '../../src/hull/kit.mjs';
const dir=new URL((process.env.CHECK_EXPORT??'export')+'/',import.meta.url);
export function* meshes(test=()=>true,lod='full',dirOverride=dir,fileTest=()=>true) {
 for(const file of readdirSync(dirOverride).filter(v=>fileTest(v)&&v.endsWith('-'+lod+'.glb'))){
  const b=readFileSync(new URL(file,dirOverride)),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
  function data(k){
   const a=j.accessors[k],v=j.bufferViews[a.bufferView],T=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];
   return new T(b.buffer,b.byteOffset+n+28+(v.byteOffset||0)+(a.byteOffset||0),a.count*({VEC2:2,VEC3:3,SCALAR:1})[a.type]);
  }
  for(const node of j.nodes)if(test(node.name))for(const p of j.meshes[node.mesh].primitives){
   const a=data(p.attributes.POSITION),P=[],q=node.rotation;
   for(let i=0;i<a.length;i+=3){
    let u=[a[i],a[i+1],a[i+2]];
    if(node.scale)u=u.map((v,k)=>v*node.scale[k]);
    if(q){const v=cross(q,u);u=addv(addv(u,v,2*q[3]),cross(q,v),2)}
    if(node.translation)u=addv(u,node.translation);
    if(!u.every(Number.isFinite))throw Error(file+" invalid position in "+node.name);
    P.push([u[0]/.3048,-u[2]/.3048,u[1]/.3048]);
   }
   yield {name:node.name??file,extras:node.extras,P,I:data(p.indices),uv:p.attributes.TEXCOORD_0==null?null:data(p.attributes.TEXCOORD_0),m:j.materials[p.material].name};
  }
 }
}
