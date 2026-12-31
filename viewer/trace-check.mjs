// SPDX-License-Identifier: GPL-3.0-or-later
// Visit fixed points, settle all loads, count operations only. Run under bk --run.
import { open } from './browser.mjs'
import { instrument, attach } from './trace.mjs'
const b = await open({width:800,height:450})
try {
  await instrument(b.page)
  await b.go('?data=ship-manifest')
  await b.page.evaluate(attach)
  await b.page.click('#aboard')
  for (const p of [[-60,-160,45],[135,-230,60],[330,-120,35],[320,110,22],[135,190,30],[-40,60,14],[40,26,18],[120,22,26],[215,10,34],[150,-12,31],[70,-11,30.5]]) {
    console.log(JSON.stringify(await b.page.evaluate(async p => {
      const {world,zones,state,scene,daylight} = app
      app.setFree(true)
      world.feet.set(p[0],p[2]-1.65,-p[1])
      state.yaw = Math.atan2(p[0]-135,-p[1])
      const key = new Set(), tally = {p, sharedDisposals:0, near:0, whole:0, stage:{}, draw:{}}
      const count = () => tally.sharedDisposals++
      scene.traverse(o => { const e=o.material?.envMap; if (e) key.add(e) })
      key.forEach(t=>t.addEventListener('dispose',count))
      zones.events.length=0
      zones.update(world.feet)
      const frame = () => new Promise(requestAnimationFrame)
      let after=0
      do {
        await frame()
        const info = window.lastGL()
        tally.near+=+info.near; tally.whole+=+info.whole
        for (const k of ['stage','draw']) for(const [name,n] of Object.entries(info[k])) tally[k][name]=(tally[k][name]??0)+n
        ;(tally.loads??=[]).push(...info.events)
        if (!zones.busy) after++
      } while (after<4)
      key.forEach(t=>t.removeEventListener('dispose',count))
      tally.full = [...zones.active.values()].filter(e=>e.mode==='full').map(e=>e.zone.id)
      tally.errors = [...zones.failed]
      return tally
    },p)))
  }
  if (b.problems.length) {console.error(b.problems);process.exitCode=1}
} finally { await b.close() }
