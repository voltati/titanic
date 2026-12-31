// SPDX-License-Identifier: GPL-3.0-or-later
// Counts WebGL work. No GPU fences, timers or extra draws in an ordinary visit.
export async function instrument(page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    let counts = {}
    window.drainGL = () => { const result = counts; counts = {}; return result }
    const add = (name, n = 1) => { counts[name] = (counts[name] ?? 0) + n }
    for (const name of ['compileShader','linkProgram','texImage2D','texSubImage2D','texSubImage3D','texStorage2D','deleteTexture','bufferData','bufferSubData']) {
      const original = gl[name]
      gl[name] = function (...args) {
        add(name)
        if (name === 'bufferData' || name === 'bufferSubData') {
          const data = args[name === 'bufferData' ? 1 : 2]
          add('buffers', typeof data === 'number' ? data : data?.byteLength ?? 0)
        }
        if (name === 'texSubImage3D') add('grids', args[10]?.byteLength ?? 0)
        return original.apply(this, args)
      }
    }
  })
}
export function attach() {
  const { daylight, renderer, zones, smooth, stats } = window.app
  const gl = renderer.getContext()
  const draw = smooth.render.bind(smooth)
  let near, whole, before, previous = {}
  const begin = () => { before = performance.now() }
  smooth.render = (...args) => {
    near = daylight.sun.shadow.needsUpdate
    whole = daylight.whole.shadow.needsUpdate
    const stage = window.drainGL()
    begin()
    draw(...args)
    const cpu = performance.now() - before
    previous = { near, whole, stage, draw: window.drainGL(), cpu, calls: zones.shadow.calls, width: gl.drawingBufferWidth, height: gl.drawingBufferHeight }
  }
  window.lastGL = () => ({ ...previous, loading: zones.busy, events: zones.events.splice(0).map(e => e.what), view: stats.calls })
}
