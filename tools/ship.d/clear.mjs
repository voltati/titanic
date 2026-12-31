// SPDX-License-Identifier: GPL-3.0-or-later
// Do the parts you moved or added touch anything? Compares NEW with OLD, takes the new triangles, and checks them against the whole ship.
// tools/bk --light tools/ship clear OLD NEW SHIP... [--level full|light|collision] [--near 1] [--only regex]
//   OLD and NEW are GLB files or folders with them, before and after your change. SHIP is a joined ship or more folders. NEW counts over SHIP.
//   Each connected new part gives one line: mesh | label | grade | its box in ship feet | lowest point over the deck |
//   crosses: every mesh it cuts, with the number of triangle pairs and one place | next: the closest other mesh within --near feet.
//   Crossing the mesh it stands on is normal. Read every other crossing. --only limits the meshes of NEW by name.
//   The deck is the one in the file name (-B- in hull-S1-B). It is left out for other names. Exit code is 0 also with crossings: the reader decides.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { args, FT, glbs, number, ROOT, stop } from './lib.mjs'
import { parse, survey, triangles, walk } from '../../viewer/glb.mjs'
import { makeShip } from '../../src/lib/ship.js'
const { plain: [A, B, ...ship], opt } = args([], ['level', 'near', 'only'])
if (!ship.length) stop('needs OLD, NEW and SHIP')
const level = opt.level ?? 'full', near = number(opt.near ?? 1, '--near'), only = new RegExp(opt.only ?? '')
const req = createRequire(ROOT + 'viewer/package.json'), THREE = req('three'), { MeshBVH } = req('three-mesh-bvh')
const S = makeShip(...['datum', 'exterior-hull-offsets'].map((n) => JSON.parse(readFileSync(`${ROOT}records/${n}.json`, 'utf8'))))
const old = glbs([A], level), fresh = glbs([B], level), all = glbs([...ship, B], level)
const boxOf = (T) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const t of T) for (const v of t) for (const i of [0, 1, 2]) { if (v[i] < b[i]) b[i] = v[i]; if (v[i] > b[i + 3]) b[i + 3] = v[i] } return b }
const meet = (a, b, r = 0) => [0, 1, 2].every((k) => a[k] <= b[k + 3] + r && b[k] <= a[k + 3] + r)
const at = (v) => v.map((e) => Math.round(e * 200)).join(), id = (t) => t.map(at).sort().join('|')
function read(file, keep) { // node -> triangles in ship feet
  const m = new Map(); let node
  triangles(file, { test: (n) => ((node = n), true) }, (t) => { const p = t.map((v) => v.map((e) => e / FT)); if (!keep || keep(p)) (m.get(node) ?? m.set(node, []).get(node)).push(p) })
  return m
}
const infos = (file) => { const m = new Map(); walk(parse(file).json, (n, _, e) => m.set(n.name ?? '', e ?? {})); return m }
const moved = [], rest = []
for (const [f, file] of fresh) {
  if (old.has(f) && readFileSync(old.get(f)).equals(readFileSync(file))) continue
  const before = new Set(); if (old.has(f)) for (const T of read(old.get(f)).values()) for (const t of T) before.add(id(t))
  const info = infos(file)
  for (const [node, T] of read(file)) {
    const n = { node, info: info.get(node) ?? {}, file: f }, a = T.filter((t) => !before.has(id(t))), kept = T.filter((t) => before.has(id(t)))
    if (a.length && only.test(node)) { moved.push({ n, T: a }); if (kept.length) rest.push({ n, T: kept, b: boxOf(kept) }) } else rest.push({ n, T, b: boxOf(T) })
  }
}
if (!moved.length) { console.log('no new or moved triangles'); process.exit(0) }
// connected parts: triangles that share a corner, then parts of one mesh whose boxes touch
const parts = []
for (const { n, T } of moved) {
  const ids = new Map(), up = [], root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
  const key = (v) => { const k = at(v); if (!ids.has(k)) { ids.set(k, up.length); up.push(up.length) } return ids.get(k) }
  const first = T.map((t) => { const [a, b, c] = t.map(key); up[root(b)] = root(a); up[root(c)] = root(a); return a }), g = new Map()
  T.forEach((t, i) => { const r = root(first[i]); (g.get(r) ?? g.set(r, []).get(r)).push(t) })
  let list = [...g.values()].map((T) => ({ n, T, b: boxOf(T) })), go = true
  while (go) { go = false; const out = []; for (const p of list) { const q = out.find((q) => meet(p.b, q.b, 0.03)); if (q) { for (const t of p.T) q.T.push(t); q.b = boxOf([[p.b.slice(0, 3), p.b.slice(3), q.b.slice(0, 3)], [q.b.slice(3), q.b.slice(3), q.b.slice(3)]]); go = true } else out.push(p) } list = out }
  parts.push(...list)
}
// only triangles near a new part are kept from the rest of the ship
const close = (t) => { const b = boxOf([t]); return parts.some((p) => meet(b, p.b, near)) }
for (const [f, file] of all) {
  if (fresh.has(f) && all.get(f) === fresh.get(f) && !(old.has(f) && readFileSync(old.get(f)).equals(readFileSync(file)))) continue
  const [lo, hi] = survey(parse(file)).bounds.map((b) => b.map((v) => v / FT)); if (!parts.some((p) => meet([...lo, ...hi], p.b, near))) continue
  const info = infos(file); for (const [node, T] of read(file, close)) rest.push({ n: { node, info: info.get(node) ?? {}, file: f }, T, b: boxOf(T) })
}
const tree = (T) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T.flat(2)), 3)); g.boundsTree = new MeshBVH(g); return g }
const I = new THREE.Matrix4(), name = (n) => n.node.replace(/^hull-/, '') + (n.info.label ? ` "${n.info.label}"` : ''), f1 = (v) => v.toFixed(1), others = [...rest, ...parts]
for (const p of parts) {
  const deck = p.n.file.match(/-S\d-(boat|[A-G])-/)?.[1]; let low = 1e9
  if (deck) for (const t of p.T) for (const v of t) low = Math.min(low, v[2] - S.deckZ(deck, v[0], v[1]))
  const g = tree(p.T), cross = []; let next = [near, '']
  for (const q of others) {
    if (q === p || !meet(p.b, q.b, near)) continue
    const T = q.T.filter((t) => meet(boxOf([t]), p.b, near)); if (!T.length) continue
    const h = tree(T), mid = new THREE.Vector3(); let count = 0, where
    g.boundsTree.bvhcast(h.boundsTree, I, { intersectsTriangles: (a, b) => { if (a.intersectsTriangle(b)) { count++; where ??= a.getMidpoint(mid).toArray().map(f1).join(' ') } return false } })
    if (count) cross.push(`${name(q.n)} x${count} at ${where}`)
    else { const s = g.boundsTree.closestPointToGeometry(h, I, {}, {}); if (s && s.distance < next[0]) next = [s.distance, name(q.n)] }
  }
  console.log(`${p.n.node} | ${p.n.info.label ?? ''} | ${p.n.info.conf ?? 'no grade'} | X ${f1(p.b[0])}..${f1(p.b[3])} Y ${f1(p.b[1])}..${f1(p.b[4])} Z ${f1(p.b[2])}..${f1(p.b[5])} | low ${low < 1e8 ? low.toFixed(2) : '?'} | crosses ${cross.join('; ') || 'none'} | next ${next[1] ? next[0].toFixed(2) + ' ' + next[1] : 'none within ' + near}`)
}
console.log(`${parts.length} new parts checked against ${rest.length} meshes`)
