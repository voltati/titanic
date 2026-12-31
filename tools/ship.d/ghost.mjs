// SPDX-License-Identifier: GPL-3.0-or-later
// Which drawn surface can a visitor walk through? Full against collision: low ceilings, table tops and floors across a stair that only the full file has.
// tools/bk --light tools/ship ghost PATH... [--low 6.3] [--wide 3] [--from X] [--to X]
//   PATH is a joined ship, or folders with both -full.glb and -collision.glb files. If a file name comes twice, the later path counts.
//   Grid of 1 ft. A place is walkable if the collision files have a floor there with 5.9 ft of free height. On a stair every tread counts as floor.
//   Lists each mesh with a flat surface 0.8 to --low feet over such a floor, at least --wide feet across, with no collision within 0.4 ft of it.
//   Exit code 1 if anything is found. Ship feet.
import { basename } from 'node:path'
import { args, FT, glbs, number, stop } from './lib.mjs'
import { parse, survey, triangles } from '../../viewer/glb.mjs'
const { plain: paths, opt } = args([], ['low', 'wide', 'from', 'to']); if (!paths.length) stop('needs a joined ship or folders')
const LOW = number(opt.low ?? 6.3, '--low'), WIDE = number(opt.wide ?? 3, '--wide'), X0 = number(opt.from ?? -5, '--from'), X1 = number(opt.to ?? 900, '--to'), Y0 = -52, NY = 104, NX = Math.ceil(X1 - X0)
function hits(level, keep) {
  let n = 0, cell = new Int32Array(1 << 20), z = new Float32Array(1 << 20), who = new Int32Array(1 << 20); const names = []
  for (const [f, file] of glbs(paths, level)) {
    const b = survey(parse(file)).bounds; if (b[1][0] / FT < X0 || b[0][0] / FT > X1) continue
    let id = 0
    triangles(file, { test: (m) => ((id = names.push(basename(f, `-${level}.glb`) + ' ' + m) - 1), true) }, (t) => {
      const [a, b, c] = t.map((v) => v.map((e) => e / FT)), u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i])
      const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q); if (l < 1e-9 || !keep(q[2] / l)) return
      const xs = [a[0], b[0], c[0]], ys = [a[1], b[1], c[1]]
      for (let i = Math.max(0, Math.ceil(Math.min(...xs) - X0 - 0.51)); i <= Math.min(NX - 1, Math.floor(Math.max(...xs) - X0 - 0.51)); i++) for (let k = Math.max(0, Math.ceil(Math.min(...ys) - Y0 - 0.52)); k <= Math.min(NY - 1, Math.floor(Math.max(...ys) - Y0 - 0.52)); k++) {
        const x = X0 + i + 0.51 - a[0], y = Y0 + k + 0.52 - a[1], s = (x * v[1] - y * v[0]) / q[2], w = (u[0] * y - u[1] * x) / q[2]
        if (s < 0 || w < 0 || s + w > 1) continue
        if (n === cell.length) { const g = (A, o) => { const r = new A(n * 2); r.set(o); return r }; cell = g(Int32Array, cell); z = g(Float32Array, z); who = g(Int32Array, who) }
        cell[n] = i * NY + k; z[n] = a[2] + s * u[2] + w * v[2]; who[n++] = q[2] > 0 ? id : ~id
      }
    })
  }
  const start = new Uint32Array(NX * NY + 1); for (let i = 0; i < n; i++) start[cell[i] + 1]++
  for (let i = 0; i < NX * NY; i++) start[i + 1] += start[i]
  const at = start.slice(), order = new Uint32Array(n); for (let i = 0; i < n; i++) order[at[cell[i]]++] = i
  return { names, column: (c) => Array.from(order.subarray(start[c], start[c + 1]), (i) => [z[i], who[i]]).sort((p, q) => p[0] - q[0]) }
}
const solid = hits('collision', (nz) => Math.abs(nz) > 0.3), drawn = hits('full', (nz) => Math.abs(nz) > 0.7), found = new Map(); let floor = 0
for (let c = 0; c < NX * NY; c++) {
  const S = solid.column(c), F = S.length ? drawn.column(c) : []
  S.forEach(([h, id], i) => {
    if (id < 0) return
    const next = S.slice(i + 1).find((s) => s[0] > h + 0.05); if (next && next[0] < h + 5.9) return
    floor++
    for (const [z, w] of F) if (z > h + 0.8 && z < h + LOW && !S.some((s) => Math.abs(s[0] - z) < 0.4)) { const name = drawn.names[w < 0 ? ~w : w]; if (!found.has(name)) found.set(name, new Map()); const m = found.get(name), o = m.get(c); if (!o || z < o[0]) m.set(c, [z, z - h, solid.names[id].split(' ')[0], w < 0]) }
  })
}
const rows = []
for (const [name, m] of found) {
  const todo = new Set(m.keys())
  while (todo.size) {
    const [first] = todo, group = [first]; todo.delete(first)
    for (let i = 0; i < group.length; i++) for (const d of [1, -1, NY, -NY]) { const e = group[i] + d; if (todo.has(e) && Math.abs(m.get(e)[0] - m.get(group[i])[0]) < 0.8) { todo.delete(e); group.push(e) } }
    const has = new Set(group), w = Math.ceil(WIDE); if (!group.some((c) => { for (let i = 0; i < w; i++) for (let k = 0; k < w; k++) if (!has.has(c + i * NY + k)) return false; return true })) continue
    const r = (g) => { const v = group.map(g); return `${Math.min(...v).toFixed(1)}..${Math.max(...v).toFixed(1)}` }
    rows.push([group.length, `${String(group.length).padStart(5)} sq ft  ${name}  X ${r((c) => X0 + Math.floor(c / NY))} Y ${r((c) => Y0 + (c % NY))} Z ${r((c) => m.get(c)[0])}  over the floor ${r((c) => m.get(c)[1])}  ${m.get(first)[3] ? 'faces down' : 'faces up'}  floor of ${[...new Set(group.map((c) => m.get(c)[2]))].slice(0, 3).join(', ')}`])
  }
}
rows.sort((a, b) => b[0] - a[0]); for (const r of rows) console.log(r[1])
console.log(`${floor} sq ft walkable, ${rows.length} surfaces to walk through`); process.exitCode = rows.length ? 1 : 0
