// SPDX-License-Identifier: GPL-3.0-or-later
// Test whether the driver reaches every waypoint. This dry run has no frame timings.
import { open } from './browser.mjs'
import { walkPath } from './walk-path.mjs'
import { readFileSync } from 'node:fs'
const points=JSON.parse(readFileSync('ship-route.json','utf8')), b=await open({width:640,height:360})
try {
  await b.go('?data=ship-manifest')
  await b.page.addScriptTag({content:walkPath.toString()})
  const result=await b.page.evaluate(async points=>{
    const {world,state,zones,T}=app
    document.getElementById('aboard').click()
    state.ready=false
    const [x,y,z]=points[0]
    world.teleport(new T.Vector3(x,z,-y))
    await zones.settle(world.feet)
    state.ready=true
    const turn=new MessageChannel()
    let queue=[]
    app.smooth.render=()=>{}
    window.requestAnimationFrame=f=>queue.push(f)
    await new Promise(r=>setTimeout(r,150))
    window.pathClock=performance.now()
    turn.port1.onmessage=()=>{
      window.pathClock+=33.333
      const callbacks=queue
      queue=[]
      for(const f of callbacks) f(window.pathClock)
      setTimeout(()=>turn.port2.postMessage(0),0)
    }
    turn.port2.postMessage(0)
    const walk=await window.walkPath(points)
    const nearDoors=[],blocking=[],missing=[]
    for(const entry of zones.active.values()){
      for(const d of entry.doors)if(d.sill.distanceTo(world.feet)<3)
        nearDoors.push({name:d.object.name,open:d.open,leads:d.leads,at:d.sill.toArray(),dist:d.centre.distanceTo(world.feet)})
      for(const t of entry.trees) if(world.touches(t,world.feet.clone().add(new T.Vector3(.05,0,0))))blocking.push(entry.zone.id)
    }
    for (const z of zones.zones) if(zones.distance(z,world.feet)<.5&&!zones.active.get(z.id)?.trees.length)missing.push(z.id)
    return {...walk,failed:[...zones.failed],feet:world.feet.toArray(),nearDoors,blocking,missing}
  },points)
  console.log(JSON.stringify(result),b.problems)
  if(result.stuck||result.failed.length||b.problems.length)process.exitCode=1
} finally { await b.close() }
