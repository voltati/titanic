// SPDX-License-Identifier: GPL-3.0-or-later
// Triangles by zone and by part, full and light sets
import bpy from 'bpy';const D=bpy.data,N=JSON.parse(fs.read('parts/stair-names.json')).names,out={};
const T=new Map(),tr=o=>{const m=o.data;if(!T.has(m.name))T.set(m.name,m.loops.length-2*m.polygons.length);return T.get(m.name);};
for(const k of['full','light']){out[k]={total:0};const by={};for(const z in N[k]){let s=0;for(const n of N[k][z]){const o=D.objects.get(n),t=tr(o),l=o['label']||n;s+=t;by[l]=(by[l]||0)+t;}out[k][z]=s;out[k].total+=s;}out[k].top=Object.fromEntries(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,k==='full'?26:12));out[k].objects=Object.values(N[k]).flat().length;}
return out;
