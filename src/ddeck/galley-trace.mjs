// SPDX-License-Identifier: GPL-3.0-or-later
import {rooms,OP} from '../plain/rooms.mjs'
import {writeFileSync} from 'node:fs'
const {sp,pts,segs,names}=rooms('D'),data={}
for (const s of sp.filter(s=>s.bb&&s.bb[1]>=481&&s.bb[0]<639&&s.cat!=='other')){
 const edges=segs.filter(t=>[t.l,t.r].includes(s.i)).map(t=>{
  const a=pts[t.p],b=pts[t.q],at=d=>a.map((v,i)=>+(v+d*(b[i]-v)/t.len).toFixed(3))
  return {a,b,type:t.type,nb:names[t.l===s.i?t.r:t.l].id,doors:t.ops.map(o=>[at(o.t0),at(o.t1),o.kind])}
 })
 data[s.id.slice(2)]={name:s.name,bb:s.bb,rings:s.rings.map(r=>r.map(i=>pts[i])),edges}
}
const wells=OP.filter(o=>o.deck==='D'&&Array.isArray(o.x_ft)&&o.x_ft[1]>482&&o.x_ft[0]<639).map(o=>[o.id,...o.x_ft,...o.y_ft])
writeFileSync('parts/ddeck/galley/trace.json',JSON.stringify({data,wells},null,1))
console.log(wells)
