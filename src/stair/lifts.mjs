// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import {World,ship,collider} from '../../viewer/physics.ts'
import {Door} from '../../viewer/zones.ts'
import {Rides} from '../../viewer/ride.ts'
import {load} from '../../viewer/world.ts'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'join',withE=['joinE','joint-0500'].includes(folder)
const dir='../../parts/stair/'+folder+'/public/',m=JSON.parse(fs.readFileSync(dir.slice(3)+'ship-manifest.json')),world=new World()
const active=new Map(),lifts=[],doors=[]
for(const z of m.zones){
 if(z.bounds[1][0]<90||z.bounds[0][0]>95||z.bounds[1][2]<13||z.bounds[0][2]>26)continue
 world.solids.add(collider(await load(dir+z.collision)))
 if(z.id!=='stair-lifts')continue
 const obj=await load(dir+z.full);obj.updateMatrixWorld(true)
 obj.traverse(o=>{if(o.userData.lift)lifts.push(o);if(o.userData.gate)doors.push(new Door(o,world))})
 active.set(z.id,{doors,lifts})
}
const rides=new Rides(world,{active,zones:m.zones,busy:false,solidAt:()=>true,distance:(z,p)=>Math.hypot(...[p.x,-p.z,p.y].map((x,i)=>Math.max(0,z.bounds[0][i]-x,x-z.bounds[1][i])))})
console.log('cars',lifts.length,'gates',doors.length)
assert.equal(lifts.length,3);assert.equal(doors.length,withE?15:12)
const cars=m.links.filter(l=>l.car?.startsWith('Lift_car_'));assert.equal(cars.length,3)

// Check the stationary shaft and sill before a moving car or gate enters the world.
for(const l of cars){
 const low=ship(l.stops[0].foot),top=ship(l.stops.at(-1).foot)
 let shaft=Infinity
 for(const x of [-.45,0,.45])for(const y of [-.45,0,.45])
  shaft=Math.min(shaft,world.clearance(low.clone().setX(l.at[0]+x).setZ(-l.at[1]+y)))
 console.log(l.id,'shaft',shaft,'minimum',top.y-low.y+1.8)
 assert.ok(shaft>=top.y-low.y+1.8)
 for(const s of l.stops){
  const p=ship(s.foot)
  let min=Infinity
  for(let i=0;i<=100;i++)min=Math.min(min,world.clearance(p.clone().setX(p.x+(l.at[0]-p.x)*i/100)))
  console.log(l.id,s.deck,'sill clearance',min)
  assert.ok(min>=1.8)
 }
}
for(const l of cars){
 const stops=l.stops;assert.equal(stops.length,withE?5:4)
 for(const [i,s] of stops.entries()){
  const p=ship(s.foot),fl=world.floor(p,.3,.45),g=doors.filter(d=>d.gate===l.id&&d.object.userData.stop===s.deck)
  assert.ok(g.length===1&&Math.abs(fl-p.y)<.015&&world.clearance(p)>1.8&&rides.built(s))
  console.log(l.id,s.deck,'gates',g.length,'landing delta',fl-p.y,'headroom',world.clearance(p),'available',rides.built(s))
 }
 const seq=withE?['A','E','A','B','C','D','E','D','A']:['A','B','C','D','A']
 for(let i=1;i<seq.length;i++){
  const a=stops.findIndex(s=>s.deck===seq[i-1]),b=stops.findIndex(s=>s.deck===seq[i])
  world.teleport(ship(stops[a].foot));rides.take(l,a,b);let ticks=0,opens=new Set()
  while(rides.active&&ticks++<4000){rides.step(1/90);for(const d of doors){d.animate(1/90,false);if(d.t===1)opens.add(d.object.userData.stop)}}
  const dist=world.feet.distanceTo(ship(stops[b].foot))
  console.log(l.id,seq[i-1],seq[i],ticks,dist,[...opens])
  assert.ok(ticks<4000&&dist<.055&&opens.has(seq[i-1])&&opens.has(seq[i])&&doors.every(d=>!d.t))
 }
}
