// SPDX-License-Identifier: GPL-3.0-or-later
// Walks every stair and climbs every ladder of the joined ship, up and down, with the viewer's own walker (physics.ts, ride.ts).
// The list comes from the collision meshes (chains of treads), the ladder links and the room records, never from a route file.
// Usage: tools/bk --light node --experimental-strip-types stairs.mjs <folder with ship-manifest.json> <out.json> [seconds per part]
// Exit 0: every flight passes. 1: some stop. 75: time is up for this part, run the same command again.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { Line3, BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Object3D, Quaternion, Ray, Vector3 as V, Box3, DoubleSide } from 'three'
import { World, collider, doorPose, ship, coords, STEP, height, radius } from './physics.ts'
import { Rides } from './ride.ts'
import { parse, walk } from './glb.mjs'
const [root = 'public', out = 'stairs.json', seconds = '50'] = process.argv.slice(2), T0 = performance.now()
const file = root + '/ship-manifest.json', data = JSON.parse(readFileSync(file)), stamp = statSync(file).mtimeMs + ':' + statSync(file).size + ':' + readFileSync('physics.ts').length
const r2 = (n) => +n.toFixed(2), at = (v) => coords(v).map(r2), feet = (m) => +(m / 0.3048).toFixed(1)

// ---------- Geometry
const SIZE = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
function read({ json, bin }, index) {
  const a = json.accessors[index], v = json.bufferViews[a.bufferView], A = SIZE[a.componentType], k = a.type === 'VEC3' ? 3 : 1
  const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), step = v.byteStride ?? k * A.BYTES_PER_ELEMENT, o = new A(a.count * k)
  if (a.sparse || !A) throw Error('unknown accessor form')
  const copy = new Uint8Array(bin.subarray(start, start + step * (a.count - 1) + k * A.BYTES_PER_ELEMENT)), w = step / A.BYTES_PER_ELEMENT, src = new A(copy.buffer, 0, Math.floor(copy.length / A.BYTES_PER_ELEMENT))
  for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) o[i * k + j] = src[i * w + j]
  return o
}
const cache = new Map()
function shape(glb, mesh) {
  const parts = glb.json.meshes[mesh].primitives.map((p) => {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(read(glb, p.attributes.POSITION), 3))
    const n = g.attributes.position.count
    g.setIndex(new BufferAttribute(p.indices === undefined ? Uint32Array.from({ length: n }, (_, i) => i) : Uint32Array.from(read(glb, p.indices)), 1)); return g
  })
  return parts
}
/** Meshes of a GLB in world space; keep(node, extras) chooses. */
function meshes(glb, keep) {
  const g = new Group()
  walk(glb.json, (n, m, extras) => { if (n.mesh !== undefined && keep(n, extras)) for (const p of shape(glb, n.mesh)) { const o = new Mesh(p); o.applyMatrix4(new Matrix4().fromArray(m)); g.add(o) } })
  return g
}
/** Level patches of up-facing triangles that share corners: treads, landings and floors. */
function patches(group, zone) {
  const list = [], a = new V(), b = new V(), c = new V(), n = new V()
  group.updateWorldMatrix(true, true)
  group.traverse((o) => {
    if (!o.isMesh) return
    const P = o.geometry.attributes.position, I = o.geometry.index.array, up = new Map(), tri = []
    const find = (x) => { while (up.get(x) !== x) { up.set(x, up.get(up.get(x))); x = up.get(x) } return x }
    for (let i = 0; i < I.length; i += 3) {
      a.fromBufferAttribute(P, I[i]).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, I[i + 1]).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, I[i + 2]).applyMatrix4(o.matrixWorld)
      n.copy(b).sub(a).cross(c.clone().sub(a)); const L = n.length(); if (L < 1e-7 || n.y / L < 0.97) continue
      const k = [a, b, c].map((v) => [v.x, v.y, v.z].map((q) => Math.round(q * 500)).join())
      for (const q of k) if (!up.has(q)) up.set(q, q)
      up.set(find(k[0]), find(k[1])); up.set(find(k[1]), find(k[2])); tri.push([k[0], L / 2, a.clone(), b.clone(), c.clone()])
    }
    const by = new Map(); for (const t of tri) { const k = find(t[0]); by.has(k) ? by.get(k).push(t) : by.set(k, [t]) }
    for (const ts of by.values()) {
      const p = { zone, area: 0, mid: new V(), pts: [] }
      for (const [, s, ...v] of ts) { p.area += s; for (const q of v) { p.mid.addScaledVector(q, s / 3); p.pts.push(q) } }
      if (p.area < 0.015 || p.area > 9) continue
      p.mid.divideScalar(p.area); p.y = p.mid.y; p.hull = hull(p.pts); delete p.pts; p.width = narrow(p.hull); if (p.width > 0.05 && p.width < 1.3) list.push(p)
    }
  })
  return list
}
function hull(pts) {
  const s = [...new Map(pts.map((p) => [Math.round(p.x * 1e3) + ',' + Math.round(p.z * 1e3), [p.x, p.z]])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (q) => { const h = []; for (const p of q) { while (h.length > 1 && cross(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p) } h.pop(); return h }
  return s.length < 3 ? s : [...half(s), ...half(s.reverse())]
}
function narrow(h) { // least width of the hull
  let best = Infinity
  for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-4) continue; best = Math.min(best, Math.max(...h.map((p) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L))) }
  return best
}
function apart(A, B) { // distance between two convex outlines seen from above
  const side = (h, p) => { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < 0) s++ } return s === 0 }
  if (A.some((p) => side(B, p)) || B.some((p) => side(A, p))) return 0
  const d = (h, k) => { let m = Infinity; for (const p of h) for (let i = 0; i < k.length; i++) { const a = k[i], b = k[(i + 1) % k.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * ux, p[1] - a[1] - t * uz)) } return m }
  return Math.min(d(A, B), d(B, A))
}
/** Chains of treads: each a little higher than the last and next to it. */
function flights(list) {
  const grid = new Map(), key = (x, z) => Math.floor(x) + ',' + Math.floor(z)
  for (const p of list) { const k = key(p.mid.x, p.mid.z); grid.has(k) ? grid.get(k).push(p) : grid.set(k, [p]) }
  for (const p of list) {
    let best = Infinity
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of grid.get(key(p.mid.x + i, p.mid.z + j)) ?? []) {
      const rise = q.y - p.y, off = Math.hypot(q.mid.x - p.mid.x, q.mid.z - p.mid.z)
      if (rise < 0.08 || rise > 0.42 || off < 0.06 || off > 0.95) continue
      if (q.area > p.area * 5 || p.area > q.area * 5) continue
      const score = off + rise + (q.zone === p.zone ? 0 : 5); if (score < best && apart(p.hull, q.hull) < 0.06) { best = score; p.next = q }
    }
  }
  for (const p of list) if (p.next && (!p.next.prev || p.next.prev.mid.distanceTo(p.next.mid) > p.mid.distanceTo(p.next.mid))) p.next.prev = p
  const chains = []
  for (const p of list) { if (p.prev) continue; const c = [p]; let q = p; while (q.next && q.next.prev === q) c.push((q = q.next)); if (c.length > 2 || (c.length === 2 && c.every((t) => t.width < 0.6 && t.area > 0.12))) chains.push(c) }
  return chains
}

// ---------- The ship
const world = new World(), owner = new Map(), all = [], drawn = [], rungs = [], doorNodes = []
for (const z of data.zones) {
  const g = meshes(parse(root + '/' + z.collision), () => true); let any = false; g.traverse((o) => { any ||= o.isMesh }); if (!any) continue
  const tree = collider(g); world.solids.add(tree); owner.set(tree, z.id); all.push(...patches(g, z.id))
}
const found = flights(all)
function doorsNear(points) { // open leaves and shut doors near the path, as the visitor would find them
  const near = []
  for (const d of doorNodes) if (points.some((p) => d.centre.distanceTo(p) < 2.4)) near.push(d)
  return near
}
for (const z of data.zones) {
  const glb = parse(root + '/' + z.full), leaves = new Map()
  if (/^(plain|hull|poop)-/.test(z.id)) drawn.push(...patches(meshes(glb, (n, e) => /-stair$|end-steps|steps to|tread|companion/i.test((n.name ?? '') + ' ' + (e.label ?? ''))), z.id))
  walk(glb.json, (n, m, e) => {
    if (n.mesh !== undefined && /ladder/i.test((n.name ?? '') + ' ' + (e.label ?? '') + ' ' + (e.name ?? ''))) { const b = new Box3(); for (const p of shape(glb, n.mesh)) b.union(new Box3().setFromBufferAttribute(p.attributes.position)); b.applyMatrix4(new Matrix4().fromArray(m)); if (b.max.y - b.min.y > 1) rungs.push({ zone: z.id, name: n.name ?? e.label, low: at(b.min), high: at(b.max) }) }
    if (n.mesh === undefined || !n.extras?.door) return
    const pos = new V(), q = new Quaternion(), s = new V(); new Matrix4().fromArray(m).decompose(pos, q, s)
    const k = [...pos.toArray().map((v) => v.toFixed(4)), e.swing, e.gate, e.stop].join('/')
    let o = leaves.get(k); if (!o || e.door !== 'hinge') { o = new Group(); o.position.copy(pos); o.quaternion.copy(q); o.scale.copy(s); o.userData = { ...e }; o.name = n.name; leaves.set(k + (e.door !== 'hinge' ? n.name : ''), o) }
    for (const p of shape(glb, n.mesh)) o.add(new Mesh(p))
  })
  for (const o of leaves.values()) { o.updateWorldMatrix(true, true); const b = new Box3().setFromObject(o), size = b.getSize(new V()); doorNodes.push({ o, zone: z.id, centre: b.getCenter(new V()), low: b.min.y, through: size.x < size.z ? new V(1, 0, 0) : new V(0, 0, 1), gate: o.userData.gate }) }
}
/** Puts the doors by a path in place: open where a visitor can open them, shut otherwise. Returns the way back. */
function setDoors(points) {
  const put = []
  for (const d of doorsNear(points)) {
    const sill = d.centre.clone().setY(d.low), leads = !d.gate && [-0.6, 0.6].every((s) => isFinite(world.floor(sill.clone().addScaledVector(d.through, s), 0.3, 0.45)))
    const slot = leads ? 'open' : 'shut'
    if (!d[slot]) { doorPose(d.o, leads ? 1 : 0); d[slot] = collider(d.o) }
    world.solids.add(d[slot]); owner.set(d[slot], `${d.zone} ${slot} door ${d.o.name}`); put.push(d[slot])
  }
  return () => put.forEach((t) => world.solids.delete(t))
}

// ---------- Walking
const DT = 1 / 30
const stand = (x, z, y, up, down) => { // a free standing place on the floor nearest to y
  const p = new V(x, y, z), f = world.floor(p, up, down); if (!isFinite(f)) return
  p.y = f; const q = world.resolve(p.clone(), STEP); return q.distanceTo(p) < 0.02 && isFinite(world.foot(p, new V(1, 0, 0))) ? p : undefined
}
/** As main.ts moves a visitor who walks towards a point: 1.4 m/s, eased in. */
function go(path) {
  const v = new V(), want = new V(); world.teleport(path[0].clone()); const track = [world.feet.clone()]
  for (let i = 1; i < path.length; i++) {
    const goal = path[i], from = world.feet.clone(), beyond = goal.clone().sub(from).setY(0); if (beyond.length() < 0.12) continue
    beyond.normalize(); let best = Infinity, still = 0
    for (;;) {
      const p = world.feet, left = Math.hypot(goal.x - p.x, goal.z - p.z); if (left < 0.12) break
      if (left < best - 0.004) { best = left; still = 0 } else if (++still > 45) return { stop: true, goal, i, track }
      want.copy(goal).add(goal.clone().sub(p).setY(0).normalize()).sub(p).setY(0).clampLength(0, 1).multiplyScalar(1.4)
      v.lerp(want, 1 - Math.exp(-DT * 11)); const y = p.y; world.step(v.clone().multiplyScalar(DT), DT)
      if (!world.grounded && world.feet.y < y - 0.02 && world.feet.y < Math.min(goal.y, from.y) - 0.5) return { stop: true, fell: true, goal, i, track }
      if (track.at(-1).distanceTo(world.feet) > 0.1) track.push(world.feet.clone())
    }
  }
  const end = path.at(-1); return Math.abs(world.feet.y - end.y) < 0.12 ? { stop: false, track } : { stop: true, goal: end, i: path.length - 1, track, level: world.feet.y - end.y }
}
function first(from, dir, far) { // nearest solid along a ray, with its owner
  let hit; for (const t of world.solids) { const h = t.raycastFirst(new Ray(from, dir), DoubleSide, 0, far); if (h && (!hit || h.distance < hit.distance)) hit = { distance: h.distance, y: h.point.y, tree: t } } return hit
}
/** Everything the body would cut into when it stands at p, deepest first, by zone and by kind of face. */
function hits(p) {
  const line = new Line3(new V(p.x, p.y + STEP + radius, p.z), new V(p.x, p.y + height - radius, p.z)), a = new V(), b = new V(), n = new V(), box = new Box3().setFromPoints([line.start, line.end]).expandByScalar(radius), list = new Map()
  for (const tree of world.solids) tree.shapecast({ intersectsBounds: (q) => box.intersectsBox(q), intersectsTriangle: (t) => {
    const d = t.closestPointToSegment(line, a, b); if (d > radius - 0.004) return false
    t.getNormal(n); const kind = Math.abs(n.y) > 0.7 ? 'level' : 'upright', k = owner.get(tree) + kind, q = { zone: owner.get(tree), kind, deep: r2(radius - d), over: r2(a.y - p.y), at: at(a) }
    const old = list.get(k); if (!old) list.set(k, { ...q, low: q.over, high: q.over }); else { const low = Math.min(old.low, q.over), high = Math.max(old.high, q.over); list.set(k, { ...(q.deep > old.deep ? q : old), low, high }) } return false } })
  return [...list.values()].sort((x, y) => y.deep - x.deep)
}
/** What stands in the way at a stop. Every figure is measured in the collision meshes. */
function cause(r) {
  const p = world.feet.clone(), d = r.goal.clone().sub(p).setY(0).normalize(), side = new V(-d.z, 0, d.x), here = world.floor(p, STEP, 0.6), notes = []
  if (r.fell) return { cause: 'gap', text: 'fell' }
  if (r.level !== undefined) return { cause: 'level', text: `ended ${r2(r.level)} m off the expected floor` }
  let top = p.y, reach = 0, rise = 0, last = isFinite(here) ? here : p.y
  for (let k = 0.02; k <= 0.42; k += 0.02) { const f = world.floor(p.clone().addScaledVector(d, k), 0.75, 0.8); if (!isFinite(f)) { notes.push(k); continue } if (f - last > rise) { rise = f - last; reach = k; top = f } last = f }
  // Solids ahead, by height over the feet, over the width of the body.
  let wall; for (let h = STEP + 0.03; h < height - 0.02; h += 0.1) for (const s of [0, -0.12, 0.12, -0.23, 0.23]) { const hit = first(p.clone().addScaledVector(side, s).setY(p.y + h), d, 0.55); if (hit && (!wall || hit.distance < wall.distance - 0.01)) wall = { ...hit, h, s } }
  let head = Infinity, headAt; for (const k of [0, 0.1, 0.2, 0.3, 0.4]) for (const s of [0, -0.2, 0.2]) { const q = p.clone().addScaledVector(d, k).addScaledVector(side, s), f = world.floor(q, 0.75, 0.6); if (!isFinite(f)) continue; const c = world.clearance(q.setY(f)); if (c > 0.5 && c < head) { head = c; headAt = q } }
  // The same test as the walker's: the foot finds its floor a little ahead, then the body has to fit there. The next treads always touch the shins, so they count last.
  const tread = (h) => h.kind === 'level' && h.high < 0.6, places = [0.02, 0.05, 0.08, 0.12, 0.16].map((k) => { const q = p.clone().addScaledVector(d, k), f = world.foot(q, d); return isFinite(f) ? hits(q.setY(f)).filter((h) => !tread(h)) : [] })
  const ahead = places.filter((l) => l.length).sort((a, b) => b[0].deep - a[0].deep)[0] ?? []
  const width = [1, -1].map((s) => first(p.clone().setY(p.y + 0.9), side.clone().multiplyScalar(s), 2)?.distance ?? Infinity), room = width[0] + width[1]
  const facts = { rise: r2(rise), headroom: isFinite(head) ? r2(head) : null, width: isFinite(room) ? r2(room) : null, wall: wall ? { ahead: r2(wall.distance), height: r2(wall.h), owner: owner.get(wall.tree) } : null, ahead: ahead.slice(0, 4) }
  const under = (q) => { for (const t of world.solids) { const h = t.raycastFirst(new Ray(q.clone().setY(q.y + 0.8), new V(0, -1, 0)), DoubleSide, 0, 1.2); if (h && Math.abs(h.point.y - top) < 0.02) return owner.get(t) } }
  if (rise > STEP + 0.0005) return { cause: 'step', text: `step of ${r2(rise)} m, the walker climbs ${STEP} m`, owner: under(p.clone().addScaledVector(d, reach)), ...facts }
  if (ahead[0]) {
    const h = ahead[0]; if (h.low > 1.2) return { cause: 'headroom', text: `${h.low} m of headroom under an edge at ${h.at}, the body is ${height} m`, owner: h.zone, ...facts }
    return { cause: 'solid', text: `solid from ${h.low} to ${h.high} m over the tread at ${h.at}, ${h.deep} m into the body`, owner: h.zone, ...facts }
  }
  if (head < height) return { cause: 'headroom', text: `${r2(head)} m of headroom, the body is ${height} m`, owner: owner.get([...world.solids].find((t) => { const h = t.raycastFirst(new Ray(headAt.clone().setY(headAt.y + 0.3), new V(0, 1, 0)), DoubleSide); return h && Math.abs(h.distance + 0.3 - head) < 0.02 })), ...facts }
  if (room < radius * 2) return { cause: 'width', text: `${r2(room)} m wide, the body is ${radius * 2} m`, owner: wall && owner.get(wall.tree), ...facts }
  if (notes.length && notes[0] <= 0.3) return { cause: 'gap', text: `no floor from ${r2(notes[0])} m ahead`, ...facts }
  if (wall) return { cause: 'wall', text: `solid ${r2(wall.distance)} m ahead at ${r2(wall.h)} m over the feet`, owner: owner.get(wall.tree), ...facts }
  return { cause: 'unknown', text: 'not measured', ...facts }
}
/** Places to stand before the first and after the last tread, straight on first, then round to both sides. */
function landings(end, inner, below) {
  const out = end.mid.clone().sub(inner.mid).setY(0).normalize(), found = []
  for (const turn of [0, 30, -30, 60, -60, 90, -90]) for (const far of [0.75, 0.55, 1.0, 0.4]) {
    const a = (turn * Math.PI) / 180, d = new V(out.x * Math.cos(a) - out.z * Math.sin(a), 0, out.x * Math.sin(a) + out.z * Math.cos(a)), q = end.mid.clone().addScaledVector(d, far)
    const p = below ? stand(q.x, q.z, end.y, -0.04, 0.45) ?? (far > 0.5 ? stand(q.x, q.z, end.y, 0.04, 0.04) : undefined) : // level where the lowest patch is the deck itself
      stand(q.x, q.z, end.y, 0.42, 0.04)
    if (p) { found.push(p); break }
  }
  return found
}
function flight(chain) {
  const lo = chain[0], hi = chain.at(-1), path = chain.map((t) => t.mid.clone()), undo = setDoors(path)
  const width = r2(Math.max(...chain.map((t) => { const w = t.hull.length ? Math.max(...t.hull.flatMap((a) => t.hull.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))) : 0; return w }))), rises = chain.slice(1).map((t, i) => t.y - chain[i].y)
  const o = { zones: [...new Set(chain.map((t) => t.zone))], from: at(lo.mid), to: at(hi.mid), feet: feet(lo.mid.x), treads: chain.length, path: path.map(at), width, rise: [r2(Math.min(...rises)), r2(Math.max(...rises))], room: roomOf(lo.mid) ?? roomOf(hi.mid), up: null, down: null }
  const bottom = landings(lo, chain[1], true), top = landings(hi, chain.at(-2), false)
  const along = hi.mid.clone().sub(lo.mid).setY(0).normalize(), across = chain.map((t) => { const v = t.hull.map((q) => (q[0] - t.mid.x) * -along.z + (q[1] - t.mid.z) * along.x); return Math.max(...v) - Math.min(...v) }).sort((a, b) => a - b)[chain.length >> 1]
  const lanes = [0, 0.12, -0.12, 0.24, -0.24, ...(across > 1.4 ? [across / 4, -across / 4, across / 2.8, -across / 2.8] : [])]
  // Two or three patches with no floor to step on from and none to step off to are a pedestal or a moulding, not a stair.
  if (chain.length < 4 && hi.y - lo.y < 0.5 && (!bottom.length || !top.length)) { undo(); return { not: true, zones: o.zones, from: o.from, to: o.to, treads: chain.length } }
  const run = (starts, way, ends) => {
    // Stand on the end tread itself where nothing leads to it: the flight is still walked, and the missing floor is reported.
    const s = starts.length ? starts : [way[0].clone()], e = ends.length ? ends : [null]; let worst
    for (const lane of lanes) for (const a of s) for (const b of e) {
      const line = way.map((p, i) => { const q = way[Math.min(i + 1, way.length - 1)].clone().sub(way[Math.max(i - 1, 0)]).setY(0).normalize(); return p.clone().add(new V(-q.z, 0, q.x).multiplyScalar(lane)) })
      const r = go([a, ...line, ...(b ? [b] : [])]); if (!r.stop) { if (!starts.length || !ends.length) return { pass: false, cause: 'no floor', text: `flight walks, but no free floor at the ${(!starts.length) === (way[0].y < way.at(-1).y) ? 'foot' : 'head'}`, at: at((!starts.length ? way[0] : way.at(-1))) }; return { pass: true, lane } }
      const far = r.i * 100 + r.track.length / 100; if (!worst || far > worst.far) worst = { pass: false, far, at: at(world.feet), ...cause(r) }
      if (r.i < line.length) break // stopped on the stair itself, so where it would have gone afterwards changes nothing
    }
    delete worst.far; return worst
  }
  o.up = run(bottom, path, top); o.down = run(top, [...path].reverse(), bottom); undo(); return o
}
const rooms = data.zones.flatMap((z) => (z.spaces ?? []).map((s) => ({ ...s, zone: z.id })))
const inside = (s, p, m = 0) => p.every((v, k) => v >= s.box[0][k] - m && v <= s.box[1][k] + m)
const roomOf = (v) => { const p = coords(v); p[2] += 0.9; const l = rooms.filter((s) => inside(s, p) && s.box[1][1] - s.box[0][1] < 25).sort((a, b) => size(a) - size(b)); return l[0]?.name }
const size = (s) => (s.box[1][0] - s.box[0][0]) * (s.box[1][1] - s.box[0][1])
/** Ladders use the viewer's own ride, then the visitor must be able to stand and walk off. */
function ladder(link) {
  const zones = { active: new Map(), zones: [] }, rides = new Rides(world, zones), o = { ladder: link.id, from: link.bottom.map(r2), to: link.top.map(r2), feet: feet(link.bottom[0]) }
  for (const [name, down] of [['up', false], ['down', true]]) {
    const start = ship(down ? link.top : link.bottom), end = ship(down ? link.bottom : link.top), f = world.floor(start, 0.3, 0.3)
    if (!isFinite(f)) { o[name] = { pass: false, cause: 'no floor', text: 'nothing to stand on where the climb begins', at: at(start) }; continue }
    world.teleport(start.clone().setY(f)); rides.climb(link, down); let n = 0; while (rides.active && n++ < 9000) rides.step(DT)
    const p = world.feet.clone(), g = world.floor(p, 0.3, 0.45)
    if (rides.active) o[name] = { pass: false, cause: 'ride', text: 'the climb does not end', at: at(p) }
    else if (!isFinite(g)) o[name] = { pass: false, cause: 'no floor', text: 'nothing to stand on at the end of the climb', at: at(p) }
    else {
      p.y = g; let far = 0; for (let k = 0; k < 12; k++) { world.teleport(p.clone()); const d = new V(Math.cos(k * Math.PI / 6), 0, Math.sin(k * Math.PI / 6)).multiplyScalar(1.4 * DT); for (let i = 0; i < 20; i++) world.step(d, DT); far = Math.max(far, Math.hypot(world.feet.x - p.x, world.feet.z - p.z)) }
      o[name] = far > 0.4 ? { pass: true } : { pass: false, cause: 'wall', text: `can move only ${r2(far)} m from the end of the climb`, at: at(p) }
    }
  }
  return o
}

// ---------- Run, in parts
const saved = existsSync(out) ? JSON.parse(readFileSync(out)) : null, state = saved?.stamp === stamp && !saved.done ? saved : { stamp, root, next: 0, not: [], flights: [], ladders: [] }
const jobs = found.sort((a, b) => a[0].mid.x - b[0].mid.x || a[0].y - b[0].y || a[0].mid.z - b[0].mid.z)
const save = () => writeFileSync(out, JSON.stringify(state))
console.log(`${data.zones.length} zones, ${all.length} small level patches, ${jobs.length} flights, loaded in ${((performance.now() - T0) / 1000).toFixed(1)} s`)
while (state.next < jobs.length) { const f = flight(jobs[state.next++]); (f.not ? state.not : state.flights).push(f); if (performance.now() - T0 > seconds * 1000) { save(); console.log(`${state.next} of ${jobs.length} flights done. Run this again.`); process.exit(75) } }
state.ladders = (data.links ?? []).filter((l) => l.type !== 'lift').map(ladder)
// Records and drawn stairs that no flight serves.
const near = (p, m) => state.flights.some((f) => p[0] > Math.min(f.from[0], f.to[0]) - m && p[0] < Math.max(f.from[0], f.to[0]) + m && p[1] > Math.min(f.from[1], f.to[1]) - m - f.width / 2 && p[1] < Math.max(f.from[1], f.to[1]) + m + f.width / 2 && p[2] > f.from[2] - 0.6 && p[2] < f.to[2] + 0.6)
state.records = rooms.filter((s) => /stair|companion|ladder/i.test(s.name) && !/lobby|entrance/i.test(s.name)).filter((s) => !state.flights.some((f) => f.path.some((p) => inside(s, p, 0.4)))).map((s) => ({ zone: s.zone, id: s.id, name: s.name, box: s.box.map((b) => b.map(r2)) }))
state.drawn = flights(drawn).filter((c) => !near(at(c[Math.floor(c.length / 2)].mid), 0.5)).map((c) => ({ zone: c[0].zone, from: at(c[0].mid), to: at(c.at(-1).mid), treads: c.length }))
state.unlinked = rungs.filter((l) => { const inside2 = (p) => [0, 1].every((k) => p[k] > Math.min(l.low[k], l.high[k]) - 1.5 && p[k] < Math.max(l.low[k], l.high[k]) + 1.5); return !(data.links ?? []).some((q) => q.type !== 'lift' && inside2(q.bottom)) && !state.flights.some((f) => inside2(f.from) && inside2(f.to)) })
state.done = true; save()
for (const l of state.unlinked) console.log('NO WAY UP', l.zone, l.name, 'X', feet(l.low[0]), 'to', feet(l.high[0]), 'ft', JSON.stringify(l.low), JSON.stringify(l.high))
// Known and no stair: the newel and the curled rail end on each side at the foot of the D deck stair, 0.7 to 1.2 m above the floor. Three small patches that look like steps.
// Exact place only, and only while every real D flight passes both ways.
const KNOWN = [2.28, -2.28].map((y) => ({ zones: 'stair-D', from: [98.74, y, 17.67], to: [98.76, Math.sign(y) * 2.36, 18.19], why: 'newel and rail end, not a stair' }))
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.03)
const listed = (f) => f.treads === 3 && KNOWN.find((k) => f.zones.join('+') === k.zones && same(f.from, k.from) && same(f.to, k.to))
const steps = state.flights.filter((f) => f.zones.join('+') === 'stair-D' && !listed(f)), real = steps.some((f) => f.treads >= 7 && Math.abs(f.from[1]) < 0.1) && steps.every((f) => f.up.pass && f.down.pass)
const known = (f) => real && !f.ladder && listed(f)
const failing = [...state.flights, ...state.ladders].filter((f) => !f.up.pass || !f.down.pass), stops = failing.filter((f) => !known(f))
for (const f of failing) if (known(f)) console.log('KNOWN', f.zones.join('+'), 'X', f.feet, 'ft', JSON.stringify(f.from), known(f).why)
// Two stairs built in one place: a tread of one over or in a tread of the other.
state.doubles = state.flights.flatMap((f, i) => state.flights.slice(i + 1).filter((g) => f.path.filter((p) => g.path.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.2 && Math.abs(p[2] - q[2]) < 0.25)).length > 2).map((g) => [f, g].map((h) => ({ zones: h.zones, from: h.from, to: h.to })))); save()
console.log(`${drawn.length} drawn treads, ${flights(drawn).length} drawn stairs; ${state.not.length} pedestals left out; ${state.doubles.length} pairs of stairs in one place`)
for (const [f, g] of state.doubles) console.log('DOUBLE', f.zones.join('+'), JSON.stringify(f.from), JSON.stringify(f.to), 'and', g.zones.join('+'), JSON.stringify(g.from), JSON.stringify(g.to))
const off = state.flights.filter((f) => f.up.lane || f.down.lane)
console.log(`${off.length} flights pass only beside the centre line: ${off.map((f) => `${f.zones[0]} X ${f.feet} (${f.up.lane !== undefined ? r2(f.up.lane) : '-'}/${f.down.lane !== undefined ? r2(f.down.lane) : '-'} m)`).join(', ')}`)
console.log(`${state.flights.length} flights, ${state.ladders.length} ladders, ${stops.length} stop, ${state.records.length} stair records without a flight, ${state.drawn.length} drawn stairs without treads to walk on, ${((performance.now() - T0) / 1000).toFixed(1)} s`)
for (const f of stops) console.log('STOP', f.ladder ?? f.zones.join('+'), 'X', f.feet, 'ft', JSON.stringify(f.from), 'to', JSON.stringify(f.to), ['up', 'down'].map((w) => `${w}: ${f[w].pass ? 'pass' : `${f[w].cause}, ${f[w].text}${f[w].owner ? ' (' + f[w].owner + ')' : ''} at ${f[w].at}`}`).join(' | '))
process.exitCode = stops.length ? 1 : 0
