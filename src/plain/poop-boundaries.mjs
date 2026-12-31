// SPDX-License-Identifier: GPL-3.0-or-later
import {rooms,ROOT,J} from './rooms.mjs'
import {writeFileSync} from 'node:fs'
import {metadata} from './variant.mjs'
if(process.env.PLAIN_POOP!=='join')throw Error('Use the private poop join')
const details=J('src/plain/detailed.json'),shared=J('parts/plain/shared-boundaries.json')
const ids=['C-388','C-391','C-392','C-stair0'],by='poop-S7-C',R=rooms('C')
details.C.push({by,ids})
for(const id of ids){
 const r=R.sp.find(s=>s.id===id)
 if(r.cat!=='detailed'||r.rings.length!==1)throw Error(id)
 const polygon=r.rings[0].map(i=>R.pts[i])
 shared.boundaries.push({zone:by,deck:'C',name:id+' traced footprint before shell clipping',polygon,source:'PLAN-C and parts/plain/trace-C.json'})
}
shared.boundaries.push({zone:by,plain:'plain-S7-C',deck:'C',name:process.env.PLAIN_GUARDS_0700==='1'?'C-8 well. Detailed room supplies three visible guards. Plain retains collision.':'C-8 well and guards. Transverse screen replaces visible aft rail. Collision retained.',polygon:[[792,-8.7],[801.454,-8.7],[801.454,9],[792,9]],source:'records/openings.json plain-well-C-8 and G10784'})
function reserve(deck,zone,id,boxes){
 for(const [i,clear] of boxes.entries()){
  const [a,b,c,d]=clear
  ;(details[deck]??=[]).push({by:zone,clear,...(i===0?{ids:[id]}:{})})
  shared.boundaries.push({zone,deck,name:id+' floor reservation '+(i+1),polygon:[[a,c],[b,c],[b,d],[a,d]],source:'src/plain/rooms.mjs'})
 }
}
if(process.env.PLAIN_LIFT_0500==='1')reserve('E','stair-lifts','E-stair30',rooms('E').clear.slice(-1))
if(process.env.PLAIN_READING==='1')reserve('A','adeck-reading','A-76',rooms('A').clear.slice(-38))
for(const [file,data] of [['detailed',details],['shared-boundaries',shared]])writeFileSync(metadata+file+'.json',JSON.stringify(data,null,2)+'\n')
