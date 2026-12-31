// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {build} from './gen.mjs'
import {plan,draw} from './stairs.mjs'
import {grid} from './grid.mjs'
import {obstacles} from './obstacles.mjs'
const {solid}=await joinedModel(),P=plan()
for(const d of process.argv.slice(2)){
 const b=build(d,P); draw(d,b,P)
 const a=grid(b,P,d),j=grid(b,P,d,near=>obstacles(solid.geometry,b.zf,near,d==='T'))
 for(const r of b.R.sp){
  if(!b.R.walk(r)||!r.rings||r.cat==='stair'||j.target[r.i]>=0||a.target[r.i]<0)continue
  let last=-1,blocked=[]
  for(let k=a.target[r.i];k>=0;k=a.from[k]){
   if(!j.ok(k)&&last!==0)blocked.push(a.xy(k))
   last=+j.ok(k)
   if(j.from[k]!==-2)break
  }
  console.log(r.id,JSON.stringify(blocked.slice(-5)))
 }
}
