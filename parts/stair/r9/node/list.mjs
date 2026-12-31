// SPDX-License-Identifier: GPL-3.0-or-later
// triangles by label: node list.mjs file.glb [filter]
import fs from 'node:fs';const [f,k='']=process.argv.slice(2),b=fs.readFileSync(f),n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n)),T={};
for(const o of g.nodes){if(o.mesh===undefined)continue;const l=o.extras?.label||o.name;for(const p of g.meshes[o.mesh].primitives){const t=T[l]??=[0,0,g.materials[p.material].name];t[0]++;t[1]+=g.accessors[p.indices].count/3}}
for(const [l,t] of Object.entries(T).sort((a,b)=>b[1][1]-a[1][1]))if(l.toLowerCase().includes(k))console.log(t[1],t[0],l,t[2])
if(k==='mat')for(const m of g.materials)console.log(m.name,JSON.stringify(m.pbrMetallicRoughness))
