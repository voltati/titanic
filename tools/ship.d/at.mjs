// SPDX-License-Identifier: GPL-3.0-or-later
// Which mesh is here? Lists the meshes near a point, or every face in the column over and under it.
// tools/ship at X Y Z PATH... [--near 0.5] [--level full|light|collision]     the closest point of each mesh within --near feet
// tools/ship at X Y column PATH... [--level ...]                              every face crossed by the vertical line at X Y, from top to bottom
//   Ship feet. PATH is a GLB file, a folder of them or a joined ship. If a file name comes twice, the later path counts.
//   Use it for a red floor, a gap or a face that shows through: it gives the zone, the mesh and its source grade.
import { args, FT, glbs, number, stop } from './lib.mjs'
import { parse, survey, triangles, walk } from '../../viewer/glb.mjs'
const { plain: [X, Y, Z, ...paths], opt } = args([], ['near', 'level']), column = Z === 'column', P = [number(X, 'X'), number(Y, 'Y'), column ? 0 : number(Z, 'Z')], R = number(opt.near ?? 0.5, '--near')
if (!paths.length) stop('needs a file or folder')
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], along = (a, d, t) => a.map((v, i) => v + d[i] * t)
function nearest(p, a, b, c) { // Ericson, Real-Time Collision Detection, 5.1.5
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return along(a, ab, d1 / (d1 - d3 || 1))
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return along(a, ac, d2 / (d2 - d6 || 1))
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return along(b, sub(c, b), (d4 - d3) / (d4 - d3 + d5 - d6 || 1))
  const s = va + vb + vc; return s ? a.map((v, i) => v + (ab[i] * vb + ac[i] * vc) / s) : a
}
const hits = []
for (const [f, file] of glbs(paths, opt.level)) {
  const j = parse(file), [lo, hi] = survey(j).bounds.map((b) => b.map((v) => v / FT)), r = column ? 0.01 : R
  if ([0, 1, 2].some((i) => (i < 2 || !column) && (P[i] < lo[i] - r || P[i] > hi[i] + r))) continue
  const info = new Map(); walk(j.json, (n, m, e) => info.set(n.name ?? '', e)); let node
  const best = new Map()
  triangles(file, { test: (n) => ((node = n), true) }, (t) => {
    const [a, b, c] = t.map((v) => v.map((e) => e / FT))
    if (column) {
      const u = sub(b, a), v = sub(c, a), det = u[0] * v[1] - u[1] * v[0]; if (Math.abs(det) < 1e-9) return
      const x = P[0] - a[0], y = P[1] - a[1], s = (x * v[1] - y * v[0]) / det, w = (u[0] * y - u[1] * x) / det
      if (s >= 0 && w >= 0 && s + w <= 1) hits.push([-(a[2] + s * u[2] + w * v[2]), `Z ${(a[2] + s * u[2] + w * v[2]).toFixed(3)}  ${det > 0 ? 'faces up  ' : 'faces down'}  ${node}`, info.get(node), f])
    } else { const q = nearest(P, a, b, c), d = Math.hypot(...sub(P, q)); if (d <= R && d < (best.get(node)?.[0] ?? 1e9)) best.set(node, [d, q]) }
  })
  for (const [n, [d, q]] of best) hits.push([d, `${d.toFixed(3)} ft  ${n}  at ${q.map((v) => v.toFixed(2)).join(' ')}`, info.get(n), f])
}
hits.sort((a, b) => a[0] - b[0]); let last
for (const [, text, e, f] of hits) { const line = `${text}  [${e?.conf ?? 'no grade'}] ${e?.label ?? ''}  ${f}`; if (line !== last) console.log(line); last = line }
if (!hits.length) console.log('nothing here')
