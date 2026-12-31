// SPDX-License-Identifier: GPL-3.0-or-later
// The exterior team builds the house skins. Match super.mjs, including the exterior doors.
import {trace} from './rect.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const items=f=>JSON.parse(readFileSync('records/rooms-'+f+'.json')).items
const boxes=[],add=(x,b,y,d,n,k='room')=>boxes.push([b,x,y,d,n,k])
const pass='passage',solid='casing'
add(185.5,671,-46.6,46.6,'Boat Deck',pass)
add(205.4,220.5,-13,13,'Wheelhouse')
add(220.5,308.3,-23.2,23.2,"Officers' passage",pass)
const officers=items('officers-quarters')
for(const r of officers){
 if(r.box&&!['fourth','fifth','smoke','third'].includes(r.id)){
  const [a,b]=r.box.y_ft
  add(...r.box.x_ft,a<0?-23.2:12.8,a<0?-12.9:23.2,r.what.split(',')[0])
 }
 if(r.id==='titanic-layout') for(const k of ['lavatory','oilskins','stewards','bath','lift_gear']){
  const q=r[k];add(q.x_ft[0],Math.min(q.x_ft[1],308.3),...q.y_ft,k.replace('_',' '))
 }
 if(r.id==='after-cabins')for(const [i,x] of r.x_walls_ft.slice(1).entries())add(x,Math.min(308.3,r.x_walls_ft[i]),12.8,23.2,'Passenger cabin '+(i+1))
}
add(272.2,281.2,12.8,23.2,"Officers' smoke room")
add(228,261,-9,9.8,'Forward funnel casing',solid)
for(const r of items('marconi-rooms'))if(['silent','operating','bedroom'].includes(r.id))add(...r.box.x_ft,...r.box.y_ft,'Marconi '+r.id)
add(308.3,340.6,-28.6,28.6,'Forward entrance','casing')
add(340.6,385.6,-10.6,10.6,'Second funnel casing',solid)
add(340.6,385.6,10.6,28.6,'Gymnasium')
add(455.5,502.7,-10.2,10.2,'Third funnel casing',solid)
add(472,484.5,-16.4,-10.2,'Deck chair store',pass)
// P3 return registered to the hull at 488.5. PLAN-BOAT gives 490.5. Confidence D.
add(472,488.5,10.2,20,"Officers' mess",pass)
add(514,541.8,-22.8,-10,'Tank room port')
add(514,541.8,-10,10.4,'Engine casing',solid)
add(514,541.8,10.4,22.5,'Tank room starboard')
add(541.8,563,-10,10.4,'Aft dome',solid)
add(571.5,637,-28.5,28.2,'Raised smoking room roof',solid)
add(640.3,667.2,-10.3,9.8,'Second class entrance',pass)
const t=trace('BOAT',boxes,x=>x,y=>y)
writeFileSync('parts/plain/trace-BOAT.json',JSON.stringify(t))
