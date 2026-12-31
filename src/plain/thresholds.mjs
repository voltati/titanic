// SPDX-License-Identifier: GPL-3.0-or-later
import {joinedModel} from './join-model.mjs'
import {S} from './rooms.mjs'
import {obstacles} from './obstacles.mjs'
const {solid}=await joinedModel()
for(const [x,y] of [[516,9.05],[585,5.65],[759,2.5]]){
 const hits=[]
 obstacles(solid.geometry,(u,v)=>S.deckZ('tank',u,v),(a,b)=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)))
 if(Math.hypot(a[0]+t*dx-x,a[1]+t*dy-y)<.83)hits.push([a,b])
 },true)
 console.log(x,hits.slice(0,5))
}
