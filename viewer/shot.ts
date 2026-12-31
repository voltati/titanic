// SPDX-License-Identifier: GPL-3.0-or-later
// Still pictures for the critics. Driven by shot.mjs.
import type { Api } from './main.ts'
import { ship } from './physics.ts'
import { listViews, straightView, drawStraight, cameraGrid } from './views.ts'
export type Shot = {
  view?: string
  /** Hour of the voyage, by its id in outside.ts. */
  moment?: string
  /** Direction to the sun in ship axes: aft, starboard, up. It replaces the sun of the hour. */
  sun?: number[]
  mode?: 'normal' | 'evidence' | 'grid'
  camera?: { position: number[]; target: number[]; fovY: number; roll?: number; shift?: number[]; crop?: number[] }
}
export function shot(app: Api) {
  const { T, zones, cam, renderer, scene, daylight, state, world } = app
  const views = listViews(app.data.plans ?? {}, app.data.rooms ?? {}, app.data.zones)
  const take = async (s: Shot) => {
    state.manual = true
    app.setMode('ship')
    document.body.classList.add('bare')
    document.querySelectorAll('.grid').forEach((g) => g.remove())
    app.resize()
    app.setEvidence(s.mode === 'evidence')
    const w = innerWidth, h = innerHeight, levels = app.levels
    let grid: HTMLCanvasElement | undefined
    zones.show()
    // A picture without an hour or a sun must not keep those of the picture before.
    const hour = app.moments.find((m) => m.id === (s.moment ?? app.moments[0].id))
    if (!hour) throw Error(`No moment ${s.moment}. There are: ${app.moments.map((m) => m.id).join(', ')}`)
    let light = hour
    if (s.sun) {
      const [aft, starboard, up] = s.sun, flat = Math.hypot(aft, starboard), deg = 180 / Math.PI
      if (s.sun.length !== 3 || !(up > 0) || !Number.isFinite(flat)) throw Error('sun must be [aft, starboard, up] with up above 0, not ' + JSON.stringify(s.sun))
      light = { ...hour, id: `${hour.id} ${s.sun}`, sun: [Math.atan2(up, flat) * deg, hour.heading + Math.atan2(starboard, -aft) * deg] }
    }
    if (light.id !== daylight.moment.id) daylight.set(light)
    if (s.view) {
      if (app.sea) app.sea.visible = false
      const b = views[s.view]
      if (!b) throw Error(`No view ${s.view}. There are: ${Object.keys(views).join(', ')}`)
      const v = straightView(s.view, b, w, h, s.mode === 'grid', levels)
      await zones.settle(world.feet, v.frustum)
      drawStraight(app, v)
      grid = v.grid
    } else if (s.camera) {
      const c = s.camera
      cam.fov = c.fovY
      cam.aspect = w / h
      // crop: [x, y, width, height, whole width, whole height] draws a part of the whole picture, as if cut out of it.
      cam.clearViewOffset()
      if (c.crop) {
        const [x, y, cw, ch, W, H] = c.crop
        cam.aspect = W / H
        cam.setViewOffset(W, H, x, y, cw, ch)
      }
      cam.position.copy(ship(c.position))
      cam.up.set(0, 1, 0)
      cam.lookAt(ship(c.target))
      cam.rotateZ(((c.roll ?? 0) * Math.PI) / 180)
      cam.updateMatrixWorld()
      app.lens()
      if (c.shift) {
        cam.projectionMatrix.elements[8] = -2 * c.shift[0]
        cam.projectionMatrix.elements[9] = 2 * c.shift[1]
      }
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
      const frustum = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), T.WebGLCoordinateSystem, cam.reversedDepth)
      await zones.settle(cam.position, frustum, app.data.shotDetail ? Infinity : 60)
      const ahead = cam.getWorldDirection(new T.Vector3()).multiplyScalar(2.5).add(cam.position)
      expose(cam.position, ahead)
      zones.show(cam.position)
      app.sea?.see(cam.position)
      app.smooth.render(scene, cam)
      if (s.mode === 'grid') grid = cameraGrid(cam, w, h, levels, app.lengthM ?? Math.max(...app.data.zones.map((z: any) => z.bounds[1][0])))
    } else throw Error('Give --camera or --view')
    if (grid) {
      grid.className = 'grid'
      document.body.append(grid)
    }
    const { calls, triangles } = renderer.info.render, shadow = zones.shadow
    return { calls: calls - shadow.calls, triangles: triangles - shadow.triangles, shadow, exposure: renderer.toneMappingExposure }
    function expose(p: InstanceType<typeof T.Vector3>, q: InstanceType<typeof T.Vector3>) {
      daylight.exposure = 0
      daylight.adapt(p, q, world, zones.volume(p), 1)
      daylight.redraw()
      // A matched crop can cover only a few metres of plating, hundreds of
      // metres away. Aim the fine shadow map through the shifted lens.
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(), cam)
      const roots = [...zones.active.values()].filter(e => ray.ray.intersectsBox(zones.boxes.get(e.zone.id)!)).map(e => e.root)
      const hit = ray.intersectObjects(roots)[0]
      const shadow = daylight.sun.shadow, k = shadow.camera
      const scale = Math.min(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5])
      const half = hit ? T.MathUtils.clamp(2.1 * hit.distance / scale, 6, 26) : 26
      Object.assign(k, { left: -half, right: half, bottom: -half, top: half })
      k.updateProjectionMatrix()
      // Never more than the program's own 5 cm (light.ts), or a wide picture shows sun under a deck that a visitor does not see.
      shadow.bias = -Math.min(0.05, 3.8 * (2 * half / shadow.mapSize.x)) / (k.far - k.near)
      // On board the program lays the fine map round the visitor, and a wide picture has to show the same.
      daylight.follow(half === 26 && daylight.ship.containsPoint(p) ? p : hit?.point ?? p, true)
      daylight.dome.position.copy(p)
      zones.changed = false
    }
  }
  Object.assign(window, { shot: take, views: Object.keys(views) })
}
