// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
const [A,B]=process.argv.slice(2),rd=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n)),bin=b.subarray(28+n),m=new Map()
 for(const o of g.nodes){let t=0;const P=[],N=[],U=[];for(const p of g.meshes[o.mesh].primitives){t+=g.accessors[p.indices].count/3;for(const [k,L,w] of[['POSITION',P,3],['TEXCOORD_1',U,2]]){const a=g.accessors[p.attributes[k]];if(!a)continue;const v=g.bufferViews[a.bufferView];for(let i=0;i<a.count;i++)L.push(Array.from({length:w},(_,j)=>bin.readFloatLE(v.byteOffset+4*(i*w+j))))}}m.set(o.name,{t,P,U,ex:JSON.stringify(o.extras),mat:g.meshes[o.mesh].primitives.map(p=>g.materials[p.material].name).join(),tr:(o.translation||[0,0,0]).concat(o.rotation||[0,0,0,1])})}return m}
for(const f of fs.readdirSync(B).filter(f=>f.endsWith('.glb'))){const a=rd(A+'/'+f),b=rd(B+'/'+f);let bad=0,vert=0,uv=0,tot=0;for(const [n,x] of a){const y=b.get(n);if(!y){console.log(f,'missing',n);bad++;continue}
 if(x.t!==y.t||x.ex!==y.ex||x.mat!==y.mat){console.log(f,n,x.t,y.t,x.ex===y.ex,x.mat,y.mat);bad++}
 if(x.tr.some((v,i)=>Math.abs(v-y.tr[i])>1e-4))console.log(f,n,'moved',x.tr,y.tr)
 const q=(l,k)=>new Set(l.map(p=>p.map(v=>Math.round(v*k)).join()));for(const [K,k,c] of[['P',500],['U',4000]]){const s=q(y[K],k);let mis=0;for(const p of x[K]){tot++;const r=p.map(v=>Math.round(v*k));let ok=false;for(const d of p.length===3?[[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]:[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(s.has(r.map((v,i)=>v+d[i]).join())){ok=true;break}if(!ok)mis++}if(K==='P')vert+=mis;else uv+=mis}}
 for(const n of b.keys())if(!a.has(n)){console.log(f,'extra',n);bad++}
 console.log(f,a.size,'nodes, different',bad,'vertices off',vert,'uv1 off',uv,'of',tot)}
