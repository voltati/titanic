// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from '../plain/join-model.mjs'
import {World,ship,coords,height} from '../../viewer/physics.ts'
import fs from 'node:fs'
const root=process.env.SHIP_OUT||'parts/stair/cprobe/public'
process.env.SHIP_OUT=root
const {solid}=await joinedModel(),world=new World()
world.solids.add(solid)
const FT=.3048,M=JSON.parse(fs.readFileSync('export/stair-manifest.json')),d=JSON.parse(fs.readFileSync('records/datum.json'))
for(const o of JSON.parse(fs.readFileSync('records/openings.json')).openings){
 if(o.owner!=='stair'||o.kind==='window'||!/corridor-|A-side-|A-vest-stbd-outer|boat-gym/.test(o.id))continue
 const avg=([a,b])=>(a+b)/2,x=avg(o.x_ft),y=avg(o.y_ft),e=o.wall_plane==='x'?(x>320?1:-1):0,f=e?0:Math.sign(y),D=d.decks_amidships[o.deck]
 const pt=t=>{const a=x+t*e,b=y+t*f,h=D.z_side_ft+d.sheer.k.CBA.fwd*((a-426)/425)**2+(D.z_centre_ft-D.z_side_ft)*(1-(b/46)**2);return ship([a*FT,b*FT,h*FT])}
 const go=(s,t)=>{world.teleport(pt(s));for(let i=0;i<240;i++){const v=pt(t).sub(world.feet).setY(0);if(v.length()<.025)return 'ok'
 if(!world.grounded||world.clearance(world.feet)<height)return 'height/floor'
 world.step(v.clampLength(0,1.5/90),1/90)}return 'stop '+coords(world.feet).map(t=>(t/FT).toFixed(2))}
 console.log(o.id,go(6,1.1),go(-2,3),go(3,-2))
}
const D=d.decks_amidships.C,point=([x,y])=>ship([x*FT,y*FT,FT*(D.z_side_ft+d.sheer.k.CBA.fwd*((x-426)/425)**2+(D.z_centre_ft-D.z_side_ft)*(1-(y/46)**2))])
const failures=[]
for(const side of [-1,1])for(const aft of [false,true])for(const back of [false,true]){
 const y=(aft?25.25:21)*side,pts=[[331.6,-4],[331.6,y],...(aft?[[345,y]]:[[313,y],[288,y]])]
 if(back)pts.reverse()
 world.teleport(point(pts[0]));let h=10,err='',ticks=0
 for(const target of pts.slice(1)){
  for(let i=0;i<1100;i++){
   const v=point(target).sub(world.feet).setY(0);if(v.length()<.025)break
   h=Math.min(h,world.clearance(world.feet));ticks++
   if(i===1099||!world.grounded||h<height){err='stopped at '+coords(world.feet).map(t=>(t/FT).toFixed(2)).join(',');break}
   world.step(v.clampLength(0,1.5/90),1/90)
  }
  if(err)break
 }
 console.log('C',side,aft?'aft':'forward',back?'in':'out',ticks,h.toFixed(3),err||'ok')
 if(err)failures.push(err)
}
if(failures.length)process.exitCode=1
