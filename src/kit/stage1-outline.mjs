// SPDX-License-Identifier: GPL-3.0-or-later
// Test the old proposals against the frozen room definitions. No furnishing or build.
import {rooms,OP} from '../../parts/release/work/20261231-021511/src/plain/rooms.mjs'
import {OP as current} from '../plain/rooms.mjs'
import {geometry,recipe,verify} from './place.mjs'
import fs from 'node:fs'
current.splice(0,current.length,...OP)
console.log('room,class,outline,old_doors,frozen_matched_doors,lost_doors,old_sidelights,frozen_uncut_lights,issue')
for(const d of 'CDEFG'){
 const R=rooms(d)
 for(const old of JSON.parse(fs.readFileSync('parts/kit/placements/'+d+'.json')).rooms){
  const r=geometry(d,R,old.id,{hull:[.8,.3]})
  const status=!r?'missing':!r.poly.flat().every(Number.isFinite)?'nonfinite':r.walls.some(w=>w.L<.001)?'zero edge':'finite'
  const issues=status==='finite'?verify(r,old):[]
  if(r&&recipe(r)?.type!==old.class)issues.push('class or recipe changed')
  for(const a of old.doors)if(!r?.doors.some(b=>a.to===b.to))issues.push('unmatched '+a.to)
  console.log([old.id,old.class,status,old.doors.length,r?.doors.length,r?.lostDoors,old.items.filter(x=>x.part.startsWith('sidelight')).length,r?.ports.filter(p=>!p.cut).length,[...new Set(issues)].join(' / ')].join(','))
 }
}
