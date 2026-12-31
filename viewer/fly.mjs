// SPDX-License-Identifier: GPL-3.0-or-later
// Frame rate with the free camera at 1920x1080: once round the ship, down along her side, and over the open decks. About 45 s.
// ../tools/bk --alone node fly.mjs [out.json]      Ends with code 1 under 30 frames a second, over 100 ms, or over the budget.
import { writeFileSync } from 'node:fs'
import { open } from './browser.mjs'
import { instrument, attach } from './trace.mjs'
import { gpu, waitForClear } from './gpu.mjs'
import { annotate, assess, split, line } from './rates.mjs'
const b = await open(), trace = process.env.TRACE, clock = gpu(), auto = process.env.AUTO === '1'
import { PATH } from './flight-path.mjs'
try {
  if (trace) await instrument(b.page)
  await b.go('?data=ship-manifest' + (process.env.QUERY ?? ''))
  if (trace) await b.page.evaluate(attach)
  await waitForClear(Number(process.env.PL1_WAIT ?? 0))
  await b.page.click('#aboard')
  const r = await b.page.evaluate(async ([path, auto, trace]) => {
    const { app } = window, { state, world, zones, stats, T, renderer } = app
    app.setFree(true)
    if (!auto) stats.frames = [] // without this list the viewer lowers its resolution by itself when frames stay slow
    const parts = path.length - 1, seconds = 40, curve = (k) => new T.CatmullRomCurve3(path.map((p) => new T.Vector3(p[k], p[k + 2] - (k ? 0 : 1.65), -p[k + 1])))
    const eye = curve(0), look = curve(3), log = []
    world.feet.copy(eye.getPoint(0))
    const aim = (u) => { world.feet.copy(eye.getPoint(u)); const d = look.getPoint(u).sub(world.feet); state.yaw = Math.atan2(-d.x, -d.z); state.pitch = Math.atan2(d.y - 1.65, Math.hypot(d.x, d.z)) }
    aim(0)
    await new Promise((r) => setTimeout(r, 1500))
    for (let i = 0; i < 100 && zones.busy; i++) await new Promise((r) => setTimeout(r, 100))
    const t0 = await new Promise(requestAnimationFrame); let last = t0
    while (last - t0 < seconds * 1000) {
      const now = await new Promise(requestAnimationFrame)
      const u = Math.min(1, (now - t0) / 1000 / seconds)
      aim(u)
      log.push({ t:performance.timeOrigin+now, width:app.smooth.drawn?.x||renderer.domElement.width, height:app.smooth.drawn?.y||renderer.domElement.height, ...(trace && window.lastGL()), leg: Math.min(parts - 1, Math.floor(u * parts)), ms: now - last, busy: zones.busy, ratio: renderer.getPixelRatio(), shadow: zones.shadow.calls > 0, calls: stats.calls, triangles: stats.triangles })
      last = now
    }
    return { frames: log, failed: [...zones.failed] }
  }, [PATH, auto, !!trace])
  const {frames,failed} = r
  annotate(frames,clock)
  const result = assess(frames,auto)
  const legs = PATH.slice(1).map((p,i)=>{
    const part=frames.filter(f=>f.leg===i)
    if (!part.length) result.failures.push('missing leg '+(i+1))
    return {to:p.slice(0,3),...split(part),loading:part.filter(f=>f.busy).length,shadows:part.filter(f=>f.shadow).length}
  })
  result.failures.push(...failed,...b.problems)
  const summary={auto,...result,legs,maxCalls:Math.max(...frames.map(f=>f.calls)),maxTriangles:Math.max(...frames.map(f=>f.triangles))}
  if (trace) writeFileSync(trace,frames.map(f=>JSON.stringify(f)+'\n').join(''))
  if (process.argv[2]) writeFileSync(process.argv[2],JSON.stringify({...summary,frames}))
  console.log(line('flight',result))
  for (const [i,leg] of legs.entries()) console.log(line('leg '+(i+1)+' to '+leg.to,leg))
  console.log('Peak',summary.maxCalls,'calls,',summary.maxTriangles,'triangles')
  for (const f of result.failures) console.log('FAIL flight',f)
  process.exitCode = result.failures.length ? 1 : 0
} finally { clock.stop(); await b.close() }
