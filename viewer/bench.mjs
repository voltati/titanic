// SPDX-License-Identifier: GPL-3.0-or-later
// A walk at walking pace with physics, doors and zone loading, measured frame by frame at 1920x1080.
// node bench.mjs [manifest name] [route.json] [out.json]
// Without a name it walks the bench corridor. Make that first: node fixture.mjs, node --experimental-strip-types sky.mjs public/bench-manifest.json, npm run build
import { writeFileSync, readFileSync } from 'node:fs'
import { open } from './browser.mjs'
import { walkPath } from './walk-path.mjs'
import { gpu } from './gpu.mjs'
import { annotate, assess, split, line } from './rates.mjs'
const [data = 'bench-manifest', route, out = 'benchmark.json'] = process.argv.slice(2)
const points = route ? JSON.parse(readFileSync(route, 'utf8')) : [[1.5, 0, 0], [80, 0, 0]]
const b = await open(), clock = gpu(), auto = process.env.AUTO === '1'
try {
  await b.go('?data=' + data + (process.env.QUERY ?? ''))
  await b.page.addScriptTag({content:walkPath.toString()})
  const r = await b.page.evaluate(async ([points,auto]) => {
    const { app } = window, { world, zones, state, stats, T, renderer } = app
    const at = ([x, y, z]) => new T.Vector3(x, z, -y)
    document.getElementById('aboard').click()
    // Hold the visitor until the floor is there, as the plan does.
    if (!auto) stats.frames = []
    state.ready = false
    world.teleport(at(points[0]))
    await zones.settle(world.feet)
    state.ready = true
    await new Promise((r) => setTimeout(r, 1500))
    const log = [], borders = []
    let on = true, last = await new Promise(requestAnimationFrame), zone = zones.current.id
    zones.events.length = 0
    const sample = (now) => {
      if (!on) return
      log.push({ t: performance.timeOrigin+now, width:app.smooth.drawn?.x||renderer.domElement.width, height:app.smooth.drawn?.y||renderer.domElement.height, ms: now - last, at:[world.feet.x,-world.feet.z,world.feet.y], shadow:zones.shadow.calls, busy:zones.busy, calls: stats.calls, triangles: stats.triangles })
      last = now
      if (zones.current.id !== zone) { zone = zones.current.id; borders.push({ t: performance.timeOrigin+now, zone }) }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
    const t0 = performance.now()
    const {stuck,missed}=await window.walkPath(points)
    on = false
    const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      gpu: gl.getParameter(info.UNMASKED_RENDERER_WEBGL), auto,
      seconds: (performance.now()-t0)/1000, stuck, missed, frames:log, borders,
      failed:[...zones.failed], loads:zones.events.map(e=>[Math.round(e.t-t0),e.what]),
    }
  }, [points,auto])
  annotate(r.frames,clock)
  Object.assign(r,assess(r.frames,auto))
  for (const border of r.borders) Object.assign(border,split(r.frames.filter(f=>Math.abs(f.t-border.t)<3000)))
  r.maxCalls = Math.max(...r.frames.map(f=>f.calls))
  r.maxTriangles = Math.max(...r.frames.map(f=>f.triangles))
  r.failures.push(...r.failed,...b.problems)
  if (r.stuck) r.failures.push('stuck '+JSON.stringify(r.missed))
  writeFileSync(out, JSON.stringify(r))
  console.log(line('bench',r),'stuck',r.stuck,'peak',r.maxTriangles,'triangles and',r.maxCalls,'calls')
  for (const key of ['clear','pl1']) {
    const worst = r.borders.filter(b=>b[key]).sort((a,b)=>b[key].worst-a[key].worst)[0]
    if(worst) console.log('border',key,worst.zone,worst[key].worst.toFixed(1)+' ms')
  }
  for (const f of r.failures) console.log('FAIL walk',f)
  process.exitCode = r.failures.length ? 1 : 0
} finally { clock.stop(); await b.close() }
