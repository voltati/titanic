// SPDX-License-Identifier: GPL-3.0-or-later
// Release gate for red floor, part 2. usage: node red-eyes.mjs <joined dir> <out dir>   (through tools/bk --run)
// Draws the full models in two flat colours, without light, from every place in <out dir>/eyes.json, and counts the pixels of plain zone
// floors. It counts three kinds apart: open floor, room floor (a room ceiling lies over it) and stairs with their rails. Only open floor
// decides, room floors and stairs may show through an open doorway. LOOK at the room floors when their number grows. Window glass is opaque and doors stand as in the files, closed: a red floor inside a room does not count.
// Sides are drawn as in the viewer: a single-sided face does not hide anything from behind. 0 open floor pixels wanted, exit 1 otherwise.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { open } from '../../viewer/browser.mjs'
import { classify } from './red-class.mjs'
const [dir, out] = process.argv.slice(2).map((p) => resolve(p)), pub = join(dir, 'public'), t0 = Date.now()
const M = JSON.parse(readFileSync(join(pub, 'ship-manifest.json'))), eyes = JSON.parse(readFileSync(join(out, 'eyes.json')))
const TYPE = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC3: 3 }
const mul = (a, b) => { const r = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) r[c * 4 + i] += a[k * 4 + i] * b[c * 4 + k]; return r }
const local = (n) => {
  if (n.matrix) return n.matrix
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], s = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0]
  return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
    2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1]
}
const KEEP = JSON.parse(readFileSync(new URL('floor-keep.json', import.meta.url)))
const inRing = (g, x, y) => g.reduce((n, [ax, ay], i) => { const [bx, by] = g[(i + 1) % g.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? n ^ 1 : n }, 0)
const sets = { red: [], single: [], double: [] }, ids = ['']
for (const z of M.zones) {
  // Rooms below C deck can't be seen from an open deck. The hull is drawn whole.
  if (!z.id.startsWith('hull-') && (/-(D|E|F|G|orlop|tank)$/.test(z.id) || z.id.startsWith('ddeck'))) continue
  const b = readFileSync(join(pub, z.full)), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), at = b.byteOffset + 28 + n
  const read = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], A = TYPE[a.componentType], k = N[a.type], size = A.BYTES_PER_ELEMENT, step = (v.byteStride ?? k * size) / size, start = at + (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    const raw = new A(b.buffer.slice(start, start + ((a.count - 1) * step + k) * size))
    if (step === k) return raw
    const o = new A(a.count * k); for (let q = 0; q < a.count; q++) for (let c = 0; c < k; c++) o[q * k + c] = raw[q * step + c]
    return o
  }
  const own = { floor: [], ceil: [], stair: [] }
  const walk = (i, m) => {
    const node = j.nodes[i]; m = mul(m, local(node))
    if (node.extensions?.EXT_mesh_gpu_instancing) throw Error('instances in ' + z.id)
    if (node.mesh !== undefined) for (const p of j.meshes[node.mesh].primitives) {
      if ((p.mode ?? 4) !== 4) continue
      const pos = read(p.attributes.POSITION), mat = j.materials?.[p.material] ?? {}, idx = p.indices === undefined ? Uint32Array.from({ length: pos.length / 3 }, (_, q) => q) : read(p.indices)
      const kind = z.id.startsWith('plain-') && mat.name === 'plain' && /-(floor|ceil|stair)$/.exec(j.meshes[node.mesh].name ?? '')?.[1], red = kind === 'floor' || kind === 'stair'
      const flip = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) < 0, o = new Float32Array(idx.length * 4)
      for (let q = 0; q < idx.length; q++) {
        const c = idx[flip ? q - (q % 3) + (2 - (q % 3)) : q] * 3, x = pos[c], y = pos[c + 1], w = pos[c + 2]
        o[q * 4] = m[0] * x + m[4] * y + m[8] * w + m[12]; o[q * 4 + 1] = m[1] * x + m[5] * y + m[9] * w + m[13]; o[q * 4 + 2] = m[2] * x + m[6] * y + m[10] * w + m[14]; o[q * 4 + 3] = 0
      }
      if (kind) for (let q = 0; q < o.length; q += 4) own[kind].push(o[q], o[q + 1], o[q + 2])
      if (red) continue
      o.zone = z.id
      sets[mat.doubleSided || /glass|^clear/.test(mat.name) ? 'double' : 'single'].push(o)
    }
    for (const c of node.children ?? []) walk(c, m)
  }
  for (const r of j.scenes[j.scene ?? 0].nodes) walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  const own2 = classify(own.floor, own.ceil), bare = [] // rooms on floor-keep.json have the hull as their ceiling, so they count as rooms
  for (let t = 0; t < own2.open.length; t += 9) { const f = own2.open.slice(t, t + 9), X = (f[0] + f[3] + f[6]) / 3 / 0.3048, Y = -(f[2] + f[5] + f[8]) / 3 / 0.3048, Z = f[1] / 0.3048; for (const v of f) (KEEP.some((r) => Z >= r.z[0] && Z <= r.z[1] && r.rings.reduce((n, g) => n ^ inRing(g, X, Y), 0)) ? own2.room : bare).push(v) }
  own2.open = bare
  for (const [kind, a] of Object.entries({ ...own2, stair: own.stair })) if (a.length) {
    ids.push(z.id + ' ' + kind); const o = new Float32Array((a.length / 3) * 4); o.zone = z.id
    for (let q = 0; q < a.length / 3; q++) { o.set(a.slice(q * 3, q * 3 + 3), q * 4); o[q * 4 + 3] = ids.length - 1 }
    sets.red.push(o)
  }
}
if (process.env.DRY) { // areas only, no browser
  const sum = {}; for (const o of sets.red) { let v = 0; for (let t = 0; t < o.length; t += 12) v += Math.abs((o[t + 4] - o[t]) * (o[t + 10] - o[t + 2]) - (o[t + 8] - o[t]) * (o[t + 6] - o[t + 2])) / 2; sum[ids[o[3]]] = +(v / 0.092903).toFixed(1) }
  console.log('square feet', JSON.stringify(sum)); process.exit()
}
if (!sets.red.length || ids.length > 250) throw Error('no red floors found, or too many zones')
const F = 0.3048, W = 480, H = 360, sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), unit = (a) => a.map((x) => x / Math.hypot(...a))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], glb = ([x, y, z]) => [x * F, z * F, -y * F]
const near = 0.2, far = 400, f = 1 / Math.tan((60 * Math.PI) / 360)
const cams = eyes.map((e) => {
  const p = glb(e.eye), back = unit(sub(p, glb(e.target))), right = unit(cross([0, 1, 0], back)), up = cross(back, right)
  const view = [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, p), -dot(up, p), -dot(back, p), 1]
  return mul([(f * H) / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0], view)
})
const b = await open(), counts = []
const pieces = [] // [set, bytes, box]: one per zone and set, so that zones out of view are skipped
for (const k in sets) {
  const zones = new Map(); for (const a of sets[k]) zones.set(a.zone, [...(zones.get(a.zone) ?? []), a])
  for (const list of zones.values()) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
    for (const a of list) for (let i = 0; i < a.length; i++) { const c = i & 3; if (c < 3) { if (a[i] < lo[c]) lo[c] = a[i]; if (a[i] > hi[c]) hi[c] = a[i] } }
    pieces.push([k, Buffer.concat(list.map((a) => Buffer.from(a.buffer))), [0, 1, 2, 3, 4, 5, 6, 7].map((q) => [0, 1, 2].map((c) => ((q >> c) & 1 ? hi : lo)[c]))])
  }
}
const seen = (m) => pieces.flatMap((p, i) => {
  const q = p[2].map(([x, y, z]) => [0, 1, 2, 3].map((c) => m[c] * x + m[4 + c] * y + m[8 + c] * z + m[12 + c]))
  return [0, 1, 2].some((c) => q.every((v) => v[c] > v[3]) || q.every((v) => v[c] < -v[3])) ? [] : [i]
})
console.log('megabytes', (pieces.reduce((s, p) => s + p[1].length, 0) / 1e6).toFixed(0), 'pieces', pieces.length)
try {
  await b.page.route('**/red-gate/*', (r) => { const k = r.request().url().split('/').at(-1); return k === 'page' ? r.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }) : r.fulfill({ contentType: 'application/octet-stream', body: pieces[k][1] }) })
  await b.page.goto(b.url.replace(/\/?$/, '/') + 'red-gate/page')
  const size = await b.page.evaluate(async ([W, H, kinds]) => {
    const c = document.querySelector('canvas'); c.width = W; c.height = H
    const g = (window.g = c.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })), P = (window.P = g.createProgram())
    for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec4 a; uniform mat4 m; flat out float k; void main(){ k = a.w; gl_Position = m * vec4(a.xyz, 1.); }'], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; flat in float k; out vec4 o; void main(){ o = k > .5 ? vec4(1., k / 255., 0., 1.) : vec4(0., 0., 1., 1.); }']]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(P, h) }
    g.linkProgram(P); g.useProgram(P); g.enable(g.DEPTH_TEST); g.clearColor(0, 0, 0, 1); window.S = []
    for (const [i, k] of kinds.entries()) {
      const d = await (await fetch(i)).arrayBuffer(), v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW)
      const a = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 4, g.FLOAT, false, 0, 0); S.push([k, v, d.byteLength / 16])
    }
    if (g.getError()) throw Error('the graphics card refused the ship')
    return S.reduce((o, s) => ((o[s[0]] = (o[s[0]] ?? 0) + s[2] / 3), o), {})
  }, [W, H, pieces.map((p) => p[0])])
  console.log('loaded', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
  const draw = (list) => b.page.evaluate(([list, W, H]) => list.map(([m, on]) => {
    g.viewport(0, 0, W, H); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniformMatrix4fv(g.getUniformLocation(P, 'm'), false, m)
    for (const i of on) { const [k, v, n] = S[i]; k === 'double' ? g.disable(g.CULL_FACE) : g.enable(g.CULL_FACE); g.bindVertexArray(v); g.drawArrays(g.TRIANGLES, 0, n) }
    const d = new Uint8Array(W * H * 4), r = {}; g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, d); let drawn = 0
    for (let i = 0; i < d.length; i += 4) if (d[i]) r[d[i + 1]] = (r[d[i + 1]] ?? 0) + 1; else if (d[i + 2]) drawn++
    if (g.getError()) throw Error('draw failed')
    return [r, drawn]
  }), [list, W, H])
  for (let i = 0; i < cams.length; i += 20) { counts.push(...(await draw(cams.slice(i, i + 20).map((m) => [m, seen(m)])))); if (i % 240 === 0) console.log('drawn', counts.length, ((Date.now() - t0) / 1000).toFixed(0) + ' s') }
  const rows = counts.map(([r, drawn], i) => ({ name: eyes[i].name, drawn, red: Object.entries(r).reduce((s, [k, n]) => s + (ids[k].endsWith(' open') ? n : 0), 0), zones: Object.fromEntries(Object.entries(r).map(([k, n]) => [ids[k], n])) }))
  const bad = rows.filter((r) => r.red).sort((x, y) => y.red - x.red), sum = {}, place = {}
  for (const r of bad) { for (const [k, n] of Object.entries(r.zones)) sum[k] = (sum[k] ?? 0) + n; const p = r.name.split('-').slice(0, 3).join('-'); place[p] = (place[p] ?? 0) + r.red }
  writeFileSync(join(out, 'red.json'), JSON.stringify(rows))
  for (const r of bad.slice(0, 6)) { const m = cams[eyes.findIndex((e) => e.name === r.name)]; await draw([[m, seen(m)]]); writeFileSync(join(out, r.name + '.png'), Buffer.from((await b.page.evaluate(() => document.querySelector('canvas').toDataURL())).split(',')[1], 'base64')) }
  for (const r of bad) console.log(String(r.red).padStart(7), r.name, JSON.stringify(r.zones))
  console.log('triangles', JSON.stringify(size), 'views that show nothing', rows.filter((r) => !r.drawn && !r.red).length)
  console.log('by zone', JSON.stringify(sum)); console.log('by place', JSON.stringify(place))
  const kinds = {}; for (const r of rows) for (const [k, n] of Object.entries(r.zones)) { const q = k.split(' ')[1]; kinds[q] = (kinds[q] ?? 0) + n }
  const inside = {}; for (const r of rows) for (const [k, n] of Object.entries(r.zones)) if (!k.endsWith(' open')) { const p = r.name.split('-').slice(0, 3).join('-') + ' ' + k; inside[p] = (inside[p] ?? 0) + n }
  console.log('kinds', JSON.stringify(kinds)); console.log('room floors and stairs by place', JSON.stringify(Object.fromEntries(Object.entries(inside).sort((a, b) => b[1] - a[1]).slice(0, 30))))
  const red = bad.reduce((s, r) => s + r.red, 0); console.log(red ? 'FAIL' : 'PASS', 'red pixels', red, 'in', bad.length, 'of', rows.length, 'pictures', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
  process.exitCode = red ? 1 : 0
} finally { await b.close() }
