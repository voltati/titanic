// SPDX-License-Identifier: GPL-3.0-or-later
// Straight views and grids for the critics. Ids and cells match tools/grid.py.
import type { Api } from './main.ts'
import { evidenceUniform } from './light.ts'
import * as T from 'three'
import { ship } from './physics.ts'
import type { Rows } from './datum.ts'
type Bounds = number[]
export type View = { cam: T.OrthographicCamera; frustum: T.Frustum; grid: HTMLCanvasElement; bounds: Bounds }
const FT = 0.3048,
  sides = ['fore', 'aft', 'port', 'stbd']
/** Adds the four elevations to every room that has a plan. An elevation is cut through the middle of the room. */
export function listViews(plans: Record<string, Bounds>, rooms: Record<string, number[][]>, zones: { id: string; bounds: number[][] }[]) {
  const out: Record<string, Bounds> = {}
  for (const [id, b] of Object.entries(plans)) out[id.replace(/ELEV-(fwd|forward)$/, 'ELEV-fore').replace(/ELEV-starboard$/, 'ELEV-stbd')] = b
  const all = (i: number, k: number) => (i ? Math.max : Math.min)(...zones.map((z) => z.bounds[i][k]))
  if (zones.length) out.PROFILE ??= [all(0, 0), all(0, 2), all(1, 0), all(1, 2), 0]
  // Without named rooms every zone counts as one.
  const named = Object.keys(rooms).length || Object.keys(plans).some((k) => k.startsWith('ROOM'))
  const boxes: Record<string, number[][]> = named ? { ...rooms } : Object.fromEntries(zones.map((z) => [z.id, z.bounds]))
  for (const [id, b] of Object.entries(plans)) {
    const m = /^ROOM-(.+)\/PLAN$/.exec(id)
    if (!m || boxes[m[1]]) continue
    const [x, y, r, t, cut] = b
    const mid = [(x + r) / 2, (y + t) / 2]
    const z = zones.find(({ bounds: [a, c] }) => mid[0] >= a[0] && mid[0] <= c[0] && mid[1] >= a[1] && mid[1] <= c[1] && cut > a[2] && cut <= c[2] + 0.5)
    // The floor of the room: given by its aft elevation if there is one.
    const floor = plans[`ROOM-${m[1]}/ELEV-aft`]?.[1] ?? z?.bounds[0][2] ?? cut - 2.4
    const top = plans[`ROOM-${m[1]}/ELEV-aft`]?.[3] ?? z?.bounds[1][2] ?? cut + 0.3
    boxes[m[1]] = [[x, y, floor], [r, t, top]]
  }
  for (const [name, [a, b]] of Object.entries(boxes)) {
    const id = 'ROOM-' + name
    out[id + '/PLAN'] ??= [a[0], a[1], b[0], b[1], b[2] - 0.3]
    for (const s of sides)
      out[`${id}/ELEV-${s}`] ??= s === 'aft' || s === 'fore'
        ? [a[1], a[2], b[1], b[2], (a[0] + b[0]) / 2]
        : [a[0], a[2], b[0], b[2], (a[1] + b[1]) / 2]
  }
  return out
}
export function straightView(id: string, b: Bounds, width: number, height: number, lines: boolean, levels: Rows): View {
  const [u0, v0, u1, v1, cut] = b,
    side = /ELEV-(\w+)$/.exec(id)?.[1],
    profile = id === 'PROFILE',
    room = id.startsWith('ROOM')
  const scale = Math.min(width / (u1 - u0), height / (v1 - v0)),
    w = width / scale,
    h = height / scale
  const a = (u0 + u1) / 2,
    c = (v0 + v1) / 2
  const cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.001, 500)
  // u runs to the left when looking aft (port is on the right hand) and when looking to port.
  const flip = side === 'aft' || side === 'port' ? -1 : 1
  if (side === 'aft' || side === 'fore') {
    cam.position.set(cut, c, -a)
    cam.rotation.y = side === 'aft' ? -Math.PI / 2 : Math.PI / 2
  } else if (side || profile) {
    cam.position.set(a, c, -cut)
    if (side === 'port') cam.rotation.y = Math.PI
  } else {
    cam.position.set(a, cut, -c)
    cam.rotation.x = -Math.PI / 2
  }
  // Seen from above: aft to the right, starboard at the top.
  cam.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
  const grid = document.createElement('canvas')
  grid.width = width
  grid.height = height
  const g = grid.getContext('2d')!
  const px = (u: number) => width / 2 + flip * (u - a) * scale
  const py = (v: number) => height / 2 - (v - c) * scale
  g.fillStyle = '#fff'
  const mx = (width - (u1 - u0) * scale) / 2,
    my = (height - (v1 - v0) * scale) / 2
  g.fillRect(0, 0, mx, height)
  g.fillRect(width - mx, 0, mx, height)
  g.fillRect(0, 0, width, my)
  g.fillRect(0, height - my, width, my)
  if (lines) {
    const du = (room ? 5 : 50) * FT,
      dv = (side ? 2 : room ? 5 : 10) * FT
    const flat = (v: number) => () => v
    const bands = profile
      ? levels
      : Array.from({ length: Math.ceil((v1 - v0) / dv) + 2 }, (_, i) => {
          const n = room ? i : Math.floor(v0 / dv) + i
          return { id: room ? String(n + 1) : n < 0 ? 'P' + -n : 'S' + (n + 1), z: flat((room ? v0 : 0) + n * dv) }
        })
    const cells: [string, number, number, number][] = []
    g.beginPath()
    for (let i = room ? 0 : Math.floor(u0 / du); ; i++) {
      const left = (room ? u0 : 0) + i * du
      if (left >= u1) break
      if (left >= u0) {
        g.moveTo(px(left), py(v0))
        g.lineTo(px(left), py(v1))
      }
      if (i < 0) continue
      const l = Math.max(left, u0),
        r = Math.min(left + du, u1),
        col = room ? String.fromCharCode(65 + i) : 'C' + String(i).padStart(2, '0')
      bands.forEach((band, j) => {
        const m = (l + r) / 2,
          low = Math.max(band.z(m), v0),
          high = Math.min(bands[j + 1]?.z(m) ?? v1, v1)
        if (high - low > 0.02) cells.push([col + '/' + band.id, px(m), py((low + high) / 2), Math.min((r - l) * scale, (high - low) * scale * 3.2)])
      })
    }
    for (const band of bands)
      for (let k = 0; k <= 60; k++) {
        const u = u0 + ((u1 - u0) * k) / 60,
          v = band.z(u)
        const y = py(Math.min(v1, Math.max(v0, v)))
        k && v >= v0 && v <= v1 ? g.lineTo(px(u), y) : g.moveTo(px(u), y)
      }
    stroke(g)
    labels(g, cells, room)
  }
  return { cam, frustum, grid, bounds: b }
}
function stroke(g: CanvasRenderingContext2D) {
  g.strokeStyle = 'rgba(255,255,255,.75)'
  g.lineWidth = 3
  g.stroke()
  g.strokeStyle = '#a3201d'
  g.lineWidth = 1
  g.stroke()
}
function labels(g: CanvasRenderingContext2D, cells: [string, number, number, number][], room = false) {
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [id, x, y, room_] of cells) {
    const text = room ? id.replace('/', '') : id
    const size = Math.min(15, (room_ / text.length) * 1.7)
    if (size < 8) continue
    g.font = `700 ${size}px Plate, serif`
    g.lineWidth = 4
    g.strokeStyle = '#fff'
    g.strokeText(text, x, y)
    g.fillStyle = '#15181c'
    g.fillText(text, x, y)
  }
}
/** The profile grid on the centre plane, seen through any camera. For comparing with photographs. */
/** Draws a straight view in even light on a paper ground, as a drawing would show it. */
export function drawStraight(app: Api, v: View) {
  const { renderer, scene, daylight, state } = app
  evidenceUniform.value = state.evidence ? 1 : 2
  daylight.dome.visible = false
  renderer.setClearColor(0xfbfbf9, 1)
  renderer.info.reset()
  renderer.render(scene, v.cam)
  daylight.dome.visible = true
  evidenceUniform.value = state.evidence ? 1 : 0
}
export function cameraGrid(cam: T.PerspectiveCamera, width: number, height: number, levels: Rows, length: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')!
  const inverse = cam.matrixWorldInverse
  const project = (x: number, z: number) => {
    const p = ship([x, 0, z]).applyMatrix4(inverse)
    if (p.z > -0.1) return
    p.applyMatrix4(cam.projectionMatrix)
    return [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height]
  }
  const line = (points: ([number, number])[]) => {
    let pen = false
    for (const [x, z] of points) {
      const q = project(x, z)
      if (!q) pen = false
      else if (pen) g.lineTo(q[0], q[1])
      else { g.moveTo(q[0], q[1]); pen = true }
    }
  }
  const du = 50 * FT, bottom = levels[0], top = levels.at(-1)!
  g.beginPath()
  for (let x = 0; x <= length + du; x += du)
    line(Array.from({ length: 30 }, (_, k) => [x, bottom.z(x) + ((top.z(x) - bottom.z(x)) * k) / 29]))
  for (const l of levels) line(Array.from({ length: 200 }, (_, k) => [(length * k) / 199, l.z((length * k) / 199)]))
  stroke(g)
  const cells: [string, number, number, number][] = []
  for (let i = 0; i * du < length; i++)
    levels.slice(0, -1).forEach((l, j) => {
      const x = (i + 0.5) * du, m = (l.z(x) + levels[j + 1].z(x)) / 2
      const p = project(x, m), q = project(i * du, m), r = project((i + 1) * du, m), t = project(x, l.z(x)), b = project(x, levels[j + 1].z(x))
      if (p && q && r && t && b) cells.push([`C${String(i).padStart(2, '0')}/${l.id}`, p[0], p[1], Math.min(Math.abs(r[0] - q[0]), Math.abs(t[1] - b[1]) * 3.2)])
    })
  labels(g, cells)
  return canvas
}
