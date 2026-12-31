// SPDX-License-Identifier: GPL-3.0-or-later
import {rooms} from './rooms.mjs'; import {writeFileSync} from 'node:fs'
const out=[]
for(const D of ['BOAT','A','B','C','D','E','F','G','O','T']){let R;try{R=rooms(D)}catch(e){console.log(D,e.message);continue}
 const m=new Map()
 for(const s of R.segs){if(s.type!=='wall')continue;const a=R.pts[s.p],b=R.pts[s.q];if(Math.max(Math.abs(a[1]),Math.abs(b[1]))<=.5||Math.max(Math.abs(a[1]),Math.abs(b[1]))>2||Math.abs(a[1]-b[1])>.6||Math.abs(b[0]-a[0])<.3)continue
  const L=R.sp[s.l],Q=R.sp[s.r],k=[L.id,Q.id].sort().join('|');if(!m.has(k))m.set(k,{D,a:L.id,b:Q.id,an:L.name,bn:Q.name,ac:L.cat,bc:Q.cat,abb:L.bb,bbb:Q.bb,x:[],y:[],ops:[]});const o=m.get(k);o.x.push([Math.min(a[0],b[0]),Math.max(a[0],b[0])]);o.y.push(a[1],b[1]);o.ops.push(...s.ops.map(q=>q.kind+':'+(q.conf||'')))}
 for(const o of m.values()){o.x0=Math.min(...o.x.map(v=>v[0]));o.x1=Math.max(...o.x.map(v=>v[1]));out.push(o)}}
writeFileSync(process.env.OUT,JSON.stringify(out));console.log(out.length);for(const o of out)console.log(o.D,o.a,o.b,o.x0.toFixed(1),o.x1.toFixed(1),(o.y.reduce((p,q)=>p+q,0)/o.y.length).toFixed(2),o.ac,o.bc,'|',o.an.slice(0,34),'|',o.bn.slice(0,34),'|',o.ops.join(','))
