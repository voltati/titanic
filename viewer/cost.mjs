// SPDX-License-Identifier: GPL-3.0-or-later
// Fixed view pairs. Discard a settling draw after each switch. Fence both variants
// identically, so this measures draw cost, not the visitor's animation frame rate.
import { appendFileSync, writeFileSync } from 'node:fs'
import { open } from './browser.mjs'
import { gpu, median } from './gpu.mjs'
const positions = [[-60,-160,45,135,0,20],[135,190,30,135,0,20],[150,-12,31,60,-10,29],[70,-11,30.5,20,0,26]]
const b = await open(), clock = gpu(), out = process.argv[2] ?? 'cost.jsonl'
writeFileSync(out,'')
try {
  await b.go('?data=ship-manifest'+(process.env.QUERY??''))
  await b.page.click('#aboard')
  console.log(await b.page.evaluate(() => { const g = app.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) + ' reversed ' + app.renderer.capabilities.reversedDepthBuffer }))
  for (const p of positions) {
    await b.page.evaluate(async p => {
      const { state, world, zones, stats, renderer: r, smooth, scene, cam, daylight } = app, gl = r.getContext(), px = new Uint8Array(4)
      state.manual = false; app.setFree(true); stats.frames = []
      world.feet.set(p[0],p[2]-1.65,-p[1])
      state.yaw = Math.atan2(p[0]-p[3],p[4]-p[1]); state.pitch = Math.atan2(p[5]-p[2],Math.hypot(p[3]-p[0],p[4]-p[1]))
      await zones.settle(world.feet)
      await new Promise(f=>setTimeout(f,1100))
      state.manual = true
      const meshes = [], env = scene.environment, maps = new Map(), ratio = r.getPixelRatio()
      scene.traverse(o => {
        if (!o.isMesh) return
        meshes.push([o,o.receiveShadow])
        for (const m of [o.material].flat()) if (m.envMap) maps.set(m,m.envMap)
      })
      const draw = variant => {
        if (variant === 'near') daylight.sun.shadow.needsUpdate = r.shadowMap.needsUpdate = true
        if (variant === 'whole') daylight.whole.shadow.needsUpdate = r.shadowMap.needsUpdate = true
        const t = performance.now()
        smooth.render(scene,cam)
        const cpu = performance.now()-t
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
        const ms = performance.now()-t
        return { t:performance.timeOrigin+t, ms, cpu, width:gl.drawingBufferWidth, height:gl.drawingBufferHeight }
      }
      const switchTo = (name,on) => {
        if(name==='shadowsOff') for(const [o,s] of meshes) o.receiveShadow = !on && s
        if(name==='halfPixels') r.setPixelRatio(ratio*(on?Math.SQRT1_2:1))
        if(name==='reflectionsOff') {
          scene.environment=on?null:env
          for(const [m,v] of maps) {m.envMap=on?null:v;m.needsUpdate=true}
        }
        if(name==='noMSAA') smooth.samples=on?0:4
      }
      window.pair = name => {
        const log = []
        for(let i=0;i<3;i++) for(const on of [false,true]) {
          switchTo(name,on)
          const variant = on?name:'base'
          draw(variant)
          log.push({position:p.slice(0,3),test:name,pair:i,on,...draw(variant)})
        }
        switchTo(name,false)
        return log
      }
    },p)
    for (const name of ['shadowsOff','halfPixels','reflectionsOff','near','whole','noMSAA']) {
      const log = await b.page.evaluate(n=>window.pair(n),name)
      for (const row of log) Object.assign(row,clock.at(row.t+row.ms/2))
      appendFileSync(out,log.map(v=>JSON.stringify(v)+'\n').join(''))
      const a = log.filter(v=>!v.on), c = log.filter(v=>v.on)
      const mid = l=>+median(l).toFixed(2)
      console.log(p.slice(0,3).join(','),name,JSON.stringify({a:mid(a.map(v=>v.ms)),b:mid(c.map(v=>v.ms)),delta:mid(c.map((v,i)=>v.ms-a[i].ms)),mhz:mid(log.map(v=>v.mhz)),limited:log.filter(v=>v.throttle.length).length}))
    }
  }
  if (b.problems.length) {console.error(b.problems);process.exitCode=1}
} finally { clock.stop(); await b.close() }
