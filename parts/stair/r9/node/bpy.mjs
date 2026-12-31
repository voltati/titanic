// SPDX-License-Identifier: GPL-3.0-or-later
// A small stand-in for the parts of Blender that build.js uses, so the stair can be built in plain node.
const cut=(n,set)=>{n=n.slice(0,63);if(!set.has(n))return n;const b=n.replace(/\.\d{3}$/,'').slice(0,59);for(let i=1;;i++){const k=b+'.'+String(i).padStart(3,'0');if(!set.has(k))return k}}
class Coll{constructor(make){this.m=new Map();this.make=make}
  new(n,...a){n=cut(n,this.m);const o=this.make(n,...a);o.name=n;this.m.set(n,o);return o}
  get(n){return this.m.get(n)??null}remove(o){this.m.delete(o.name)}get length(){return this.m.size}[Symbol.iterator](){return this.m.values()}}
const socks=()=>({s:new Map(),get(n){if(!this.s.has(n))this.s.set(n,{default_value:null});return this.s.get(n)}})
const node=t=>({type:t==='ShaderNodeTexImage'?'TEX_IMAGE':t,inputs:socks(),outputs:socks()})
const nodes=()=>{const l=[node('Principled BSDF')];return{get:()=>l[0],new:t=>{const k=node(t);l.push(k);return k},[Symbol.iterator]:()=>l[Symbol.iterator]()}}
class Mats{constructor(){this.l=[]}append(m){this.l.push(m)}clear(){this.l=[]}}
const mesh=()=>({materials:new Mats(),sharp:null,
  set_sharp_from_angle(o){this.sharp=o.angle},
  uv_layers:{own:null,new(){const l={data:{foreach_set:(_,a)=>{l.a=a}}};this.own=l;return l},active_index:0},
  polygons:{mi:null,foreach_set(_,a){this.mi=a}}})
export const D={materials:new Coll(()=>({node_tree:{nodes:nodes(),links:{new(){}}}})),meshes:new Coll(mesh),
  objects:new Coll((n,data)=>({type:'MESH',data,location:[0,0,0],rotation_euler:[0,0,0],update_tag(){}})),
  images:{load:p=>({p,colorspace_settings:{}})},collections:new Coll(()=>({objects:{link(){}}}))}
export const C={scene:{view_settings:{},collection:{children:{link(){}},objects:{link(){}}}},view_layer:{update(){}}}
export const bulk={async mesh_upload(o){const me=D.objects.get(o.object).data;Object.assign(me,{P:o.positions,fv:o.face_vertices,fs:o.face_sizes,uv:o.uvs,smooth:o.smooth})}}
export default {data:D,context:C}
