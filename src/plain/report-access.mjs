// SPDX-License-Identifier: GPL-3.0-or-later
// One entry for each failed room, with the evidence for distinguishing
// failures that occur only when an adjacent builder's zone is loaded.
import {J,ROOT} from './rooms.mjs'
import {writeFileSync} from 'node:fs'
const c=J('records/coverage-plain.json'),manifest=J('parts/plain/check/snapshot/public/ship-manifest.json')
const files=manifest.zones.map(z=>z.collision)
const rows=[['deck','id','name','standalone','joined','x_ft','y_ft','location_basis']]
let total=0
for(const [d,deck] of Object.entries(c.decks)){
 const check=J('parts/plain/check/joined-'+d+'.json')
 if(JSON.stringify(check.joinedFiles)!==JSON.stringify(files))throw Error('Different joined file list for '+d)
 if(deck.rooms!==check.spaces||check.walked+check.fails.length!==check.spaces)throw Error('Count mismatch on '+d)
 const single=new Map(deck.failures.map(f=>[f.id,f])),joined=new Map(check.fails.map(f=>[f.id,f]))
 for(const id of new Set([...single.keys(),...joined.keys()])){
   const f=joined.get(id)||single.get(id)
   rows.push([d,id,f.name,single.get(id)?.why||'walked',joined.get(id)?.why||'walked',...(f.near||f.at).slice(0,2),f.near?'walk stopped':'bounds centre'])
 }
 total+=check.walked
 console.log(d,check.walked,check.spaces,check.gaps,check.low)
}
console.log('Joined',total,'of',c.totals.rooms)
writeFileSync(ROOT+'parts/plain/access.csv',rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
