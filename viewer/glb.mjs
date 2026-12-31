// SPDX-License-Identifier: GPL-3.0-or-later
// Reads GLB files without three.js: is the file whole, what is in it, and has its shape changed?
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
export function parse(file) {
  const buf = readFileSync(file)
  if (buf.length < 20 || buf.toString('latin1', 0, 4) !== 'glTF') throw Error('is not a GLB file')
  if (buf.readUInt32LE(8) !== buf.length) throw Error(`is cut off: ${buf.length} of ${buf.readUInt32LE(8)} bytes`)
  const size = buf.readUInt32LE(12), json = JSON.parse(buf.toString('utf8', 20, 20 + size))
  return { json, bin: buf.subarray(28 + size) }
}
const mul = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0))
function local(n) {
  if (n.matrix) return n.matrix
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [a, b, c] = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0]
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]
}
/** Walks the scene. use(node, world matrix, extras gathered from the parents). */
export function walk(json, use) {
  const go = (i, m, up) => {
    const n = json.nodes?.[i]
    if (!n) throw Error('names a node that is not there: ' + i)
    const w = mul(m, local(n)), extras = { ...up, ...n.extras }
    use(n, w, extras)
    for (const c of n.children ?? []) go(c, w, extras)
  }
  for (const i of json.scenes?.[json.scene ?? 0]?.nodes ?? []) go(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], {})
}
/** Triangles, draw calls, box in ship coordinates and the number of parts without a grade of certainty. */
export function survey({ json }) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]
  let triangles = 0, calls = 0, ungraded = 0
  walk(json, (n, m, extras) => {
    if (n.mesh === undefined) return
    if (!extras.conf) ungraded++
    for (const p of json.meshes[n.mesh].primitives) {
      const at = json.accessors[p.attributes.POSITION]
      triangles += (p.indices === undefined ? at.count : json.accessors[p.indices].count) / 3
      calls++
      for (let c = 0; c < 8; c++) {
        const q = [0, 1, 2].map((k) => (c >> k & 1 ? at.max : at.min)[k])
        const [x, y, z] = [0, 1, 2].map((r) => m[r] * q[0] + m[4 + r] * q[1] + m[8 + r] * q[2] + m[12 + r])
        ;[x, -z, y].forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v) })
      }
    }
  })
  return { triangles, calls, ungraded, bounds: [min, max] }
}
/** Every triangle of the parts whose name matches, as three points in ship coordinates. */
export function triangles(file, name, use) {
  const { json, bin } = parse(file)
  const read = (i) => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], wide = a.type === 'VEC3' ? 3 : 1
    const [size, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[a.componentType]
    const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = v.byteStride ?? size * wide
    return (k, c = 0) => bin[get](at + k * stride + c * size)
  }
  walk(json, (n, m) => {
    if (n.mesh === undefined || !name.test(n.name ?? '')) return
    for (const p of json.meshes[n.mesh].primitives) {
      const pos = read(p.attributes.POSITION), ix = p.indices === undefined ? (i) => i : read(p.indices)
      const count = json.accessors[p.indices ?? p.attributes.POSITION].count
      for (let i = 0; i < count; i += 3) use([0, 1, 2].map((k) => {
        const v = ix(i + k), q = [pos(v, 0), pos(v, 1), pos(v, 2)], [x, y, z] = [0, 1, 2].map((r) => m[r] * q[0] + m[4 + r] * q[1] + m[8 + r] * q[2] + m[12 + r])
        return [x, -z, y]
      }))
    }
  })
}
/** Changes when the shape changes, and not when only pictures, colours or notes do. */
export function shapeHash(file) {
  const { json, bin } = parse(file), h = createHash('sha1')
  const add = (v) => h.update(JSON.stringify(v) ?? '-')
  add(json.nodes?.map((n) => [n.name, n.mesh, n.children, n.matrix, n.translation, n.rotation, n.scale, n.extras?.door ?? 0, n.extras?.lift ?? 0]))
  const used = new Set()
  for (const m of json.meshes ?? []) for (const p of m.primitives) {
    add(json.materials?.[p.material]?.name)
    for (const i of [p.indices, p.attributes.POSITION]) if (i !== undefined) used.add(i)
  }
  for (const i of [...used].sort((a, b) => a - b)) {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView]
    add([a.count, a.componentType, a.type, a.byteOffset])
    h.update(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength))
  }
  return h.digest('hex')
}
