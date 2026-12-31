// SPDX-License-Identifier: GPL-3.0-or-later
// The whole ship from a distance with the free camera: is she inside the budget, and are the light models used?
// ../tools/bk --run node far.mjs [picture folder]
import { open } from './browser.mjs'
const [folder] = process.argv.slice(2), b = await open({ width: 1600, height: 900 })
const VIEWS = [[[20, -190, 60], [125, 0, 18]], [[135, -330, 25], [135, 0, 25]], [[330, 120, 40], [135, 0, 20]], [[135, -45, 40], [135, 0, 22]]]
try {
  await b.go('?data=ship-manifest')
  await b.page.click('#aboard')
  let bad = 0
  for (const [i, [from, to]] of VIEWS.entries()) {
    const r = await b.page.evaluate(async ([from, to]) => {
      const { app } = window, { state, world, zones, stats, T } = app, at = ([x, y, z]) => new T.Vector3(x, z - 1.65, -y)
      app.setFree(true)
      world.feet.copy(at(from))
      const d = at(to).sub(at(from))
      state.yaw = Math.atan2(-d.x, -d.z); state.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z))
      const wait = (n) => new Promise((r) => setTimeout(r, n))
      await wait(400)
      for (let i = 0; i < 100 && (zones.busy || i < 4); i++) await wait(200)
      await wait(400)
      const on = [...zones.active.values()]
      return { hull: zones.zones.filter(z => z.outside).length, visibleHull: on.filter(e => e.zone.outside && e.root.visible).length, calls: stats.calls, triangles: stats.triangles, full: on.filter((e) => e.mode === 'full').length, light: on.filter((e) => e.mode === 'light').length, drawn: on.filter((e) => e.root.visible).length }
    }, [from, to])
    const ok = r.calls <= 1000 && r.triangles <= 650000 && r.full === 0 && r.hull > 0 && r.visibleHull === r.hull
    if (!ok) bad++
    console.log(ok ? 'pass ' : 'FAIL ', JSON.stringify(from), JSON.stringify(r))
    if (folder) await b.page.screenshot({ path: `${folder}/far-${i + 1}.png` })
  }
  if (b.problems.length) { bad++; console.log(b.problems) }
  process.exitCode = bad ? 1 : 0
} finally { await b.close() }
