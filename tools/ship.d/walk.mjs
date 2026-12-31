// SPDX-License-Identifier: GPL-3.0-or-later
// Walk routes through exported files with the viewer's own physics, there and back.
// tools/bk --light tools/ship walk ROUTES.json PATH... [--only regex]
//   ROUTES.json: [{"name":"forward well","points":[["C",133,17],["C",151,17,0.5]],"oneway":true}, ...]
//     A point is [deck, X, Y] or [deck, X, Y, feet over the deck], or [X, Y, Z] for the feet. Ship feet. Decks: boat A B C D E F G.
//     Shared lists are in tools/ship.d/routes. Add a route there when you fix a blocked way, so nobody blocks it again.
//   PATH is a folder of -collision.glb files or a joined ship. If a file name comes twice, the later path counts:
//     tools/ship walk routes.json JOINED/public parts/mine/export      tests your new files inside the last joined ship
//   Door leaves are not in the collision files. They come from the -full.glb beside each one and stand open, as after a visitor has opened them:
//   an open leaf is solid in the viewer too. Without a -full.glb there, no leaf is tested. Fails on: stuck, too little headroom,
//   a step of more than 0.229 m, no floor, the same limits as viewer/route.ts,
//   or an end more than 0.1 m off the height in the list. viewer/route.ts allows 0.06 m there, lists for several releases need a little more. At a stop it names the zones and meshes that touch the body. Exit code 1 if a route fails.
import { existsSync, readFileSync } from 'node:fs'
import { basename, relative } from 'node:path'
import { args, FT, glbs, ROOT, stop } from './lib.mjs'
import { parse, survey } from '../../viewer/glb.mjs'
import { Z } from '../../src/hull/kit.mjs'
const { plain: [list, ...paths], opt } = args([], ['only']); if (!paths.length) stop('needs a folder with -collision.glb files')
const routes = JSON.parse(readFileSync(list, 'utf8')).filter((r) => !opt.only || new RegExp(opt.only).test(r.name)); if (!routes.length) stop('no route to walk')
const at = (p) => { const q = typeof p[0] === 'string' ? [p[1], p[2], Z(p[0], p[1], p[2]) + (p[3] ?? 0)] : p; if (q.length !== 3 || !q.every(Number.isFinite)) stop('odd point ' + JSON.stringify(p)); return q.map((v) => v * FT) }
for (const r of routes) r.at = r.points.map(at)
const near = ([lo, hi]) => routes.some((r) => r.at.some((p, i) => { const o = r.at[Math.max(0, i - 1)]; return [0, 1, 2].every((k) => Math.min(p[k], o[k]) - 3 < hi[k] && Math.max(p[k], o[k]) + 3 > lo[k]) }))
const files = [...glbs(paths, 'collision').values()].filter((f) => near(survey(parse(f)).bounds))
process.chdir(ROOT + 'viewer')
const { load } = await import('../../viewer/world.ts'), { World, collider, ship, coords, FOOT, height, radius, STEP, doorPose } = await import('../../viewer/physics.ts')
const { Line3, Vector3, Box3 } = await import('../../viewer/node_modules/three/build/three.module.js')
const w = new World(), named = []; let fail = 0, leaves = 0
for (const f of files) { const s = await load(relative(ROOT + 'viewer/public', f)); w.solids.add(collider(s)); s.traverse((n) => { if (n.geometry) named.push([n, basename(f, '-collision.glb')]) }) }
for (const f of files) {
  const full = f.replace(/-collision\.glb$/, '-full.glb'); if (!existsSync(full) || !parse(full).json.nodes.some((n) => n.extras?.door)) continue
  const s = await load(relative(ROOT + 'viewer/public', full)), doors = []; s.updateWorldMatrix(true, true); s.traverse((n) => { if (n.userData.door) doors.push(n) })
  for (const d of doors) { doorPose(d, 1); const b = new Box3().setFromObject(d); if (!near([[b.min.x, -b.max.z, b.min.y], [b.max.x, -b.min.z, b.max.y]])) continue
    w.solids.add(collider(d)); leaves++; d.traverse((n) => { if (n.geometry) named.push([n, basename(full, '-full.glb') + ' open door']) }) }
}
console.log(files.length, 'collision files and', leaves, 'open door leaves near the routes')
/** The meshes within 5 cm of the body, nearest first. */
function touching(p) {
  const a = new Vector3(), b = new Vector3(), line = new Line3(p.clone().setY(p.y + STEP + radius), p.clone().setY(p.y + height - radius)), found = new Map()
  const reach = new Box3().setFromPoints([line.start, line.end]).expandByScalar(radius + 0.06)
  for (const [n, zone] of named) { n.box ??= new Box3().setFromObject(n); if (!n.box.intersectsBox(reach)) continue
    collider(n).shapecast({ intersectsBounds: (o) => reach.intersectsBox(o), intersectsTriangle: (t) => { const d = t.closestPointToSegment(line, a, b), k = `${zone} ${n.name || n.parent?.name}`; if (d < radius + 0.05 && d < (found.get(k)?.[0] ?? 9)) found.set(k, [d, coords(a).map((v) => (v / FT).toFixed(2)).join(' ')]); return false } }) }
  return [...found].sort((x, y) => x[1][0] - y[1][0]).slice(0, 3).map(([k, [, at]]) => `${k} at ${at}`).join('; ')
}
function go(name, points) {
  w.teleport(ship(points[0])); let issue = ''
  const start = w.floor(ship(points[0]), 0.3, 0.5); if (Number.isFinite(start)) w.feet.y = start; else issue = 'no floor at the start'
  for (const point of issue ? [] : points.slice(1)) {
    const end = ship(point), p = w.feet; let limit = Math.ceil(p.distanceTo(end) * 120) + 200, there = false
    while (limit-- > 0) {
      const d = end.clone().sub(p).setY(0); if (d.length() < 0.025 && Math.abs(p.y - end.y) < 0.1) { there = true; break }
      const probe = p.clone().add(d.clone().normalize().multiplyScalar(FOOT)), y = w.floor(probe, 0.24, 0.25)
      if (Number.isFinite(y) && w.clearance(probe.setY(y)) < height) { issue = 'too little headroom'; break }
      const before = p.y; w.step(d.clampLength(0, 1.5 / 90), 1 / 90)
      if (!w.grounded) { issue = 'lost the floor'; break }
      if (Math.abs(p.y - before) > 0.229001) { issue = `step of ${Math.abs(p.y - before).toFixed(3)} m`; break }
    }
    if (!there && !issue) issue = 'stuck'
    if (issue) { issue += ` at ${coords(p).map((v) => (v / FT).toFixed(2)).join(' ')}, on the way to ${point.map((v) => (v / FT).toFixed(2)).join(' ')}`; const by = touching(p); if (by) issue += '\n     touching ' + by; break }
  }
  if (issue) fail++; console.log(issue ? 'FAIL' : 'pass', name, issue)
}
let n = 0; for (const r of routes) { go(r.name, r.at); n++; if (!r.oneway) { go(r.name + ', back', r.at.slice().reverse()); n++ } }
console.log(`${n - fail} of ${n} walks pass`); process.exitCode = fail ? 1 : 0
