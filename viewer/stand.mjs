// SPDX-License-Identifier: GPL-3.0-or-later
// Standing views in both well decks, eye at 1.65 m: level aft and forward, 30 degrees down, straight up.
// Fails if the feet are not on the well's own planks or the sky is not open above. Usage: node stand.mjs <build> <out folder>
import { open } from './browser.mjs'
import { mkdirSync } from 'node:fs'
const [build = 'dist', out = 'stand'] = process.argv.slice(2); mkdirSync(out, { recursive: true })
// name, ship x and y, zones whose planks count, height of the planks to expect within 0.4 m
const P = [['well-x180', 49.5, 8, /^hull-S1-C$/, 21.15], ['well-x730', 226.5, 8, /^hull-S[67]-C$/, 20.45]]
const b = await open({ width: 1200, height: 750, extra: { build } })
let bad = 0
try {
  await b.go('?data=ship-manifest'); await b.page.click('#aboard'); await b.page.waitForFunction(() => window.app?.state?.ready)
  for (const [name, x, y, own, z] of P) {
    for (const [view, yaw, pitch] of [['aft', -Math.PI / 2, 0], ['forward', Math.PI / 2, 0], ['down', -Math.PI / 2, -Math.PI / 6], ['up', -Math.PI / 2, 1.55]]) {
      const r = await b.page.evaluate(async ([x, y, z, yaw, pitch]) => {
        const { world, zones, state, T, cam } = app, V = (a, b, c) => new T.Vector3(a, b, c), wait = n => new Promise(r => setTimeout(r, n))
        app.setMode('ship'); world.teleport(V(x, z + 0.3, -y)); await zones.settle(world.feet)
        const f = world.floor(V(x, z + 0.3, -y), 0.3, 1); if (isFinite(f)) world.teleport(V(x, f, -y))
        state.yaw = yaw; state.pitch = pitch; await wait(2200)
        const ray = new T.Raycaster(), ms = []; for (const [id, e] of zones.active) e.root.traverse(o => { if (o.isMesh) { o.userData.zid = id; ms.push(o) } })
        ray.set(cam.position.clone(), V(0, -1, 0)); const h = ray.intersectObjects(ms, false)[0]
        const free = Object.fromEntries([['aft', 1, 0], ['fwd', -1, 0], ['stbd', 0, -1], ['port', 0, 1]].map(([n, a, c]) => { ray.set(cam.position.clone(), V(a, 0, c)); return [n, +(ray.intersectObjects(ms, false)[0]?.distance ?? 999).toFixed(1)] }))
        return { feet: [world.feet.x, -world.feet.z, world.feet.y].map(n => +n.toFixed(2)), eye: +(cam.position.y - h?.point.y).toFixed(2), on: h?.object.userData.zid, what: [h?.object.material].flat()[h?.face?.materialIndex ?? 0]?.name,
          sky: !world.blocked(cam.position, V(0, 1, 0), 60), free, exposure: +app.daylight.exposure.toPrecision(3), place: document.querySelector('#place, #where, .place')?.textContent }
      }, [x, y, z, yaw, pitch])
      const ok = own.test(r.on ?? '') && r.sky && Math.abs(r.eye - 1.65) < 0.08; if (!ok) bad++
      console.log(ok ? 'ok  ' : 'FAIL', name, view, JSON.stringify(r))
      await b.page.screenshot({ path: `${out}/${name}-${view}.png` })
    }
  }
  if (b.problems.length) console.log(b.problems.slice(0, 3))
} finally { await b.close() }
process.exitCode = bad ? 1 : 0
