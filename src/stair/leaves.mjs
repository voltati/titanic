// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs'
import {World,ship,collider,height} from '../../viewer/physics.ts'
import {Door} from '../../viewer/zones.ts'
import {load} from '../../viewer/world.ts'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'join',dir='../../parts/stair/'+folder+'/public/',m=JSON.parse(fs.readFileSync(dir.slice(3)+'ship-manifest.json')),world=new World()
const near=process.argv[3]==='near',doors=[]
for(const z of m.zones){
 if(z.bounds[1][0]<88||z.bounds[0][0]>107||z.bounds[1][2]<24||z.bounds[0][2]>30)continue
 const model=k=>process.argv[5]==='latest'&&z.id==='plain-S2-A'?'../../export/plain/plain-S2-A-'+k+'.glb':process.argv[4]==='test'&&z.id==='stair-A'?'../../parts/stair/return/stair-A-'+k+'.glb':dir+z[k]
 if(process.argv[4]!=='omit'||z.id!=='stair-A')world.solids.add(collider(await load(model('collision'))))
 if(near?z.id!=='plain-S2-A':!['stair-A','stair-boat'].includes(z.id))continue
 const obj=await load(model('full'));obj.updateMatrixWorld(true)
 obj.traverse(o=>{if(o.userData.door==='hinge'&&(!near||(/A-u77|A-u552/.test(o.name)&&Math.abs(Math.abs(o.position.z/.3048)-19)<.5)))doors.push(new Door(o,world))})
}
console.log('leaves',doors.length)
assert.equal(doors.length,near?2:11)
for(const door of doors)door.settle()
const fail=[]
for(const d of doors){
 const pt=t=>d.sill.clone().addScaledVector(d.through,t);const orig=d.sill.x
 const go=dir=>{
  world.teleport(pt(-dir*.59))
  for(let i=0;i<110;i++){
   const v=pt(dir*.59).sub(world.feet).setY(0)
   if(v.length()<.025)return true
   if(!world.grounded||world.clearance(world.feet)<height)return false
   world.step(v.clampLength(0,1.5/90),1/90)
  }
  return false
 }
 console.log(d.object.name,d.sill.toArray().map(t=>t/.3048));const shut=!go(1)
 d.toggle()
 for(let i=0;i<80;i++)d.animate(1/90,false)
 const a=go(1),b=go(-1)
 if(near){
  for(const off of [-.35,-.2,-.1,.1,.2,.35]){d.sill.x=orig+off*.3048;console.log(d.object.name,'offset',off,go(1),go(-1))}
  d.sill.x=orig
 }
 console.log(d.object.name,'leads',d.leads,'shut',shut,'open',d.t,'passes',a,b)
 if(!shut||!d.leads||!a||!b||d.t!==1)fail.push(d.object.name)
 d.set(false);d.animate(1,true);d.settle()
}
assert.deepEqual(fail,[])
