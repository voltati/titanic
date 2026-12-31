// SPDX-License-Identifier: GPL-3.0-or-later
// The light form of the glazed A deck screen is a whole wall with dark panes laid on its outside, so from inside it is blank.
// Cuts the panes out of the wall, turns them outward only, and puts tinted glass behind them as in the full form.
// Runs after join.mjs. A second run changes nothing. No name or place of a window is written here: both come from the panes.
//   node screen.mjs [public folder]
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { parse, survey } from './glb.mjs'
const at = process.argv[2] ?? 'public', file = at + '/ship-manifest.json', data = JSON.parse(readFileSync(file)), SIDE = 14.33
const read = ({ json, bin }, i) => {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], k = { VEC3: 3, VEC2: 2, SCALAR: 1 }[a.type], [size, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'] }[a.componentType]
  const o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), st = v.byteStride ?? size * k
  return Array.from({ length: a.count }, (_, n) => k === 1 ? bin[get](o + n * st) : Array.from({ length: k }, (_, c) => bin[get](o + n * st + c * size)))
}
let zones = 0, windows = 0
// One row of light cells would lie in the plane of the screen, where it is chance whether it sees the deck or the sea.
// Half a metre more on both sides puts the screen midway between two rows. Only over the ship's width: the heights are right as they are.
const shift = (z) => { if (z.widened) return; z.bounds[0][1] -= 0.5; z.bounds[1][1] += 0.5; z.widened = true; zones++ }
for (const z of data.zones.filter((z) => /^hull-S\d-A$/.test(z.id))) {
  const path = at + '/' + z.light, g = parse(path), { json } = g
  if (json.materials.some((m) => m.name === 'screen pane')) { shift(z); console.log(z.id, 'done before'); continue }
  const plain = json.nodes.every((n) => !n.matrix && !n.rotation && !n.scale && !(n.translation ?? []).some(Boolean))
  // The panes lie on the screen's own line. Deckhouse windows are further in.
  let done = 0
  const chunks = [g.bin], add = (list, type, componentType) => {
    const flat = list.flat(), buf = componentType === 5126 ? Buffer.from(Float32Array.from(flat).buffer) : Buffer.from(Uint32Array.from(flat).buffer)
    const byteOffset = chunks.reduce((s, c) => s + c.length, 0); chunks.push(buf)
    json.bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length })
    const k = type === 'VEC3' ? 3 : type === 'VEC2' ? 2 : 1, a = { bufferView: json.bufferViews.length - 1, componentType, count: list.length, type }
    if (k === 3) { a.min = [0, 1, 2].map((c) => Math.min(...list.map((q) => q[c]))); a.max = [0, 1, 2].map((c) => Math.max(...list.map((q) => q[c]))) }
    return json.accessors.push(a) - 1
  }
  for (const mesh of json.meshes) {
    const named = (n) => mesh.primitives.find((p) => json.materials[p.material]?.name === n), pane = named('dark glass'), wall = named('white paint')
    if (!pane || !wall) continue
    const get = (p) => { const P = read(g, p.attributes.POSITION), N = read(g, p.attributes.NORMAL), U = read(g, p.attributes.TEXCOORD_0), I = read(g, p.indices); return Array.from({ length: I.length / 3 }, (_, t) => [0, 1, 2].map((k) => { const i = I[t * 3 + k]; return { p: P[i], n: N[i], u: U[i] } })) }
    const outer = (t) => t.every((v) => Math.abs(Math.abs(v.p[2]) - SIDE) < 0.06), panes = get(pane).filter(outer), other = get(pane).filter((t) => !outer(t))
    if (!panes.length) continue
    if (!plain) throw Error(z.id + ': the light model has moved nodes')
    const holes = [] // x0, x1 and the sill and head at both sides
    for (let i = 0; i < panes.length; i += 2) {
      const q = [...panes[i], ...panes[i + 1]].map((v) => v.p), x0 = Math.min(...q.map((v) => v[0])), x1 = Math.max(...q.map((v) => v[0])), end = (x) => { const y = q.filter((v) => Math.abs(v[0] - x) < 1e-3).map((v) => v[1]); return [Math.min(...y), Math.max(...y)] }
      if (q.some((v) => Math.min(Math.abs(v[0] - x0), Math.abs(v[0] - x1)) > 1e-3)) throw Error(z.id + ': a pane is not a rectangle')
      holes.push({ side: Math.sign(q[0][2]), x0, x1, a: end(x0), b: end(x1), tris: [panes[i], panes[i + 1]] })
    }
    const keep = [], quads = [], src = get(wall)
    for (let i = 0; i < src.length; i++) {
      const t = src[i], lies = (t) => t && t.every((v) => Math.abs(Math.abs(v.p[2]) - SIDE) < 0.01), xs = (ts) => [...new Set(ts.flat().map((v) => +v.p[0].toFixed(3)))], over = (ts) => { const x = xs(ts), s = Math.sign(ts[0][0].p[2]); return holes.some((h) => h.side === s && h.x0 < Math.max(...x) - 1e-3 && h.x1 > Math.min(...x) + 1e-3) }
      if (!lies(t) || !over([t])) { keep.push(t); continue }
      const two = [t, src[i + 1]], x = xs(two); if (!lies(src[i + 1]) || x.length !== 2) throw Error(z.id + ': the screen wall is not made of upright rectangles')
      i++; quads.push({ two, x0: Math.min(...x), x1: Math.max(...x) })
    }
    const out = []
    for (const q of quads) {
      const all = q.two.flat(), s = Math.sign(all[0].p[2]), end = (x) => { const v = all.filter((v) => Math.abs(v.p[0] - x) < 2e-3).sort((a, b) => a.p[1] - b.p[1]); return [v[0], v.at(-1)] }, [l0, l1] = end(q.x0), [r0, r1] = end(q.x1)
      const mix = (a, b, t) => ({ p: a.p.map((v, k) => v + (b.p[k] - v) * t), n: a.n, u: a.u.map((v, k) => v + (b.u[k] - v) * t) }), on = (x) => { const t = (x - q.x0) / (q.x1 - q.x0); return [mix(l0, r0, t), mix(l1, r1, t)] }, up = ([a, b], y) => mix(a, b, (y - a.p[1]) / (b.p[1] - a.p[1]))
      const mine = holes.filter((h) => h.side === s && h.x0 < q.x1 && h.x1 > q.x0), cuts = [...new Set([q.x0, q.x1, ...mine.flatMap((h) => [h.x0, h.x1])].filter((x) => x >= q.x0 && x <= q.x1))].sort((a, b) => a - b)
      // Same winding as the wall had.
      const [A, B, C] = q.two[0].map((v) => v.p), way = Math.sign((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])), quad = (a, b, c, d) => out.push(...(way > 0 ? [[a, b, c], [a, c, d]] : [[a, c, b], [a, d, c]]))
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [x, X] = [cuts[i], cuts[i + 1]]; if (X - x < 1e-4) continue
        const L = on(x), R = on(X), h = mine.find((h) => h.x0 <= x + 1e-4 && h.x1 >= X - 1e-4)
        if (!h) { quad(L[0], R[0], R[1], L[1]); continue }
        const y = (k, x) => h.a[k] + (h.b[k] - h.a[k]) * (x - h.x0) / (h.x1 - h.x0), [s0, s1, h0, h1] = [up(L, y(0, x)), up(R, y(0, X)), up(L, y(1, x)), up(R, y(1, X))]
        quad(L[0], R[0], s1, s0); quad(h0, h1, R[1], L[1])
      }
    }
    // Outward only, so that nobody on the promenade sees them, and tinted glass that faces in.
    const face = (t, want) => { const [a, b, c] = t.map((v) => v.p), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return Math.sign(nz) === want ? t : [t[0], t[2], t[1]] }
    const outward = panes.map((t) => face(t, Math.sign(t[0].p[2]))), inward = panes.map((t) => face(t, -Math.sign(t[0].p[2])).map((v) => ({ ...v, n: [0, 0, -Math.sign(v.p[2])] })))
    const prim = (ts, material) => { const v = ts.flat(); return { attributes: { POSITION: add(v.map((q) => q.p), 'VEC3', 5126), NORMAL: add(v.map((q) => q.n), 'VEC3', 5126), TEXCOORD_0: add(v.map((q) => q.u), 'VEC2', 5126) }, indices: add(v.map((_, i) => i), 'SCALAR', 5125), material } }
    const material = (m) => json.materials.push(m) - 1, dark = json.materials[pane.material]
    const list = mesh.primitives.filter((p) => p !== pane && p !== wall)
    if (other.length) list.push(prim(other, pane.material))
    list.push(prim([...keep, ...out], wall.material), prim(outward, material({ ...dark, name: 'screen pane', doubleSided: false })), prim(inward, material({ name: 'glass', alphaMode: 'BLEND', pbrMetallicRoughness: { baseColorFactor: [0.045, 0.06, 0.065, 0.45], metallicFactor: 0, roughnessFactor: 0.06 } })))
    mesh.primitives = list; done += holes.length
  }
  if (!done) continue
  json.buffers[0].byteLength = chunks.reduce((s, c) => s + c.length, 0)
  let text = Buffer.from(JSON.stringify(json)); text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 32)])
  const bin = Buffer.concat(chunks), head = Buffer.alloc(20), mid = Buffer.alloc(8)
  head.write('glTF', 0, 'latin1'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); head.writeUInt32LE(text.length, 12); head.write('JSON', 16, 'latin1'); mid.writeUInt32LE(bin.length, 0); mid.write('BIN\0', 4, 'latin1')
  const before = survey(g.json === json ? parse(path) : g), size = readFileSync(path).length
  writeFileSync(path + '.new', Buffer.concat([head, text, mid, bin])); renameSync(path + '.new', path)
  const now = survey(parse(path)); if (z.stats?.light) z.stats.light = [now.triangles, now.calls]
  zones++; shift(z); windows += done; console.log(z.id, done, 'windows,', before.triangles, '->', now.triangles, 'triangles,', before.calls, '->', now.calls, 'draw calls,', ((28 + text.length + bin.length - size) / 1024).toFixed(0), 'kB more')
}
if (zones) writeFileSync(file, JSON.stringify(data))
console.log(windows, 'windows cut')
