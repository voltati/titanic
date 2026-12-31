// SPDX-License-Identifier: GPL-3.0-or-later
import {ROOT,S} from './rooms.mjs'
import {loadWorld} from '../../viewer/world.ts'
import {ship,coords} from '../../viewer/physics.ts'
process.chdir(ROOT+'parts/plain/check/snapshot')
const world=await loadWorld('public/ship-manifest.json')
let pass=0
for(const sign of [-1,1])for(const axis of [13.9,27.5,32.1])for(const d of [1,-1]){
 const y=axis*sign,foot=x=>ship([x*.3048,y*.3048,S.deckZ('D',x,y)*.3048])
 const a=foot(482.7-2.6*d),b=foot(482.7+2.6*d)
 world.teleport(a)
 let issue=''
 for(let i=0;i<180;i++){
  const delta=b.clone().sub(world.feet).setY(0)
  if(delta.length()<.025)break
  const h=world.feet.y
  world.step(delta.clampLength(0,1.5/60),1/60)
  if(!world.grounded||Math.abs(h-world.feet.y)>.2){issue='floor';break}
  if(world.clearance(world.feet)<1.8){issue='headroom';break}
 }
 if(!issue&&world.feet.distanceTo(b)>.05)issue='stuck'
 console.log(y,d===1?'into pantry':'into saloon',issue||'pass',coords(world.feet).map(v=>+(v/.3048).toFixed(3)))
 if(!issue)pass++
}
console.log(pass,'of 12')
