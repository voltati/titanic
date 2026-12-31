// SPDX-License-Identifier: GPL-3.0-or-later
// Sorts the floor of a plain zone for the red floor gate. Metres, y up. floors and ceils: flat arrays x,y,z per corner, three corners per triangle.
// room: a ceiling of the same zone lies 1.8 to 4.5 m above. Such floor belongs to a room and may show through an open doorway.
// open: anything else. A triangle that is partly covered is split down to 0.25 m. What stays mixed counts as open.
export function classify(floors, ceils) {
  const C = 1, grid = new Map(), key = (i, k) => i * 100003 + k
  for (let t = 0; t < ceils.length; t += 9) {
    const x = [ceils[t], ceils[t + 3], ceils[t + 6]], z = [ceils[t + 2], ceils[t + 5], ceils[t + 8]]
    if (Math.abs((x[1] - x[0]) * (z[2] - z[0]) - (x[2] - x[0]) * (z[1] - z[0])) < 1e-9) continue
    for (let i = Math.floor(Math.min(...x) / C); i <= Math.floor(Math.max(...x) / C); i++) for (let k = Math.floor(Math.min(...z) / C); k <= Math.floor(Math.max(...z) / C); k++) { const q = key(i, k); if (!grid.has(q)) grid.set(q, []); grid.get(q).push(t) }
  }
  const covered = ([x, y, z]) => (grid.get(key(Math.floor(x / C), Math.floor(z / C))) ?? []).some((t) => {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = ceils.slice(t, t + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v
    if (u < -1e-6 || v < -1e-6 || w < -1e-6) return false
    const h = u * ay + v * by + w * cy - y; return h > 1.8 && h < 4.5
  })
  const out = { open: [], room: [] }, mid = (a, b) => a.map((q, i) => (q + b[i]) / 2)
  const put = (a, b, c) => {
    const m = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3), to = (p, f = 0.97) => p.map((q, i) => m[i] + (q - m[i]) * f)
    const n = [m, to(a), to(b), to(c), to(mid(a, b)), to(mid(b, c)), to(mid(c, a))].filter(covered).length
    const long = Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(b[0] - c[0], b[2] - c[2]), Math.hypot(c[0] - a[0], c[2] - a[2]))
    // Long pieces are split even when all seven points agree, so that a hole between the points is not missed.
    if (long > 2 || (n > 0 && n < 7 && long > 0.25)) { const p = mid(a, b), q = mid(b, c), r = mid(c, a); put(a, p, r); put(p, b, q); put(r, q, c); put(p, q, r); return }
    out[n === 7 ? 'room' : 'open'].push(...a, ...b, ...c)
  }
  for (let t = 0; t < floors.length; t += 9) put([floors[t], floors[t + 1], floors[t + 2]], [floors[t + 3], floors[t + 4], floors[t + 5]], [floors[t + 6], floors[t + 7], floors[t + 8]])
  return out
}
export const area = (a) => { let s = 0; for (let t = 0; t < a.length; t += 9) s += Math.abs((a[t + 3] - a[t]) * (a[t + 8] - a[t + 2]) - (a[t + 6] - a[t]) * (a[t + 5] - a[t + 2])) / 2; return s }
if (process.argv[1]?.endsWith('red-class.mjs')) {
  // a room 6 by 4 m with its ceiling, and 2 m of bare floor beside it
  const quad = (x0, x1, z0, z1, y) => [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1], r = classify(quad(0, 8, 0, 4, 0), quad(0, 6, 0, 4, 2.6))
  const [o, i] = [area(r.open), area(r.room)]; console.log('open', o.toFixed(2), 'room', i.toFixed(2), 'together', (o + i).toFixed(3))
  if (Math.abs(o + i - 32) > 1e-6 || o < 8 || o > 9.3 || area(classify(quad(0, 8, 0, 4, 0), quad(0, 8, 0, 4, 6)).room)) throw Error('red-class test failed')
  console.log('PASS')
}
