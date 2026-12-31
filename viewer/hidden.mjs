// SPDX-License-Identifier: GPL-3.0-or-later
// Draws the same views with and without hiding zones out of sight, and with all parts or only the listed ones throwing shadows. They must look the same.
// Up to one pixel in a thousand is listed under small and is no failure.
// ../tools/bk --run node hidden.mjs [manifest name] [route.json] [part, such as 1/3]
import { readFileSync } from 'node:fs'
import { open } from './browser.mjs'
const [data = 'stair-manifest', file = '../parts/stair-route.json', part = '1/1'] = process.argv.slice(2)
const route = JSON.parse(readFileSync(file, 'utf8')), b = await open({ width: 480, height: 300 })
try {
  await b.go('?shot&data=' + data)
  const out = await b.page.evaluate(async ([route, [turn, of]]) => {
    const { renderer: r, scene, cam, zones, places, T } = app, gl = r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
    const grab = () => { const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a }
    const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n }
    const spots = [...route.filter((_, i) => i % 2 === 0), ...places.map((p) => p.slice(2, 5)), [110, -14, 35], [90, 13, 34]].filter((_, i) => i % of === turn - 1)
    const res = { views: 0, hiddenZones: 0, zoneDiff: 0, shadowDiff: 0, bad: [], small: [] }
    for (const [x, y, z] of spots) for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.4, c = [x, y, z + 1.65]
      await window.shot({ camera: { position: c, target: [c[0] + Math.cos(a), c[1] + Math.sin(a), c[2] - 0.15], fovY: 75 } })
      const one = grab(), hid = zones.hidden.length
      zones.show(); r.shadowMap.needsUpdate = false; app.smooth.render(scene, cam); const all = grab()
      const was = []; scene.traverse((o) => { if (o.isMesh && o.receiveShadow && !o.castShadow) { was.push(o); o.castShadow = true } })
      app.daylight.sun.shadow.needsUpdate = app.daylight.whole.shadow.needsUpdate = r.shadowMap.needsUpdate = true; app.smooth.render(scene, cam); const cast = grab(); was.forEach((o) => (o.castShadow = false))
      const d = differ(one, all), s = differ(all, cast)
      res.views++; res.hiddenZones += hid; res.zoneDiff = Math.max(res.zoneDiff, d); res.shadowDiff = Math.max(res.shadowDiff, s)
      if (d > 40 || s > 40) (Math.max(d, s) > (w * h) / 1000 ? res.bad : res.small).push({ c, k, d, s })
    }
    return { ...res, pixels: w * h }
  }, [route, part.split('/').map(Number)])
  console.log(JSON.stringify(out)); process.exitCode = out.bad.length ? 1 : 0
} finally { await b.close() }
