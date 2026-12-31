// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {World,ship,coords,height} from '../../viewer/physics.ts'
import {S,J,KEY} from './rooms.mjs'
const joined=await joinedModel(),world=new World(),ft=.3048
world.solids.add(joined.solid)
const r=J('parts/plain/skin-0500/initial/joined-T.json')
let falls=0,walks=0
for(const [id,X,Y] of [...r.gapList,...r.lowList]){
 const x=Math.floor(X)+.375,y=Math.floor(Y)+.375,s=Math.sign(y)
 let tested=0
 for(const angle of [-.25,0,.25]){
  const dir=ship([angle,s,0]).normalize()
  const at=ship([x*ft,y*ft,S.deckZ(KEY.T,x,y)*ft])
  for(const dist of [.55,.8,1.1,1.4,1.7]){
   const p=at.clone().addScaledVector(dir,-dist),f=world.floor(p,.3,.4)
   if(!isFinite(f)||Math.abs(f-at.y)>.02)continue
   p.y=f
   if(world.resolve(p.clone()).distanceTo(p)>.001||world.clearance(p)<height)continue
   world.teleport(p)
   for(let i=0;i<110;i++){
    world.step(dir.clone().multiplyScalar(1.55/60),1/60)
    if(!world.grounded||world.feet.y<at.y-.2){
     console.log('lost floor',id,x,y,angle,coords(world.feet).map(v=>+(v/ft).toFixed(3)))
     falls++;break
    }
   }
   tested++;walks++;break
  }
 }
 if(!tested)console.log('no clear approach',id,x,y)
}
console.log(walks,'walks',falls,'falls')
if(falls)process.exitCode=1
