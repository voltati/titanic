// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {World,ship,coords,height} from '../../viewer/physics.ts'
import {S,J,KEY} from './rooms.mjs'
const joined=await joinedModel(),world=new World(),ft=.3048
world.solids.add(joined.solid)
for(const D of process.argv.slice(2)){
 const r=J('parts/plain/skin-0500/joined-'+D+'.json')
 if(JSON.stringify(r.joinedFiles)!==JSON.stringify(joined.files))throw Error('Different join')
 for(const [kind,items] of [['floor',r.gapList],['low',r.lowList]]){
  let clear=0,bad=0
  for(const [id,X,Y] of items){
   const x=Math.floor(X)+.375,y=Math.floor(Y)+.375
   const p=ship([x*ft,y*ft,S.deckZ(KEY[D],x,y)*ft])
   const f=world.floor(p,.3,.4)
   const q=world.resolve(p.clone())
   const pushed=q.distanceTo(p),z=world.floor(q,.3,.4)
   if(pushed<.001)clear++
   if(!isFinite(z)||world.clearance(q)<height)bad++
   console.log(kind,id,x,y,'delta m',+(f-p.y).toFixed(4),'push m',+pushed.toFixed(4),'resolved',coords(q).map(v=>+(v/ft).toFixed(3)),+(z-q.y).toFixed(4))
  }
  console.log(D,kind,items.length,'standable before resolution',clear,'missing floor or low after resolution',bad)
 }
}
