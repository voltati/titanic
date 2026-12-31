// SPDX-License-Identifier: GPL-3.0-or-later
// What changed between two exports: per mesh, triangles added and removed, and where.
// tools/ship diff OLD NEW [--level full|light|collision] [--tol 0.005]
//   OLD and NEW are GLB files or folders with them. Only file names that are in both, or in NEW alone, are compared. Positions in ship feet.
//   Shape only. It names a difference in files that hold the same triangles as "same shape", for example new colours or pictures.
import { readFileSync } from 'node:fs'
import { args, FT, glbs, number, stop } from './lib.mjs'
import { triangles } from '../../viewer/glb.mjs'
const { plain, opt } = args([], ['level', 'tol'])
if (plain.length !== 2) stop('needs OLD and NEW')
const tol = number(opt.tol ?? 0.005, '--tol'), one = plain.every((p) => p.endsWith('.glb'))
if (!(tol > 0)) stop('--tol must be above 0')
const [A, B] = plain.map((p) => glbs([p], opt.level)), jobs = one ? [[plain[1], [...A.values()][0], [...B.values()][0]]] : [...B].map(([f, p]) => [f, A.get(f), p])
const read = (file) => { const m = new Map(); let node; if (file) triangles(file, { test: (n) => ((node = n), true) }, (t) => { const p = t.map((v) => v.map((e) => e / FT)), k = p.map((v) => v.map((e) => Math.round(e / tol)).join()).sort().join('|'); const g = m.get(node) ?? m.set(node, new Map()).get(node), e = g.get(k); if (e) e.n++; else g.set(k, { p, n: 1 }) }); return m }
let same = 0, changed = 0
for (const [f, a, b] of jobs) {
  if (a && readFileSync(a).equals(readFileSync(b))) { same++; continue }
  changed++
  const [x, y] = [read(a), read(b)], lines = []
  for (const node of new Set([...x.keys(), ...y.keys()])) {
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], count = (p, q) => { let s = 0; for (const [k, e] of p.get(node) ?? []) { const d = e.n - (q.get(node)?.get(k)?.n ?? 0); if (d > 0) { s += d; for (const v of e.p) for (const i of [0, 1, 2]) { box[i] = Math.min(box[i], v[i]); box[i + 3] = Math.max(box[i + 3], v[i]) } } } return s }
    const plus = count(y, x), minus = count(x, y)
    if (plus || minus) lines.push(`  ${node}  +${plus} -${minus}  X ${box[0].toFixed(1)}..${box[3].toFixed(1)}  Y ${box[1].toFixed(1)}..${box[4].toFixed(1)}  Z ${box[2].toFixed(1)}..${box[5].toFixed(1)}`)
  }
  console.log(f, a ? '' : '(new file)', lines.length ? '' : 'same shape, other bytes'); for (const l of lines) console.log(l)
}
if (!one) for (const f of A.keys()) if (!B.has(f)) console.log('only in OLD:', f)
console.log(`${same} files identical, ${changed} different`)
