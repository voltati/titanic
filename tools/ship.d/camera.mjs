// SPDX-License-Identifier: GPL-3.0-or-later
// Solve the camera of a photograph from known ship points, and measure other points through it.
// tools/ship camera POINTS.json [--out cams.json] [--name NAME]
//   POINTS.json: {"image":"/abs/photo.jpg","start":{"pos_ft":[X,Y,Z],"target_ft":[X,Y,Z],"lens_mm":40},
//     "points":[{"name":"drum foot","ship":[X,Y,Z],"px":[u,v]},{"name":"port 12","ship":[...],"px":[u,v],"check":true}],
//     "horizon":[[u,v],...], "waterline":[[u,v],...], "water_ft":33.5, "shift":false}
//   Pixels of the photograph as it is, feet of the ship. px may hold null for a value that can't be read: [300,null].
//   "check":true: not used to solve, only measured. Put every point there whose place is in question, or the answer proves itself.
//   "horizon": points on the sea horizon, used to solve if "water_ft" is given. "shift":true also solves the picture centre, for cropped prints.
//   "waterline": points where the near side of the hull meets the water, used to solve if "water_ft" is given. The hull is src/lib/ship.js.
//   Prints the error of each point, photograph minus model, in px and in feet at that distance, and how far the camera moves when each point
//   is left out. A point with a large error among good ones is misread, misplaced or a real fault: look before you drop it.
//   --out adds the camera to a file for viewer/shot.mjs --cameras.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { args, ROOT, size, stop } from './lib.mjs'
import { makeShip } from '../../src/lib/ship.js'
const { plain: [file], opt } = args([], ['out', 'name']), J = JSON.parse(readFileSync(file, 'utf8')), [W, H] = size(J.image), L = Math.max(W, H)
const pts = J.points.filter((p) => !p.check), checks = J.points.filter((p) => p.check), sky = J.water_ft === undefined ? [] : J.horizon ?? [], wet = J.water_ft === undefined ? [] : J.waterline ?? []
const hull = wet.length && makeShip(...['datum', 'exterior-hull-offsets'].map((n) => JSON.parse(readFileSync(`${ROOT}records/${n}.json`, 'utf8'))))
if (!J.start?.pos_ft || !J.start?.target_ft || !J.start?.lens_mm) stop('start needs pos_ft, target_ft and lens_mm')
for (const p of J.points) if (p.ship?.length !== 3 || p.px?.length !== 2) stop('point without ship or px: ' + p.name)
const frame = ([a, b, g]) => { const [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)]; return [[cg * cb, sg * cb, -sb], [cg * sb * sa - sg * ca, sg * sb * sa + cg * ca, cb * sa], [cg * sb * ca + sg * sa, sg * sb * ca - cg * sa, cb * ca]] }
// q: place, angles, log of the lens over 36 mm, picture centre in picture widths. Depth is feet along the view.
const project = (q, P) => { const [r, u, b] = frame(q.slice(3, 6)), d = P.map((v, i) => v - q[i]), on = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], z = -on(b), f = Math.exp(q[6]) * L; return [W / 2 + (q[7] ?? 0) * W + (f * on(r)) / z, H / 2 + (q[8] ?? 0) * H - (f * on(u)) / z, z] }
// Height of the horizon line in column u: directions that dip under level by the curve of the sea.
function horizon(q, u) { const dip = Math.sqrt((2 * Math.max(1, q[2] - J.water_ft)) / 20.9e6), mid = q[5] + Math.PI / 2, at = (t) => project(q, [q[0] + 1e6 * Math.cos(t), q[1] + 1e6 * Math.sin(t), q[2] - 1e6 * dip]); let a = mid - 0.9, b = mid + 0.9; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (at(m)[0] > u) a = m; else b = m } return at(a)[1] }
// Height of the waterline in column u, on the side of the hull that faces the camera. 1e4 where that column holds no hull.
function waterline(q, u) { const at = (x) => project(q, [x, Math.sign(q[1]) * hull.hb(x, J.water_ft), J.water_ft]), over = (x) => at(x)[0] > u; let a = 5, b = 850; const left = over(a); if (left === over(b)) return 1e4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (over(m) === left) a = m; else b = m } return at(a)[1] }
const miss = (q, p) => { const [u, v, z] = project(q, p.ship); return z < 1 ? [1e4, 1e4, 1] : [p.px[0] === null ? null : p.px[0] - u, p.px[1] === null ? null : p.px[1] - v, z / (Math.exp(q[6]) * L)] }
const res = (q, set) => [...set.flatMap((p) => miss(q, p).slice(0, 2).filter((v) => v !== null)), ...sky.map(([u, v]) => v - horizon(q, u)), ...wet.map(([u, v]) => v - waterline(q, u))]
const linear = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-30) return; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j] } } return M.map((r, i) => r[n] / r[i]) }
function fit(q, set) { let r = res(q, set), c = r.reduce((s, v) => s + v * v, 0), l = 1e-2
  for (let it = 0; it < 300; it++) { const D = q.map((_, k) => { const e = k < 3 ? 1e-3 : 1e-6, t = q.slice(); t[k] += e; return res(t, set).map((v, i) => (v - r[i]) / e) }), A = D.map((a, i) => D.map((b, j) => a.reduce((s, v, k) => s + v * b[k], 0) * (i === j ? 1 + l : 1))), d = linear(A, D.map((a) => -a.reduce((s, v, k) => s + v * r[k], 0))); if (!d) break
    const t = q.map((v, i) => v + d[i]), rt = res(t, set), ct = rt.reduce((s, v) => s + v * v, 0); if (ct < c) { const done = c - ct < 1e-9 * c; q = t; r = rt; c = ct; l = Math.max(1e-9, l / 4); if (done) break } else { l *= 5; if (l > 1e10) break } }
  return { q, c, n: r.length } }
const { pos_ft: C, target_ft: T, lens_mm } = J.start, d = T.map((v, i) => v - C[i]), base = [...C, Math.acos(-d[2] / Math.hypot(...d)), 0, Math.atan2(d[1], d[0]) - Math.PI / 2, Math.log(lens_mm / 36), ...(J.shift ? [0, 0] : [])]
const values = res(base, pts).length; if (values <= base.length) stop(`${values} readings can't fix ${base.length} unknowns with a check. Add points`)
const tries = [1, 0.75, 1.33].flatMap((k) => [0, 1, -1].map((m) => { const s = base.slice(); s[6] += Math.log(k); s[0] += m * 0.1 * d[1]; s[1] -= m * 0.1 * d[0]; return fit(s, pts) })).filter((b) => Number.isFinite(b.c)).sort((a, b) => a.c - b.c)
if (!tries.length) stop('no solution. Check start'); const { q, c, n } = tries[0], rms = Math.sqrt(c / n), other = tries.find((t) => t.c < c * 2 && Math.hypot(...t.q.slice(0, 3).map((v, i) => v - q[i])) > 3)
console.log(`camera X ${q[0].toFixed(1)} Y ${q[1].toFixed(1)} Z ${q[2].toFixed(1)}  lens ${(36 * Math.exp(q[6])).toFixed(1)} mm  roll ${((q[4] * 180) / Math.PI).toFixed(2)}  ${n} readings, ${q.length} unknowns, ${rms.toFixed(1)} px rms${J.shift ? `  centre moved ${(q[7] * W).toFixed(0)}, ${(q[8] * H).toFixed(0)} px` : ''}`)
if (other) console.log(`NOT CERTAIN: X ${other.q.slice(0, 3).map((v) => v.toFixed(1)).join(' ')} fits almost as well`)
const f = (v, k = 1) => (v === null ? '-' : (v * k).toFixed(k === 1 ? 1 : 2))
for (const [title, set] of [['used', pts], ['check only', checks]]) if (set.length) { console.log(`${title}, photograph minus model: right, down, in px and feet`); for (const p of set) { const [a, b, k] = miss(q, p); let left = ''
  if (!p.check && res(q, pts.filter((o) => o !== p)).length > q.length) { const o = fit(q, pts.filter((e) => e !== p)); left = `  without it the camera moves ${Math.hypot(...o.q.slice(0, 3).map((v, i) => v - q[i])).toFixed(1)} ft, and it misses by ${miss(o.q, p).slice(0, 2).map((v) => f(v)).join(', ')} px` }
  console.log(`  ${p.name.padEnd(22)} ${f(a).padStart(7)} ${f(b).padStart(7)} px  ${f(a, k).padStart(6)} ${f(b, k).padStart(6)} ft${left}`) } }
if ((J.horizon?.length && !sky.length) || (J.waterline?.length && !wet.length)) console.log('horizon and waterline not used: water_ft is missing'); for (const [u, v] of wet) console.log(`  waterline at u ${u}: ${(v - waterline(q, u)).toFixed(1)} px down`); for (const [u, v] of sky) console.log(`  horizon at u ${u}: ${(v - horizon(q, u)).toFixed(1)} px down`)
if (opt.out) { const all = existsSync(opt.out) ? JSON.parse(readFileSync(opt.out, 'utf8')) : {}, name = opt.name ?? basename(file, '.json'); all[name] = { image: resolve(J.image), size: [W, H], pos_ft: q.slice(0, 3), euler: q.slice(3, 6), lens_mm: 36 * Math.exp(q[6]), shift: [q[7] ?? 0, q[8] ?? 0], rms_px: rms, solved_from: resolve(file) }; writeFileSync(opt.out, JSON.stringify(all, null, 1)); console.log(`written: ${name} in ${opt.out}`) }
