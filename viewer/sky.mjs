// SPDX-License-Identifier: GPL-3.0-or-later
// Computes each zone's light grid: lamps with inverse-square falloff, open sky and two bounces, blocked by the collision geometry.
// node --experimental-strip-types sky.mjs [public/manifest.json] [step in metres] [--seconds n] [--all] [--only id,id]
// A result is kept in cache/light under a hash of everything it depends on: the shapes of the zone and of its
// neighbours, the lamps near it and this program. Only zones without a kept result are computed.
// With --seconds it starts no new zone after that time and exits with 75. Run it again to go on.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync, statSync, utimesSync, rmSync } from 'node:fs'
import { serialize, deserialize } from 'node:v8'
import { renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { Vector3 as V, Box3, DataUtils, Mesh, Triangle } from 'three'
import { load as glb } from './world.ts'
import { shapeHash } from './glb.mjs'
import { cached, sunSearch } from './sky-trees.mjs'
import { Rays } from './rays.mjs'
import { ship } from './physics.ts'
import { LUX, sunDirection } from './light.ts'
const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1] }
const seconds = Number(flag('--seconds') ?? Infinity), pick = flag('--only')?.split(',')
const all = args.includes('--all') && args.splice(args.indexOf('--all'), 1)
const [file = 'public/manifest.json', stepText = '0.5', only] = args
const step = Number(stepText), LAMPS = 14, STORE = 'cache/light/'
const data = JSON.parse(readFileSync(file, 'utf8'))
const boxOf = (z) => new Box3().setFromPoints(z.bounds.map(ship))
const gap = (a, b) => Math.hypot(...['x', 'y', 'z'].map((k) => Math.max(0, a.min[k] - b.max[k], b.min[k] - a.max[k])))
if (only === undefined) {
  // Imported here, because the key covers the lines above and only the marked zones need new light.
  const [{ parse }, { hiddenPanes }] = await Promise.all([import('./glb.mjs'), import('./world.ts')])
  const t0 = performance.now(), hashes = new Map(), boxes = new Map(data.zones.map((z) => [z.id, boxOf(z)]))
  const shape = (z) => {
    if (!hashes.has(z.id)) {
      const { json } = parse('public/' + z.full), marked = json.meshes?.some((m) => hiddenPanes(json, m)) ? ['panes'] : []
      hashes.set(z.id, [z.id, z.bounds, shapeHash('public/' + z.collision), shapeHash('public/' + z.full), ...marked])
    }
    return hashes.get(z.id)
  }
  // Only the lines that compute light count. This block that hands out the work does not.
  const text = readFileSync(import.meta.filename, 'utf8'), program = text.slice(0, text.indexOf('\nif (only === undefined)')) + text.slice(text.indexOf('\nconst zones = [], NEAR')) + readFileSync(new URL('rays.mjs', import.meta.url), 'utf8') + readFileSync(new URL('./sky-trees.mjs', import.meta.url), 'utf8') + JSON.stringify([LUX, sunDirection])
  const keyOf = (z) => {
    const box = boxes.get(z.id)
    const beside = data.zones.filter((o) => o !== z && (z.neighbours?.includes(o.id) || gap(box, boxes.get(o.id)) < 1)).sort((a, b) => (a.id < b.id ? -1 : 1))
    // A lamp counts when it hangs in this zone or in one beside it. Lamps further off are behind other zones.
    const by = [z, ...beside].map((o) => boxes.get(o.id))
    const lamps = (data.lights ?? []).filter((l) => { const p = ship(l); return box.distanceToPoint(p) < LAMPS && by.some((b) => b.distanceToPoint(p) < 0.5) })
    return createHash('sha1').update(program + JSON.stringify([step, z.probeStep, z.pad, shape(z), beside.map(shape), lamps, data.hull ? 0 : [data.mock, data.deckLevels?.B]])).digest('hex')
  }
  mkdirSync(STORE, { recursive: true })
  const jobs = data.zones.map((z) => ({ z, key: keyOf(z) }))
  // The cache marker must match the binary, even after an interrupted job.
  function complete({ z, key }, checkPublic = false) {
    try {
      const probe = JSON.parse(readFileSync(STORE + key + '.json', 'utf8'))
      const n = probe.dims.reduce((a,b) => a*b, 1)
      if (probe.dims.length !== 3 || !Number.isSafeInteger(n) || n <= 0 ||
          statSync(STORE + key + '.bin').size !== n * 18) return false
      if (!checkPublic) return true
      const {file: path, ...metadata} = z.probe ?? {}
      return path === z.full.replace(/(-full)?\.glb$/, '') + '-light.bin' &&
        JSON.stringify(metadata) === JSON.stringify(probe) &&
        readFileSync('public/' + path).equals(readFileSync(STORE + key + '.bin'))
    } catch { return false }
  }
  if (process.env.VERIFY_LIGHT === '1') {
    const bad = jobs.filter(j=>!complete(j,true))
    if (bad.length) throw Error('FAIL missing, stale or incomplete light for ' + bad.map(j=>j.z.id).join(', '))
    console.log('Verified light and visibility for ' + jobs.length + ' zones against their cache keys and binary grids.')
    process.exit(0)
  }
  const todo = jobs.filter(job => (pick ? pick.includes(job.z.id) : all) || !complete(job))
  console.log(`Light: ${jobs.length - todo.length} of ${jobs.length} zones unchanged, ${todo.length} to compute. Checked in ${Math.round(performance.now() - t0)} ms.`)
  // SKY_FIRST=id,id: these zones before the others.
  const first = (process.env.SKY_FIRST ?? '').split(',')
  todo.sort((a, b) => first.includes(b.z.id) - first.includes(a.z.id))
  let left = todo.length
  let failed = false
  await Promise.all(Array.from({ length: Number(process.env.SKY_JOBS ?? 3) }, async () => {
    for (let job; !failed && performance.now() - t0 < seconds * 1000 && (job = todo.shift()); ) {
      try {
        const { stdout } = await promisify(execFile)(process.execPath, ['--experimental-strip-types', import.meta.filename, file, String(step), job.z.id, STORE + job.key], { env: { ...process.env, SKY_SLICE: String(seconds) }, maxBuffer: 1e8 })
        if (stdout.startsWith('Saved cells ')) { console.log(stdout.trim()); continue }
        if (!complete(job)) throw Error('incomplete grid')
        console.log(stdout.trim())
        left--
      } catch (e) {
        failed = true
        console.error('FAIL light worker',job.z.id,e.signal ?? e.code ?? '',e.stderr || e.message)
      }
    }
  }))
  if (failed) process.exit(1)
  console.log(`Light: ${((performance.now() - t0) / 1000).toFixed(1)} s in all.`)
  if (left) { console.log(left + ' zones still to compute. Run this again.'); process.exit(75) }
  for (const { z, key } of jobs) {
    const probe = JSON.parse(readFileSync(STORE + key + '.json', 'utf8'))
    probe.file = z.full.replace(/(-full)?\.glb$/, '') + '-light.bin'
    copyFileSync(STORE + key + '.bin', 'public/' + probe.file)
    for (const end of ['.json', '.bin']) utimesSync(STORE + key + end, new Date(), new Date())
    z.probe = probe
  }
  writeFileSync(file, JSON.stringify(data, null, 1))
  // Results nobody has used for a day are thrown away.
  for (const f of readdirSync(STORE)) if (Date.now() - statSync(STORE + f).mtimeMs > 864e5) rmSync(STORE + f)
  process.exit()
}
const zones = [], NEAR = 15
const lamps = (data.lights ?? []).map((l) => ({ p: ship(l), cd: l[3] ?? LUX.lamp }))
const own = boxOf(data.zones.find((z) => z.id === only))
// Everything that blocks light goes into one search tree. Triangles from first[i] on belong to zone owner[i].
const blocks = [], shapes = [], panes = [], first = [], owner = [], corner = new V()
/** Adds an object's triangles in world position, nine numbers each. */
function add(list, o) {
  const at = o.geometry.attributes.position, ix = o.geometry.index
  for (let i = 0; i < (ix ?? at).count; i++) {
    corner.fromBufferAttribute(at, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld)
    list.push(corner.x, corner.y, corner.z)
  }
}
for (const z of data.zones) {
  const box = boxOf(z), solid = await glb(z.collision), near = gap(own, box) <= NEAR, meshes = []
  const group=[]
  shapes.push(group)
  solid.updateMatrixWorld(true)
  first.push(blocks.length / 9); owner.push(z.id)
  solid.traverse((o) => {
    if (!(o instanceof Mesh)) return
    add(blocks, o)
    // Far zones shade with their collision shape alone. Their panes and carving do not matter here.
    if (!near) add(group, o)
  })
  if (near) {
    const full = await glb(z.full)
    full.updateMatrixWorld(true)
    full.traverse((o) => {
      if (!(o instanceof Mesh)) return
      for (let q = o; q; q = q.parent) if (q.userData.door || q.userData.lift) return
      if (z.id === only) meshes.push(o)
      add(group, o)
      if ((o.userData.glass ?? o.geometry.userData.glass) === 'glass') add(panes, o)
    })
  }
  zones.push({ z, box, meshes })
}
const blocker = cached(blocks), blockedBySun = sunSearch(shapes, sunDirection), glass = new Rays(panes)
blocks.length = shapes.length = panes.length = 0
/** The first thing in the way, or null. The object is used again by the next call. */
const found = { distance: 0, normal: new V(), point: new V(), zone: '' }
function hit(o, d, far) {
  if (!blocker.cast(o, d, far)) return null
  let lo = 0, hi = first.length - 1
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (first[mid] <= blocker.triangle) lo = mid; else hi = mid - 1 }
  found.zone = owner[lo]
  found.distance = blocker.distance
  found.normal.fromArray(blocker.normal)
  found.point.copy(d).multiplyScalar(found.distance).add(o)
  return found
}
const clear = (o, d, far) => !blocker.cast(o, d, far, true)
/** Daylight through a window: the first pane on the way, if there is open air behind it. */
const beyond = new V()
function daylit(o, d, h) {
  if (!glass.cast(o, d, h ? Math.min(h.distance + .350001,60) : 60)) return false
  const near = glass.distance
  // Walls behind a pane may be closed in the collision shape, so the pane counts up to 0.35 m behind the first hit.
  if (h && near > h.distance + 0.35) return false
  beyond.copy(o).addScaledVector(d, near + 0.6)
  return !plated(beyond, d) && clear(beyond, d, 200)
}
/** The parts the sun can reach. Nothing else can throw a shadow, so nothing else is drawn into the shadow map. */
function casters(meshes) {
  const t = new Triangle(), p = new V(), n = new V(), out = []
  const lit = (p) => !blockedBySun(p)
  for (const o of meshes) {
    const g = o.geometry, at = g.attributes.position, count = (g.index ?? at).count
    let found = false
    // Dense carving is sampled, everything else is searched triangle by triangle.
    const stride = 3 * Math.max(1, Math.floor(count / 3 / 1500))
    for (let i = 0; i < count && !found; i += stride) {
      const [a, b, c] = [0, 1, 2].map((k) => (g.index ? g.index.getX(i + k) : i + k))
      t.a.fromBufferAttribute(at, a).applyMatrix4(o.matrixWorld)
      t.b.fromBufferAttribute(at, b).applyMatrix4(o.matrixWorld)
      t.c.fromBufferAttribute(at, c).applyMatrix4(o.matrixWorld)
      if (t.getArea() < 1e-8) continue
      t.getNormal(n)
      const long = Math.max(t.a.distanceTo(t.b), t.b.distanceTo(t.c), t.c.distanceTo(t.a)), m = Math.min(24, Math.ceil(long / 0.5))
      for (let u = 0; u < m && !found; u++) for (let v = 0; v + u < m && !found; v++) {
        const x = (u + 1 / 3) / m, y = (v + 1 / 3) / m
        p.copy(t.a).multiplyScalar(1 - x - y).addScaledVector(t.b, x).addScaledVector(t.c, y)
        for (const s of [0.004, -0.004]) if (lit(q0.copy(p).addScaledVector(n, s))) found = true
      }
    }
    if (found) out.push(o.name)
  }
  return out
}
const q0 = new V()
const N = 128,
  dirs = Array.from({ length: N }, (_, i) => {
    const y = 1 - (2 * i + 1) / N,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996
    return new V(Math.cos(a) * r, y, Math.sin(a) * r)
  })
const skyOf = (d) => (d.y > 0 ? 1 : d.y > -0.35 ? 0.35 : 0.12)
const openSky = dirs.reduce((s, d) => s + skyOf(d), 0) / N
// Until the hull is modelled, a ray that leaves the ship's side below B deck meets plating, not sky.
// One that goes up beside the modelled rooms meets the deck above.
const plating = data.mock || data.hull ? undefined : data.deckLevels?.B
const plated = (p, d) => {
  if (plating === undefined) return false
  const far = Math.abs(d.z) < 1e-3 ? 200 : Math.min(200, (14.1 - Math.sign(d.z) * p.z) / Math.abs(d.z))
  if (p.y + d.y * far < plating) return true
  if (p.y >= plating || d.y <= 0) return false
  const up = p.clone().addScaledVector(d, (plating - p.y) / d.y)
  return !zones.some(({ box }) => box.distanceToPoint(up) < 0.01)
}
for (const { z, box } of zones) {
  if (z.id !== only) continue
  const t0 = performance.now()
  // A large zone gets a coarser grid, so that no zone needs more than 60,000 cells.
  const size = box.getSize(new V())
  const s = Math.max(z.probeStep ?? step, Math.cbrt((size.x * size.y * size.z) / 60000))
  // A zone with an outside, such as the hull, needs cells in the open air round it: pad gives how many.
  const pad = z.pad ?? 0
  const min = box.min.clone().subScalar(s * (0.5 + pad))
  const dims = size.toArray().map((v) => Math.ceil(v / s) + 1 + 2 * pad)
  const [nx, ny, nz] = dims,
    n = nx * ny * nz
  // Which zones can be seen from each block of 8 cells, as an index into a list of zone lists.
  // About 4 m to a block.
  const B = Math.max(2, Math.round(4 / s)), [bx, by, bz] = dims.map((v) => Math.ceil(v / B)), sight = Array.from({ length: bx * by * bz }, () => new Set([z.id]))
  const near = lamps.filter((l) => box.distanceToPoint(l.p) < LAMPS)
  for (const l of near) l.blocker = -1
  const lampV = new Float32Array(n * 3), lampA = new Float32Array(n), sky = new Float32Array(n), valid = new Uint8Array(n)
  const hits = new Int32Array(n * N).fill(-1)
  const p = new V(), to = new V(), q = new V(), inside = new Float32Array(n), strict = new Uint8Array(n * 8).fill(255)
  // Distance to the first wall along each axis, as a share of one step. 255 means nothing within a step.
  const walls = new Uint8Array(n * 8).fill(255)
  const axes = [new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1)]
  const cell = (v) => {
    const i = Math.min(nx - 1, Math.max(0, Math.floor((v.x - min.x) / s))),
      j = Math.min(ny - 1, Math.max(0, Math.floor((v.y - min.y) / s))),
      k = Math.min(nz - 1, Math.max(0, Math.floor((v.z - min.z) / s)))
    return i + nx * (j + ny * k)
  }
  // Large volumes can outlast one slot. Only the cell loop is independent.
  // Leave the two bounces and smoothing until every cell has its direct light.
  const part = process.argv[5] + '.partial'
  const state = { lampV, lampA, sky, valid, hits, inside, strict, walls }
  let start = 0
  if (existsSync(part)) {
    const saved = deserialize(readFileSync(part))
    for (const [k,v] of Object.entries(state)) v.set(saved.state[k])
    sight.splice(0,sight.length,...saved.sight)
    start = saved.next
  }
  for (let c = start; c < n; c++) {
    if (c > start && !(c % 256) && performance.now() - t0 >= Number(process.env.SKY_SLICE) * 1000) {
      const tmp = part + '.' + process.pid
      writeFileSync(tmp, serialize({ state, sight, next:c }))
      renameSync(tmp,part)
      console.log('Saved cells ' + z.id + ' ' + c + '/' + n)
      process.exit(0)
    }
    p.set((c % nx) + 0.5, (Math.floor(c / nx) % ny) + 0.5, Math.floor(c / nx / ny) + 0.5).multiplyScalar(s).add(min)
    axes.forEach((d, a) => {
      for (const side of [0, 1]) {
        // Five rays across the cell. In rooms one step or rail in the middle must not pass for a wall,
        // but next to the open air every wall counts, or daylight would shine through the corners of rooms.
        const far = [[0, 0], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]].map(([e, f]) => {
          to.copy(p).addScaledVector(axes[(a + 1) % 3], e * s).addScaledVector(axes[(a + 2) % 3], f * s)
          return hit(to, q.copy(d).multiplyScalar(side ? -1 : 1), s)?.distance ?? Infinity
        })
        const share = (v) => (v < s ? Math.min(254, Math.floor((v / s) * 255)) : 255)
        strict[(side * n + c) * 4 + a] = share(far[0])
        walls[(side * n + c) * 4 + a] = share(far.sort((x, y) => x - y)[3])
      }
    })
    let back = 0, seen = 0
    const views = []
    dirs.forEach((d, i) => {
      const h = hit(p, d, 200)
      if (h) views.push(h.zone)
      if (daylit(p, d, h)) { seen += 0.8 * skyOf(d); return }
      if (!h) { if (!plated(p, d)) seen += skyOf(d); return }
      if (h.normal.dot(d) > 0) { back++; return }
      q.copy(h.point).addScaledVector(d, -Math.min(0.05, h.distance / 2))
      if (box.distanceToPoint(q) < s * (1 + pad)) hits[c * N + i] = cell(q.addScaledVector(d, -s * 0.4))
      // Sunlit surfaces light the room.
      const cos = h.normal.dot(sunDirection)
      if (cos > 0 && !plated(h.point, sunDirection) && clear(q.copy(h.point).addScaledVector(h.normal, 0.03), sunDirection, 200))
        seen += (0.4 * cos * LUX.sun) / LUX.sky
    })
    // Walls are often single sheets, so half the view may be back faces in open air. Only a closed solid shows nothing else.
    valid[c] = back < N * 0.85 ? 1 : 0
    inside[c] = back / N
    sky[c] = seen / N / openSky
    let sum = 0
    let wall = -1
    for (const l of near) {
      to.copy(l.p).sub(p)
      const dist = to.length()
      to.divideScalar(dist)
      const far = Math.max(0, dist - .25)
      if (blocker.blockedBy(wall,p,to,far)) { l.blocker = wall; continue }
      if (blocker.blockedBy(l.blocker,p,to,far)) { wall = l.blocker; continue }
      if (!clear(p,to,far)) { wall = l.blocker = blocker.lastIndex; continue }
      const e = l.cd / Math.max(dist * dist, 1.2)
      sum += e
      lampV[c * 3] += to.x * e
      lampV[c * 3 + 1] += to.y * e
      lampV[c * 3 + 2] += to.z * e
    }
    // A void inside the construction, such as the space under a stair, is no place to take light from.
    if (back > N * 0.4 && !sum && !seen) valid[c] = 0
    const block = Math.floor((c % nx) / B) + bx * (Math.floor((Math.floor(c / nx) % ny) / B) + by * Math.floor(Math.floor(c / nx / ny) / B))
    if (valid[c]) for (const id of views) sight[block].add(id)
    lampA[c] = Math.max(0, sum - Math.hypot(...lampV.subarray(c * 3, c * 3 + 3))) * 0.3
  }
  const t1 = performance.now(), casts = casters(zones.find((o) => o.z === z).meshes)
  const casterMs = performance.now() - t1
  const open = Uint8Array.from(sky, (v) => (v > 0.4 ? 1 : 0)), jump = [1, nx, nx * ny]
  for (let c = 0; c < n; c++) for (let a = 0; a < 3; a++) for (const side of [0, 1])
    if (open[c] || open[c + (side ? -jump[a] : jump[a])]) walls[(side * n + c) * 4 + a] = strict[(side * n + c) * 4 + a]
  const total = (c) => lampA[c] + 0.45 * Math.hypot(...lampV.subarray(c * 3, c * 3 + 3))
  let lastL = Float32Array.from({ length: n }, (_, c) => total(c)), lastS = sky.slice()
  for (let pass = 0; pass < 2; pass++) {
    const l2 = new Float32Array(n), s2 = new Float32Array(n)
    for (let c = 0; c < n; c++) {
      for (let i = 0; i < N; i++) {
        const h = hits[c * N + i]
        if (h >= 0) { l2[c] += lastL[h]; s2[c] += lastS[h] }
      }
      l2[c] *= 0.5 / N
      s2[c] *= 0.5 / N
      lampA[c] += l2[c]
      sky[c] += s2[c]
    }
    lastL = l2; lastS = s2
  }
  // Closed spaces such as the underside of a stair are dark, and treads that share their cell would turn black.
  const light = (c) => lampA[c] + 0.45 * Math.hypot(...lampV.subarray(c * 3, c * 3 + 3)) + sky[c] * LUX.sky
  const level = Float32Array.from({ length: n }, (_, c) => light(c))
  const round = (c, use) => {
    const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / nx / ny)
    for (let w = Math.max(0, k - 1); w <= Math.min(nz - 1, k + 1); w++)
      for (let y = Math.max(0, j - 1); y <= Math.min(ny - 1, j + 1); y++)
        for (let x = Math.max(0, i - 1); x <= Math.min(nx - 1, i + 1); x++) use(x + nx * (y + ny * w))
  }
  for (let c = 0; c < n; c++) {
    if (!valid[c] || inside[c] < 0.15) continue
    let best = 0
    round(c, (o) => { if (valid[o] && inside[o] < 0.15) best = Math.max(best, level[o]) })
    if (level[c] < best * 0.25) valid[c] = 0
  }
  // Even out the noise of the rays between cells with nothing in between.
  for (let pass = 0; pass < 2; pass++) {
    const V0 = lampV.slice(), A0 = lampA.slice(), S0 = sky.slice()
    for (let c = 0; c < n; c++) {
      if (!valid[c]) continue
      let m = 2; const acc = [V0[c * 3] * 2, V0[c * 3 + 1] * 2, V0[c * 3 + 2] * 2, A0[c] * 2, S0[c] * 2]
      const at = [c % nx, Math.floor(c / nx) % ny, Math.floor(c / nx / ny)], size = [nx, ny, nz]
      for (let a = 0; a < 3; a++) for (const side of [0, 1]) {
        const to = at[a] + (side ? -1 : 1), o = c + (side ? -jump[a] : jump[a])
        if (to < 0 || to >= size[a] || !valid[o] || walls[(side * n + c) * 4 + a] !== 255) continue
        m++
        for (let t = 0; t < 3; t++) acc[t] += V0[o * 3 + t]
        acc[3] += A0[o]; acc[4] += S0[o]
      }
      for (let t = 0; t < 3; t++) lampV[c * 3 + t] = acc[t] / m
      lampA[c] = acc[3] / m; sky[c] = acc[4] / m
    }
  }
  // A plain room lies wholly inside the hull. Its grid reaches through the plating, and no wall may take light from out there.
  const inner = z.detail === 'plain'
  if (inner) for (let c = 0; c < n; c++) if (open[c]) { valid[c] = 0; lampA[c] = sky[c] = 0; lampV.fill(0, c * 3, c * 3 + 3) }
  // Cells inside walls and decks take the light of their free neighbours, so surfaces do not pick up black.
  for (let pass = 0; pass < (inner ? 4 : 3); pass++) {
    const was = valid.slice()
    for (let c = 0; c < n; c++) {
      if (was[c]) continue
      const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / nx / ny)
      let m = 0; const acc = [0, 0, 0, 0, 0]
      const free = (a, b, d) => walls[((a + b + d < 0 ? n : 0) + c) * 4 + (a ? 0 : b ? 1 : 2)] === 255
      for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const x = i + a, y = j + b, w = k + d
        if (x < 0 || y < 0 || w < 0 || x >= nx || y >= ny || w >= nz) continue
        const o = x + nx * (y + ny * w)
        // Through a wall only from another room, never from the open air: the space behind the plating used to shine white.
        if (!was[o] || (!free(a, b, d) && (pass < 2 || open[o]))) continue
        m++
        for (let t = 0; t < 3; t++) acc[t] += lampV[o * 3 + t]
        acc[3] += lampA[o]; acc[4] += sky[o]
      }
      if (!m) continue
      for (let t = 0; t < 3; t++) lampV[c * 3 + t] = acc[t] / m
      lampA[c] = acc[3] / m; sky[c] = acc[4] / m; valid[c] = 1
    }
  }
  const out = new Uint16Array(n * 5), half = (v) => DataUtils.toHalfFloat(Math.min(v, 60000))
  for (let c = 0; c < n; c++) {
    for (let t = 0; t < 3; t++) out[c * 4 + t] = half(lampV[c * 3 + t])
    out[c * 4 + 3] = half(lampA[c]); out[n * 4 + c] = half(sky[c])
  }
  const lists = sight.map((v) => [...v].sort().join('|')), views = [...new Set(lists)], sees = lists.map((v) => views.indexOf(v))
  // The .json comes last: a result counts once it is there.
  writeFileSync(process.argv[5] + '.bin', Buffer.concat([Buffer.from(out.buffer), Buffer.from(walls.buffer)]))
  writeFileSync(process.argv[5] + '.json', JSON.stringify({ min: min.toArray(), dims, step: s, block: B, sees, views: views.map((v) => v.split('|')), casts }))
  rmSync(part,{force:true})
  console.log(z.id, dims.join('x'), 'lamps', near.length, Math.round(performance.now() - t0) + ' ms, casters', Math.round(casterMs))
}
