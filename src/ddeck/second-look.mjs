// SPDX-License-Identifier: GPL-3.0-or-later
// node src/ddeck/second-look.mjs <prefix>. Ship feet, eye 1.65 m above the floor. Reads the private site only.
import {open} from '../../viewer/browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const prefix=process.argv[2],out='reviews/ddeck-crops/second-release3';mkdirSync(out,{recursive:true})
const cams=[
 ['room',[691,0],[668,0],1.65],['joint-port',[678,-4.5],[668,-4.5],1.7],['joint-stbd',[678,5.35],[668,5.35],1.7],
 ['far-port',[672,-18],[638,-19],1.5],['fwd-stbd',[662,20],[637,22],1.5],['side-port',[665,-22],[665,-45],1.5],['side-stbd',[688,22],[680,45],1.5],
 ['aft',[688,0],[710,0],1.7],['aft-stbd',[696,18],[712,34],1.5],['casing-fwd',[647,0],[668,0],1.7],['landing',[716,6],[709,-4],1.7],['landing-port',[715,-7],[718,8],1.7],['lamp',[690,-5],[694,-6],2.7]]
const b=await open({width:1600,height:1000,extra:{build:'../parts/ddeck/second/site'}})
try{
 await b.go('?data=ship-manifest')
 await b.page.click('#aboard')
 await b.page.waitForFunction(()=>window.app?.state?.ready)
 await b.page.evaluate(async()=>{await app.visit(app.places.findIndex(p=>p[1]==='Second class dining saloon'))})
 await b.page.waitForTimeout(5000)
 for(const [name,from,to,up] of (process.argv[3]?JSON.parse(process.argv[3]):cams)){
  const r=await b.page.evaluate(async([from,to,up])=>{
   const {zones,world,state}=app,m=.3048,deck=17.2
   const feet=new app.T.Vector3(from[0]*m,deck+.05,-from[1]*m)
   world.teleport(feet);await zones.settle(world.feet)
   const dx=(to[0]-from[0])*m,dz=-(to[1]-from[1])*m
   state.yaw=Math.atan2(-dx,-dz);state.pitch=Math.atan2(up-1.65,Math.hypot(dx,dz))
   return {y:world.feet.y,failed:[...zones.failed]}
  },[from,to,up])
  await b.page.waitForTimeout(2500)
  await b.page.screenshot({path:`${out}/${prefix}-${name}.png`})
  console.log(name,r.y.toFixed(2),r.failed.join())
 }
 console.log(JSON.stringify(b.problems.slice(0,3)))
}finally{await b.close()}
