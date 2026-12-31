// SPDX-License-Identifier: GPL-3.0-or-later
import {S,KEY,ROOT} from './rooms.mjs'
import {FLIGHTS,DOGS,AFT,FWD,FWD2,SPIRALS,ENDS} from './flights.mjs'
import {num} from './stairs.mjs'
import {writeFileSync} from 'node:fs'
const rows=[['id','lower','upper','stair','x0_ft','y0_ft','x1_ft','y1_ft','z0_ft','z1_ft','deck_rise_m','model_risers','model_rise_m','count_conf','count_source','height_source','location_source']]
const fmt=v=>v.toFixed(5)
function add(a,b,kind){
 const id=rows.length-1,lo=ENDS[2*id],hi=ENDS[2*id+1]
 const z0=S.deckZ(KEY[lo.D],...a),z1=S.deckZ(KEY[hi.D],...b),h=z1-z0,n=num(h)
 rows.push([id,lo.D,hi.D,lo.n||kind,...[...a,...b,z0,z1,h*.3048].map(fmt),n,fmt(h*.3048/n),'D','No verified count. Model uses stairs.mjs num(), nominal maximum 0.72 ft','records/datum.json at the listed positions with sheer and camber via ship.js','Shipbuilder 1911 PLAN-'+lo.D+' and PLAN-'+hi.D+', '+kind])
}
for(const f of FLIGHTS){
 const [x0,end,y0,y1]=f.r,x1=end-(f.landing||0)
 const a=f.ax?[(x0+x1)/2,y0]:[x0,(y0+y1)/2],b=f.ax?[(x0+x1)/2,y1]:[x1,(y0+y1)/2]
 add(f.dir>0?a:b,f.dir>0?b:a,'straight')
}
for(const f of DOGS)add([f.e,(f.low[0]+f.low[1])/2],[f.e,(f.high[0]+f.high[1])/2],'return')
for(const f of AFT)add([f.x1,0],[f.x0+2.5,f.y1],'divided')
add([(FWD.x0+FWD.xm)/2,FWD.y0],[FWD.x1,-5.8],'return')
add([FWD2.x1,0],[(FWD2.x0+FWD2.xm)/2,FWD2.y1],'divided')
for(const f of SPIRALS)add([f.x,f.y],[f.x,f.y],'spiral')
if(rows.length!==75||ENDS.length!==148)throw Error('Flight count changed')
writeFileSync(ROOT+'parts/plain/rises.csv',rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
console.log(rows[20],Math.max(...rows.slice(1).map(r=>+r[12])))
