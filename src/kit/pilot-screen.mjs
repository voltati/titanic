// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import {rooms} from '../plain/rooms.mjs'
import {geometry} from './place.mjs'
const C=rooms('C'),dir='parts/kit/',old=JSON.parse(fs.readFileSync(dir+'placements/C.json')).rooms
const candidates=fs.readFileSync(dir+'stage1/triage.csv','utf8').trim().split('\n').filter(l=>l.startsWith('C-')&&l.includes(',first,1,candidate only,')).map(l=>l.split(',')[0])
const results=['room,label,berths,sidelights,doors,hinges,clear_width,clear_depth,plan']
for(const id of candidates){
 const r=geometry('C',C,id,{hull:[.28,.3]}),o=old.find(q=>q.id===id)
 if(!r){results.push(id+',unplaced');continue}
 const hinge=r.doors.map(d=>d.hinge?.map(p=>p.toFixed(2)).join('/')||'unknown').join(' ')
 const dims=[0,1].map(i=>{const a=r.poly.map(q=>q[i]);return (Math.max(...a)-Math.min(...a)).toFixed(2)})
 const info=[id,r.name.replaceAll(',',' '),r.berths??'?',r.ports.length,r.doors.map(d=>d.to).join(' '),hinge,...dims,r.poly.length]
 results.push(info.join(','))
 if(r.ports.length&&((r.berths==3&&r.doors.length>=2)||Number(id.slice(2))<110))console.log(info.join(','))
}
fs.writeFileSync(dir+'pilot/candidates.csv',results.join('\n')+'\n')
console.log(candidates.length)
