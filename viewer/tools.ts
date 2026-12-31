// SPDX-License-Identifier: GPL-3.0-or-later
// Research strip: straight views, grid, PNG and statistics. Key T or ?tools=1.
import type { Api } from './main.ts'
import { coords } from './physics.ts'
import { listViews, straightView, drawStraight, type View } from './views.ts'
export function tools(app: Api) {
  const { T, zones, renderer, scene, state, stats, world } = app
  const views = listViews(app.data.plans ?? {}, app.data.rooms ?? {}, app.data.zones)
  const bar = document.createElement('div')
  bar.id = 'tools'
  bar.hidden = true
  bar.innerHTML = '<label>View <select><option value="">From where you stand</option></select></label><button>Grid</button><button>Save PNG</button><output></output>'
  document.body.append(bar)
  const select = bar.querySelector('select')!, [gridButton, save] = bar.querySelectorAll('button'), out = bar.querySelector('output')!
  for (const id in views) select.add(new Option(id, id))
  let lines = true, view: View | undefined
  async function draw() {
    view?.grid.remove()
    view = undefined
    state.manual = !!select.value
    app.chrome()
    app.resize()
    if (!select.value) return
    document.exitPointerLock?.()
    const v = straightView(select.value, views[select.value], innerWidth, innerHeight, lines, app.levels)
    await zones.settle(world.feet, v.frustum)
    drawStraight(app, v)
    v.grid.className = 'grid'
    document.body.append(v.grid)
    view = v
  }
  select.onchange = draw
  addEventListener('resize', () => { if (view) void draw() })
  gridButton.onclick = () => { lines = !lines; void draw() }
  save.onclick = () => {
    const c = document.createElement('canvas')
    c.width = renderer.domElement.width
    c.height = renderer.domElement.height
    const g = c.getContext('2d')!
    if (view) drawStraight(app, view)
    else renderer.render(scene, app.cam)
    g.drawImage(renderer.domElement, 0, 0)
    if (view) g.drawImage(view.grid, 0, 0, c.width, c.height)
    const a = document.createElement('a')
    a.href = c.toDataURL()
    a.download = (select.value || 'view').replaceAll('/', '-') + '.png'
    a.click()
  }
  setInterval(() => {
    if (bar.hidden) return
    const p = coords(world.feet).map((n) => n.toFixed(2)).join('  ')
    out.textContent = `X Y Z ${p} m   ${stats.ms.toFixed(1)} ms   ${stats.calls} calls   ${stats.triangles.toLocaleString('en')} triangles`
  }, 250)
  return {
    toggle() {
      bar.hidden = !bar.hidden
      if (bar.hidden && select.value) { select.value = ''; void draw() }
    },
  }
}
