// SPDX-License-Identifier: GPL-3.0-or-later
// Looks for frames in which the page shows an empty canvas, and for sudden changes of brightness while the visitor looks one way.
// A canvas is empty after its size is set, and in a frame where only a part of it is drawn.
import { open } from './browser.mjs'
import assert from 'node:assert/strict'
const b = await open({ width: 1280, height: 720 })
try {
  await b.go('?data=ship-manifest')
  await b.page.click('#aboard')
  const r = await b.page.evaluate(async () => {
    const { zones, world, places, visit, T, state, smooth, daylight, renderer, setMode } = app
    const canvas = renderer.domElement, blanks = {}, jumps = []
    let label = 'start', full = false, spoilt = '', frames = 0, prev
    for (const side of ['width', 'height']) {
      const own = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, side)
      Object.defineProperty(canvas, side, { get() { return own.get.call(this) }, set(v) { own.set.call(this, v); full = false; spoilt = 'resized' } })
    }
    const small = Object.assign(document.createElement('canvas'), { width: 32, height: 18 }), g = small.getContext('2d', { willReadFrequently: true })
    const plain = renderer.render.bind(renderer), draw = smooth.render.bind(smooth)
    let inside = false
    renderer.render = (...a) => { plain(...a); if (!inside && !renderer.getRenderTarget() && !full) spoilt ||= 'part drawn' }
    smooth.render = (...a) => {
      inside = true; draw(...a); inside = false
      full = true; spoilt = ''; frames++
      g.drawImage(canvas, 0, 0, 32, 18)
      const d = g.getImageData(0, 0, 32, 18).data
      let mean = 0
      for (let i = 0; i < d.length; i += 4) mean += (d[i] + d[i + 1] + d[i + 2]) / 1728
      const e = { mean, exposure: daylight.exposure, yaw: state.yaw, label, at: world.feet.clone() }
      if (prev && prev.label === label && Math.abs(prev.yaw - e.yaw) < 0.01 && prev.at.distanceTo(e.at) < 0.4 && (Math.abs(prev.mean - mean) > 14 || Math.abs(Math.log(prev.exposure / e.exposure)) > 0.35))
        jumps.push([label, prev.mean.toFixed(0), mean.toFixed(0), prev.exposure.toFixed(4), e.exposure.toFixed(4)].join(' '))
      prev = e
    }
    const watch = () => {
      if (spoilt && !full) { const k = label + ': ' + spoilt; blanks[k] = (blanks[k] ?? 0) + 1 }
      full = false; spoilt = ''
      requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
    const wait = (ms) => new Promise((f) => setTimeout(f, ms))
    for (const i of [6, 13, 16, 24, 58, 70]) {
      label = 'going to ' + i
      await visit(i)
      for (let leg = 0; leg < 2; leg++) {
        label = 'walking from ' + i
        for (const e of zones.active.values()) for (const d of e.doors) if (!d.open && !d.gate && d.leads && d.centre.distanceTo(world.feet) < 3) d.toggle()
        state.drive = world.feet.clone().add(new T.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw)).multiplyScalar(60))
        await wait(1500)
        state.drive = undefined
        label = 'standing at ' + i
        await wait(1100)
        state.yaw += Math.PI / 2
        await wait(100)
      }
      label = 'plan open at ' + i
      setMode('plan')
      await wait(500)
      setMode('ship')
    }
    return { frames, blanks, jumps }
  })
  const blank = Object.values(r.blanks).reduce((a, n) => a + n, 0)
  console.log(`${r.frames} frames drawn, ${blank} empty frames, ${r.jumps.length} jumps of brightness`)
  console.log(r.blanks, r.jumps.slice(0, 30))
  assert.equal(blank, 0)
  assert.deepEqual(b.problems, [])
} finally { await b.close() }
