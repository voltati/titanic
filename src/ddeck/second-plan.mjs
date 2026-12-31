// SPDX-License-Identifier: GPL-3.0-or-later
import {rooms,S,OP} from '../plain/rooms.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const root='parts/ddeck/second/', {pts,names,sp,segs}=rooms('D'), room=sp.find(o=>o.id==='D-179')
const [cx,cy,cz,yaw,pitch,roll,f,cap,xp,g,bx,iy,oy,ax,yp,pitchX]=JSON.parse(readFileSync(root+'solution.json'))
const outline=room.rings[0].map(i=>pts[i]),edges=[]
for(const s of segs.filter(s=>s.l===room.i||s.r===room.i)){
 const a=pts[s.p],b=pts[s.q],nb=names[s.l===room.i?s.r:s.l].id
 const forward=room.rings[0].some((i,k,r)=>i===s.p&&r[(k+1)%r.length]===s.q)
 const openings=s.ops.map(({t0,t1,kind,hinge,conf})=>({t0,t1,kind,hinge,conf}))
 if(nb==='D-u152'){
  // Two arcs touch at the centreline. The plain trace picked up one.
  const t=-a[1]*s.len/(b[1]-a[1])
  openings.splice(0,openings.length,{t0:t-2.5,t1:t+2.5,kind:'pair',conf:'B'})
 }
 edges.push({a,b,forward,nb,type:s.type,openings})
}
const land=edges.find(o=>o.nb==='D-u152')
const x=y=>land.a[0]+(land.b[0]-land.a[0])*(y-land.a[1])/(land.b[1]-land.a[1])
const landing=[[x(-9.2),-9.2],[720.2,-9.2],[720.2,9.6],[x(9.6),9.6]]
const ports=OP.filter(o=>o.kind==='sidelight'&&o.deck==='D'&&o.x_ft>637&&o.x_ft<704).map(o=>({id:o.id,x:o.x_ft,y:o.y_ft,h:o.above_deck_ft,conf:o.conf,side:o.side}))
const columns=[],tables=[],seats=[],lamps=[]
function table(x,y,n,angle,spacing=2.08){
 const id=tables.length+1,dx=angle===90?0:1,dy=1-dx
 const length=n*spacing
 tables.push({id,x,y,length,width:3,angle,n,conf:'D'})
 for(let i=0;i<n;i++)for(let e of [-1,1]){
  const t=(i-(n-1)/2)*spacing
  seats.push({table:id,x:x+dx*t-dy*e*2.52,y:y+dy*t+dx*e*2.52,angle:angle-90*e,conf:'D'})
 }
}
for(const e of [-1,1]){
 for(const i of [-2,-1,0,1,2,3]){
  const x=xp+i*pitchX
  columns.push([x,e*yp])
  if(i>=1)columns.push([x,e*10.83])
 }
 columns.push([xp+4*pitchX,e*10.83])
 if(e<0){
  for(const i of [-2,-1,0,1,2])table(xp+(i-.5)*pitchX+(i===-2?.32:i===2?-.46:0),e*23.32,10,90)
  table(687.76,-19.28,6,90,2.035)
  table(687.76,-30.29,3,90,2.24)
  for(const x of [651,670,689])table(x,e*39,x===689?8:7,0)
 }else{
  // Aft cloth corners in Fig 113 project to 660.5, 669.1, 679.5.
  // Leave the pedestal free between the two runs of cloth.
  for(const x of [644.46])table(x,23.32,10,90)
  for(const x of [651.76,659.07,667.62,678.0,686.42]){
   table(x,19.28,6,90,2.035)
   table(x,30.29,3,90,2.24)
  }
  for(const x of [644.46,651.76,659.07,667.62,678.0,686.42,695.25])table(x,39.17,3,90,2.17)
 }
 table(700.3,e*18.39,6,90,1.84)
 table(687.5,e*6.13,14,0)
 // Figure 113 shows staggered rows. Points near the camera use the
 // measured ceiling fittings. Other stations follow the 9 ft repeat.
 for(let i=-2;i<=4;i++){
  const x=664.5+i*9.15
  if(x<694)for(const y of [28.8,35.6])lamps.push([x,e*y])
  for(const y of [15.4,20.3])lamps.push([x,e*y])
  if(x<690)lamps.push([x+4.8,e*32.1])
  if(x<699)lamps.push([x+4.8,e*38.9])
 }
}
for(const x of [674,683,692,701])lamps.push([x,0])
// Back projection of the 14 lamp centres on the 1360 pixel wide crop.
// In the first layout three visible fittings were over two feet off.
for(const [x,y] of [[669.3,38.9],[679.2,38.8],[690.5,38.6],[664.4,35.6],[673.9,35.4],[669.3,32.1],[678.4,31.9],[664.6,28.8],[673.9,28.5],[683.9,28.0],[664.6,25.2],[669.4,20.1],[664.5,20.3],[664.6,15.4]]){
 const dist=([u,v])=>Math.hypot(u-x,v-y)
 const nearest=lamps.reduce((a,b)=>dist(a)<dist(b)?a:b)
 if(dist(nearest)<3.05){nearest[0]=x;nearest[1]=y}else lamps.push([x,y])
}
if(seats.length!==394)throw Error(seats.length)
const holes=OP.filter(o=>o.id==='plain-well-D-9').map(o=>[...o.x_ft,...o.y_ft])
const model={units:'ft',id:room.id,outline,edges,landing,ports,holes,columns,tables,seats,lamps,piano:[668.38,.42,52/12],cap,g}
writeFileSync(root+'plan.json',JSON.stringify(model,null,1))
console.log(outline.length,edges.length,ports.length,columns.length,tables.length,seats.length,lamps.length)
console.log('orientation',outline.reduce((s,[x,y],i)=>{let [a,b]=outline[(i+1)%outline.length];return s+x*b-y*a},0)/2,ports[0])
console.log('conflicts',seats.filter(s=>columns.some(([x,y])=>Math.hypot(s.x-x,s.y-y)<1.48)))
