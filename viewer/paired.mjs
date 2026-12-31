// SPDX-License-Identifier: GPL-3.0-or-later
// Alternate the two builds over the same forty-second path in ten-second sections.
// Freeze the inactive page, including its uploads, during the other page's turn.
import { writeFileSync, realpathSync } from 'node:fs'
import { open } from './browser.mjs'
import { PATH } from './flight-path.mjs'
import { gpu, waitForClear } from './gpu.mjs'
import { annotate, assess, split, line } from './rates.mjs'
const folder = process.argv[2], check = process.argv.includes('--check')
const clock = gpu()
const builds = [
  {name:'live',build:'dist',frames:[]},
  {name:'flight',build:process.env.SHIP_BUILD ?? 'next',frames:[]},
]
async function setup(job) {
  const b = job.browser = await open({extra:{build:job.build}})
  await b.go('?data=ship-manifest')
  await b.page.click('#aboard')
  await b.page.evaluate(async path=>{
    const { state,world,zones,T }=app
    app.setFree(true)
    const curve=k=>new T.CatmullRomCurve3(path.map(p=>new T.Vector3(p[k],p[k+2]-(k?0:1.65),-p[k+1])))
    const eye=curve(0), target=curve(3)
    window.aim=u=>{
      world.feet.copy(eye.getPoint(u))
      const d=target.getPoint(u).sub(world.feet)
      state.yaw=Math.atan2(-d.x,-d.z)
      state.pitch=Math.atan2(d.y-1.65,Math.hypot(d.x,d.z))
    }
    aim(0)
    await zones.settle(world.feet)
    await new Promise(r=>setTimeout(r,1500))
    const tick=zones.tick.bind(zones)
    zones.tick=(...args)=>{if(!state.manual)tick(...args)}
    state.manual=true
  },PATH)
}
async function section(job,index) {
  const result=await job.browser.page.evaluate(async ({index,check})=>{
    const {state,zones,stats,renderer}=app, frames=[]
    const raf=()=>new Promise(requestAnimationFrame)
    aim(index/4)
    state.manual=false
    const start=await raf()
    let last=start
    do {
      const now=await raf()
      const progress=check?1:Math.min(1,(now-start)/10000)
      const u=(index+progress)/4
      aim(u)
      if(!check)frames.push({
        t:performance.timeOrigin+now,ms:now-last,leg:Math.min(9,Math.floor(u*10)),
        width:app.smooth.drawn?.x||renderer.domElement.width,height:app.smooth.drawn?.y||renderer.domElement.height,
        busy:zones.busy,shadow:!!zones.shadow?.calls,calls:stats.calls,triangles:stats.triangles,
      })
      last=now
    } while (!check && last-start<10000)
    state.manual=true
    return {frames,failed:[...zones.failed]}
  },{index,check})
  if (!check) annotate(result.frames,clock)
  job.frames.push(...result.frames)
  job.failed=result.failed
}
try {
  const setupResults=await Promise.allSettled(builds.map(setup))
  for (const result of setupResults) if (result.status==='rejected') throw result.reason
  if(!check) {
    // The pair of flights takes 80 seconds. Keep the team's four-minute cap.
    const left=process.env.ROUND_START?Math.max(0,150-(Date.now()/1000-Number(process.env.ROUND_START))):300
    await waitForClear(Math.min(left,Number(process.env.PL1_WAIT ?? 300)))
  }
  for(let i=0;i<4;i++) for(const j of (i%2 ? [1,0] : [0,1])) await section(builds[j],i)
  for(const {name,build,frames,failed,browser} of builds) {
    if(check) {
      if(failed.length || browser.problems.length)throw Error(JSON.stringify([...failed,...browser.problems]))
      console.log(name,'passed all camera switches')
      continue
    }
    const result=assess(frames,true)
    result.failures.push(...failed,...browser.problems)
    const legs=PATH.slice(1).map((p,i)=>{
      const part=frames.filter(f=>f.leg===i)
      if(!part.length)result.failures.push('missing leg '+(i+1))
      return {to:p.slice(0,3),...split(part)}
    })
    const summary={auto:true,build:realpathSync(build),...result,legs,
      maxCalls:Math.max(...frames.map(f=>f.calls)),maxTriangles:Math.max(...frames.map(f=>f.triangles))}
    writeFileSync(folder+'/'+name+'.json',JSON.stringify({...summary,frames}))
    console.log(line(name,result),'peak',summary.maxTriangles,'triangles and',summary.maxCalls,'calls')
    legs.forEach((leg,i)=>console.log(line(name+' leg '+(i+1)+' to '+leg.to,leg)))
    for(const f of result.failures) console.log(name==='live'?'baseline':'FAIL',name,f)
    if(name==='flight' && result.failures.length)process.exitCode=1
  }
} finally {
  clock.stop()
  await Promise.all(builds.map(j=>j.browser?.close()))
}
