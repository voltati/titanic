// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import {World,ship,coords,collider,height,FOOT,doorPose} from '../../../viewer/physics.ts'
import {load} from '../../../viewer/world.ts'
import {Door} from '../../../viewer/zones.ts'
import {Rides} from '../../../viewer/ride.ts'
process.chdir('viewer')
const J=f=>JSON.parse(fs.readFileSync('../'+f)),D='parts/stair/after/',w=process.argv[2]||'after'
const [start,end,bot,top]=({after:[541,577,63,96],forward:[641,660,36,101],aft:[717,735,28,83]})[w];
let m=J(D+'export/stair-manifest.json'),s=J(D+'state.json'),world=new World(),doors=[],lifts=[],active=new Map(),zones=[],routes=Object.entries(s.routes).filter(([k])=>w==='after'?['port','starboard'].includes(k):k.startsWith(w))
const joined=!!process.env.JOINED
for(const [root,file] of joined?[[D+'public/','ship']]:[[D+'export/','stair'],['parts/plain/dog-test/plain/','plain'],['parts/hull/joint-0700/export/','hull/hull']]){
 for(const z of J(root+file+'-manifest.json').zones){
  const [a,b]=z.bounds;if(a[0]>end*.3048||b[0]<start*.3048||a[2]>top*.3048||b[2]<bot*.3048)continue
  zones.push(z)
  const path=k=>'../../'+root+z[k]
  world.solids.add(collider(await load(path('collision'))))
  if(z.id.startsWith('plain-')||z.id==='forward-lift'||z.id.startsWith('adeck-')){
   const v=await load(path('full'));v.updateMatrixWorld(true)
   v.traverse(o=>{if(o.userData.lift)lifts.push(o);if(o.userData.gate)doors.push(new Door(o,world));else if(o.userData.door){doorPose(o,1);world.solids.add(collider(o))}})
   if(z.id==='forward-lift')active.set(z.id,{doors,lifts})
  }
 }
}
console.log(w,zones.map(z=>z.id))
if(joined&&w==='after'){
 const stops=routes[0][1]
 for(const y of [-13.2,13.3])routes.push(['A vestibule '+y,[553,570,576].map(x=>[x*.3048,y*.3048,stops[0][2]+.004])])
}
if(!routes.length||!zones.some(z=>z.id.startsWith(w+'-')))throw new Error('incomplete assembly')
let fail=0
for(const [name,r] of routes)for(const way of [1,-1]){
 const route=way===1?r:[...r].reverse();world.teleport(ship(route[0]))
 let min=Infinity,step=0,ticks=0,issue='',idx=0
 outer:for(const target of route.slice(1)){
  idx++;const goal=ship(target),p=world.feet
  let limit=Math.ceil(p.distanceTo(goal)*140)+200
  while(limit-->0){
   const d=goal.clone().sub(p).setY(0)
   if(d.length()<.025&&Math.abs(goal.y-p.y)<.06)break
   const probe=p.clone().add(d.clone().normalize().multiplyScalar(FOOT)),floor=world.floor(probe,.24,.25)
   if(isFinite(floor)){const h=world.clearance(probe.setY(floor)); min=Math.min(min,h);if(h<height){issue='headroom';break outer}}
   const before=p.y;world.step(d.clampLength(0,1.5/90),1/90);ticks++;step=Math.max(step,Math.abs(before-p.y))
   if(!world.grounded||step>.200001){issue=world.grounded?'step':'lost floor';break outer}
  }
  if(limit<0){issue='stuck';break}
 }
 const at=coords(world.feet).map(t=>+(t/.3048).toFixed(3));console.log(name,way,idx,ticks,min,step,issue||'pass',at)
 if(issue)fail++
}
if(w==='forward'){
 const rides=new Rides(world,{active,zones,busy:false,solidAt:()=>true,distance:(z,p)=>Math.hypot(...[p.x,-p.z,p.y].map((x,i)=>Math.max(0,z.bounds[0][i]-x,x-z.bounds[1][i])))})

 const l=(joined?J(D+'public/ship-manifest.json'):m).links.find(l=>l.id==='second-waygood');console.log('cars',lifts.length,'gates',doors.length)
 if(doors.length!==6||lifts.length!==1)fail++
 const base=ship(l.stops[0].foot),top=ship(l.stops.at(-1).foot)
 let shaft=Infinity
 for(const x of [-.8,0,.8])for(const y of [-.72,0,.72])
  shaft=Math.min(shaft,world.clearance(base.clone().setX(l.at[0]+x).setZ(-l.at[1]+y)))
 console.log('shaft',shaft,'requires',top.y-base.y+7.08*.3048)
 if(shaft<top.y-base.y+7.08*.3048)fail++
 for(const t of l.stops){
  const p=ship(t.foot),fl=world.floor(p,.3,.45);let h=Infinity
  for(let i=0;i<101;i++)h=Math.min(h,world.clearance(p.clone().setX(p.x+(l.at[0]-p.x)*i/100)))
  console.log(t.deck,fl-p.y,h,rides.built(t));if(!rides.built(t)||h<1.8||Math.abs(fl-p.y)>.015)fail++
 }
 rides.settle();for(const d of doors)d.settle()
 let trips=0,samples=0,gap=0,clear=Infinity,offset=0
 const seen=new Set()
 for(let a=0;a<6;a++)for(let b=0;b<6;b++)if(a!==b){
  world.teleport(ship(l.stops[a].foot));rides.take(l,a,b);let ticks=0,opens=new Set()
  while(rides.active&&ticks++<6000){rides.step(1/90);for(const d of doors){d.animate(1/90,false);if(d.t===1){
   const deck=d.object.userData.stop
   opens.add(deck)
   if(seen.has(deck))continue
   seen.add(deck);rides.settle()
   const p=ship(l.stops.find(s=>s.deck===deck).foot)
   for(const y of [0,-.85,.85,-1.36,1.36])for(let i=0;i<=200;i++){
    const q=p.clone().setX(p.x+(l.at[0]-p.x)*i/200).setZ(p.z-y*.3048)
    const floor=world.floor(q,.12,.15)
    samples++
    if(!isFinite(floor)){gap++;console.log('missing',deck,q.x/.3048);continue}
    if(Math.abs(floor-p.y)>.015)console.log('level',deck,y,q.x/.3048,floor-p.y);offset=Math.max(offset,Math.abs(floor-p.y))
    clear=Math.min(clear,world.clearance(q.setY(floor)))
   }
  }}}
  trips++;const dist=world.feet.distanceTo(ship(l.stops[b].foot))
  if(ticks>=6000||dist>.055||!opens.has(l.stops[a].deck)||!opens.has(l.stops[b].deck)||doors.some(d=>d.t)){console.log('failed ride',a,b,ticks,dist,[...opens]);fail++}
 }
 console.log({trips,openStops:seen.size,samples,gap,clear,offset})
 if(trips!==30||seen.size!==6||samples!==6030||clear<height||gap||offset>.015)fail++
}
console.log('failures',fail);process.exitCode=Number(!!fail)
