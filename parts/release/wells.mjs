// SPDX-License-Identifier: GPL-3.0-or-later
// The four outside ladders and four doors of the wells, there and back. Copy of parts/exterior-ends/row42/access.mjs. The poop ladder foot is at X 766 since ends r8c, so the point in front of it is X 764.
// Run from ROOT with node --experimental-strip-types, under tools/bk.
import {load} from '../../viewer/world.ts'
import {World,collider,ship,coords,FOOT,height} from '../../viewer/physics.ts'
import {Z} from '../../src/hull/kit.mjs'
import {readFileSync as read} from 'node:fs'
import {doorPose} from '../../viewer/physics.ts'
const w=new World(),dir='../../'+process.env.SHIP_OUT+'/'
process.chdir('viewer')
const manifest=JSON.parse(read('public/'+dir+'ship-manifest.json'))
let doors=0
for(const z of manifest.zones){
 w.solids.add(collider(await load(dir+z.collision)))
 if(!/^(plain|hull)-S[17]-[BC]$/.test(z.id))continue
 const scene=await load(dir+z.full)
 scene.traverse(o=>{
  if(o.userData.door){
   doorPose(o,1);w.solids.add(collider(o));doors++
   const [x,y]=coords(o.position).map(q=>q/.3048)
   if(Math.abs(x-121.5)<.3||Math.abs(x-775.6)<.5)console.log(z.id,o.name,x,y)
  }
 })
}
console.log('collision zones',manifest.zones.length,'open leaves in C and B ends',doors)
const ft=.3048, target=([d,x,y,h=0])=>ship([x*ft,y*ft,(Z(d,x,y)+h)*ft])
// Since hull r9b the forecastle ladders are longer and X 133 lies inside them. The shared walk stairs.json starts at 137.5 too.
const FORE_FOOT=137.5
let pass=0,fail=0
function walk(name,route){
 w.teleport(target(route[0]))
 let ticks=0,issue=''
 for(const point of route.slice(1)){
   const end=target(point),p=w.feet
   let limit=Math.ceil(p.distanceTo(end)*120)+200
   while(limit-->0){
     const d=end.clone().sub(p).setY(0)
     if(d.length()<.025&&Math.abs(p.y-end.y)<.06)break
     const probe=p.clone().add(d.clone().normalize().multiplyScalar(FOOT))
     const y=w.floor(probe,.24,.25)
     if(isFinite(y)&&w.clearance(probe.setY(y))<height){issue='headroom';break}
     const prev=p.y
     w.step(d.clampLength(0,1.5/90),1/90);ticks++
     if(!w.grounded||prev-p.y>.2){issue=w.grounded?'drop':'lost floor';break}
   }
   if(limit<0)issue='stuck'
   if(issue){console.log(name,issue,'at',coords(p).map(v=>(v/ft).toFixed(2)).join(),'to',point.join());fail++;return}
 }
 console.log(name,'pass',ticks);pass++
}
function both(name,...route){walk(name,route);walk(name+' back',route.slice().reverse())}
for(const s of [-1,1]){
 const y=s>0?16.8:-18.2
 both('fore ladder '+s,['B',118,y],['B',124,y],['C',FORE_FOOT,y],['C',151,y])
 both('aft ladder '+s,['C',752,22.8*s],['C',764,22.8*s],['B',776.8,22.8*s],['B',779,22.8*s])
 const p=s>0?10.366:-10.399,t=s>0?11.45:-11.50
 both('fore door '+s,['C',130,12.7*s],['C',125,12.7*s],['C',123,p],['C',120.15,p])
 // The starboard leaf hangs in the hull since r9d and opens to 60 degrees, toward X 773.6, Y 10.8. The path goes round it, as its README says.
 both('aft door '+s,['C',763,12.2*s],['C',774,s>0?11.7:t],['C',778,t])
}
console.log({pass,fail}); if(fail)process.exitCode=1
