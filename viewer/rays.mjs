// SPDX-License-Identifier: GPL-3.0-or-later
// A search tree for sky.mjs, which casts millions of rays. Made for that alone: no objects are created per ray.
export class Rays {
  /** tri: nine numbers per triangle. */
  constructor(tri) {
    const n = tri.length / 9, order = Uint32Array.from({ length: n }, (_, i) => i)
    const lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const a = tri[i * 9 + k], b = tri[i * 9 + 3 + k], c = tri[i * 9 + 6 + k]
      lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2
    }
    const box = new Float32Array(Math.max(1, 2 * n) * 6), info = new Int32Array(Math.max(1, 2 * n) * 2)
    let nodes = 1
    const BINS = 12, count = new Int32Array(BINS), bins = new Float32Array(BINS * 6), right = new Float32Array(BINS)
    const area = (b, o) => { const x = b[o + 3] - b[o], y = b[o + 4] - b[o + 1], z = b[o + 5] - b[o + 2]; return x * y + y * z + z * x }
    const grow = (b, o, i) => { for (let k = 0; k < 3; k++) { b[o + k] = Math.min(b[o + k], lo[i * 3 + k]); b[o + 3 + k] = Math.max(b[o + 3 + k], hi[i * 3 + k]) } }
    const clear = (b, o) => { for (let k = 0; k < 3; k++) { b[o + k] = Infinity; b[o + 3 + k] = -Infinity } }
    const acc = new Float32Array(6), join = (a, o) => { for (let k = 0; k < 3; k++) { acc[k] = Math.min(acc[k], a[o + k]); acc[3 + k] = Math.max(acc[3 + k], a[o + 3 + k]) } }
    const todo = [[0, 0, n]]
    while (todo.length) {
      const [node, from, to] = todo.pop()
      clear(box, node * 6)
      for (let i = from; i < to; i++) grow(box, node * 6, order[i])
      let best = Infinity, axis = -1, cut = 0, m0 = 0, scale = 0
      if (to - from > 3) for (let a = 0; a < 3; a++) {
        let min = Infinity, max = -Infinity
        for (let i = from; i < to; i++) { const v = mid[order[i] * 3 + a]; if (v < min) min = v; if (v > max) max = v }
        if (max - min < 1e-6) continue
        const s = (BINS * 0.9999) / (max - min)
        count.fill(0); for (let b = 0; b < BINS; b++) clear(bins, b * 6)
        for (let i = from; i < to; i++) { const b = Math.floor((mid[order[i] * 3 + a] - min) * s); count[b]++; grow(bins, b * 6, order[i]) }
        clear(acc, 0); let c = 0
        for (let b = BINS - 1; b > 0; b--) { c += count[b]; join(bins, b * 6); right[b] = c ? c * area(acc, 0) : 0 }
        clear(acc, 0); c = 0
        for (let b = 0; b < BINS - 1; b++) {
          c += count[b]; join(bins, b * 6)
          if (!c || c === to - from) continue
          const cost = c * area(acc, 0) + right[b + 1]
          if (cost < best) { best = cost; axis = a; cut = b; m0 = min; scale = s }
        }
      }
      let split = -1
      if (axis >= 0 && (to - from > 8 || best < (to - from - 1) * area(box, node * 6))) {
        let i = from, j = to - 1
        while (i <= j) if (Math.floor((mid[order[i] * 3 + axis] - m0) * scale) <= cut) i++
        else { const t = order[i]; order[i] = order[j]; order[j--] = t }
        split = i
      } else if (to - from > 8) split = (from + to) >> 1
      if (split <= from || split >= to) { info[node * 2] = -1 - from; info[node * 2 + 1] = to - from; continue }
      const child = nodes; nodes += 2
      info[node * 2] = child
      todo.push([child, from, split], [child + 1, split, to])
    }
    this.box = box.slice(0, nodes * 6); this.info = info; this.order = order
    this.t = new Float32Array(n * 9) // corner and two edges, in tree order
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const s = order[i] * 9 + k
      this.t[i * 9 + k] = tri[s]; this.t[i * 9 + 3 + k] = tri[s + 3] - tri[s]; this.t[i * 9 + 6 + k] = tri[s + 6] - tri[s]
    }
    this.size = n
    this.stack = new Int32Array(256); this.enter = new Float64Array(256)
    this.lastIndex = -1; this.distance = Infinity; this.triangle = -1; this.normal = [0, 0, 0]
  }
  /** A blocker from the previous point often lies on the next sightline.
   * Accept only an interior hit. The ordinary traversal handles all edges. */
  blockedBy(q, o, d, far) {
    if (q < 0) return false
    const t = this.t
    const ax = t[q+3], ay = t[q+4], az = t[q+5], bx = t[q+6], by = t[q+7], bz = t[q+8]
    const px = d.y*bz-d.z*by, py = d.z*bx-d.x*bz, pz = d.x*by-d.y*bx
    const det = ax*px+ay*py+az*pz
    if (det === 0) return false
    const f=1/det, sx=o.x-t[q], sy=o.y-t[q+1], sz=o.z-t[q+2]
    const u=(sx*px+sy*py+sz*pz)*f
    if (u < 1e-5 || u > .99999) return false
    const rx=sy*az-sz*ay, ry=sz*ax-sx*az, rz=sx*ay-sy*ax
    const v=(d.x*rx+d.y*ry+d.z*rz)*f
    if (v < 1e-5 || u+v > .99999) return false
    const w=(bx*rx+by*ry+bz*rz)*f
    return w > 1e-5 && w < far
  }
  /** Looks for the first triangle, or with any for just one. Afterwards distance, triangle and normal are set. */
  cast(o, d, far, any = false) {
    this.triangle = -1; this.distance = Infinity
    if (!this.size) return false
    const { box, info, t, stack, enter } = this, ox = o.x, oy = o.y, oz = o.z, dx = d.x, dy = d.y, dz = d.z
    const ix = 1 / (dx || 1e-30), iy = 1 / (dy || 1e-30), iz = 1 / (dz || 1e-30)
    let best = far, found = -1, top = 1
    stack[0] = 0; enter[0] = 0
    while (top) {
      if (enter[--top] > best) continue
      const node = stack[top], child = info[node * 2]
      if (child < 0) {
        for (let i = -1 - child, end = i + info[node * 2 + 1]; i < end; i++) {
          const q = i * 9, ax = t[q + 3], ay = t[q + 4], az = t[q + 5], bx = t[q + 6], by = t[q + 7], bz = t[q + 8]
          const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz
          if (det === 0) continue
          const f = 1 / det, sx = ox - t[q], sy = oy - t[q + 1], sz = oz - t[q + 2], u = (sx * px + sy * py + sz * pz) * f
          if (u < -1e-6 || u > 1.000001) continue
          const rx = sy * az - sz * ay, ry = sz * ax - sx * az, rz = sx * ay - sy * ax, v = (dx * rx + dy * ry + dz * rz) * f
          if (v < -1e-6 || u + v > 1.000001) continue
          const w = (bx * rx + by * ry + bz * rz) * f
          if (w >= 0 && w < best) { best = w; found = i; if (any) { this.lastIndex = q; return true } }
        }
        continue
      }
      let near0 = 0, near1 = 0, hit0 = false, hit1 = false
      for (let c = 0; c < 2; c++) {
        const b = (child + c) * 6
        const x0 = (box[b] - ox) * ix, x1 = (box[b + 3] - ox) * ix, y0 = (box[b + 1] - oy) * iy, y1 = (box[b + 4] - oy) * iy, z0 = (box[b + 2] - oz) * iz, z1 = (box[b + 5] - oz) * iz
        const near = Math.max(x0 < x1 ? x0 : x1, y0 < y1 ? y0 : y1, z0 < z1 ? z0 : z1, 0), exit = Math.min(x0 < x1 ? x1 : x0, y0 < y1 ? y1 : y0, z0 < z1 ? z1 : z0)
        const ok = near <= exit * 1.000001 + 1e-6 && near <= best
        if (c) { near1 = near; hit1 = ok } else { near0 = near; hit0 = ok }
      }
      if (hit0 && hit1) {
        const swap = near0 < near1 ? 1 : 0 // the nearer one goes on top
        stack[top] = child + swap; enter[top++] = swap ? near1 : near0
        stack[top] = child + 1 - swap; enter[top++] = swap ? near0 : near1
      } else if (hit0) { stack[top] = child; enter[top++] = near0 }
      else if (hit1) { stack[top] = child + 1; enter[top++] = near1 }
    }
    if (found < 0) return false
    const q = found * 9, ax = t[q + 3], ay = t[q + 4], az = t[q + 5], bx = t[q + 6], by = t[q + 7], bz = t[q + 8]
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1
    this.normal[0] = nx / l; this.normal[1] = ny / l; this.normal[2] = nz / l
    this.distance = best; this.triangle = this.order[found]
    return true
  }
}
