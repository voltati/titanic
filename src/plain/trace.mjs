// SPDX-License-Identifier: GPL-3.0-or-later
// Plan drawing -> shared wall lines, room outlines and door marks. Feet, ship axes.
//   node src/plain/trace.mjs E          writes parts/plain/trace-E.json
// Rooms are the closed white areas of the straightened plan (ids of records/partitions.json). Each wall is one line shared by both rooms.
import { readFileSync, writeFileSync } from 'node:fs'; import { makeShip } from '../lib/ship.js';
const ROOT = new URL('../../', import.meta.url).pathname, W = 8930, H = 1040, D = process.argv[2];
const J = f => JSON.parse(readFileSync(ROOT + f)), SH = makeShip(J('records/datum.json'), J('records/exterior-hull-offsets.json')), KEY = { BOAT: 'boat', O: 'orlop', T: 'tank' }[D] || D;
const rooms = J('records/partitions.json').decks[D], reg = J(`refs/below/rooms/${D}.json`).regions;
const raw = readFileSync(`${ROOT}parts/plain/raw/${D}.gray`); if (raw.length !== W * H) throw Error('size ' + raw.length);
const N = W * H, ink = new Uint8Array(N); for (let i = 0; i < N; i++) ink[i] = raw[i] < 140 ? 1 : 0;
// ---- small breaks in straight lines, mostly at the joins of the scan, are closed
{ const add = []; const line = (n, m, at) => { for (let a = 0; a < n; a++) { let end = -1, len = 0, run = 0; for (let b = 0; b < m; b++) { if (ink[at(a, b)]) { if (!run) { let e = b; while (e < m && ink[at(a, e)]) e++; const L1 = e - b, gap = b - end; if (end > 0 && gap <= 9 && len >= 24 && L1 >= 24) for (let q = end; q < b; q++) add.push(at(a, q)); } run++; } else { if (run) { end = b; len = run; } run = 0; } } } };
  line(H, W, (y, x) => y * W + x); line(W, H, (x, y) => y * W + x); for (const i of add) ink[i] = 1; }
// ---- the ship's side is drawn as a double line. Everything outside its inner line is outside, also where that line has a gap
const outer = new Uint8Array(N), HB = x => SH.hb(x, KEY === 'tank' ? 12 : SH.deckSide(KEY, x) + 3), hbs = Float32Array.from({ length: W }, (_, c) => HB(888 - (c + .5) / 10));
if (['C', 'D', 'E', 'F', 'G'].includes(D)) for (const sg of [-1, 1]) { const inner = new Float32Array(W).fill(NaN);
  for (let x = 0; x < W; x++) { if (hbs[x] < 3) continue; const at = d => { const y = Math.floor((sg * (hbs[x] - d) + 52) * 10); return y >= 0 && y < H && ink[y * W + x]; }; let d = -2.5; while (d < 2.5 && !at(d)) d += .1; if (d >= 2.5) continue; const o = d; while (d < o + 1 && at(d)) d += .1; const w = d; while (d < w + 1.9 && !at(d)) d += .1; if (d < w + 1.9 && d - w > .25) inner[x] = d; }
  const med = new Float32Array(W); let last = 1.3; for (let x = 0; x < W; x++) { const q = []; for (let k = Math.max(0, x - 60); k <= Math.min(W - 1, x + 60); k++) if (!Number.isNaN(inner[k])) q.push(inner[k]); med[x] = last = q.length > 12 ? q.sort((a, b) => a - b)[q.length >> 1] : last; }
  for (let x = 0; x < W; x++) if (hbs[x] >= 3) { const lim = hbs[x] - med[x] - .02; for (let y = 0; y < H; y++) if (sg * ((y + .5) / 10 - 52) > lim) { outer[y * W + x] = 1; ink[y * W + x] = 1; } } }
// ---- white components
const comp = new Int32Array(N).fill(-1), st = new Int32Array(N), C = [];
for (let s = 0; s < N; s++) if (!ink[s] && comp[s] < 0) {
  const c = { n: 0, x0: W, y0: H, x1: 0, y1: 0, s }; let p = 0; st[p++] = s; comp[s] = C.length;
  while (p) { const i = st[--p], x = i % W, y = (i / W) | 0; c.n++; if (x < c.x0) c.x0 = x; if (x + 1 > c.x1) c.x1 = x + 1; if (y < c.y0) c.y0 = y; if (y + 1 > c.y1) c.y1 = y + 1;
    if (x && !ink[i - 1] && comp[i - 1] < 0) { comp[i - 1] = C.length; st[p++] = i - 1; } if (x < W - 1 && !ink[i + 1] && comp[i + 1] < 0) { comp[i + 1] = C.length; st[p++] = i + 1; }
    if (y && !ink[i - W] && comp[i - W] < 0) { comp[i - W] = C.length; st[p++] = i - W; } if (y < H - 1 && !ink[i + W] && comp[i + W] < 0) { comp[i + W] = C.length; st[p++] = i + W; } }
  C.push(c);
}
const X = c => 888 - c / 10, Y = r => r / 10 - 52, taken = new Set();
// planfix.py moved the outlines after tracing, so match by place and area, not by pixel box
const cand = []; C.forEach((c, i) => { if (c.n < 60) return; const b = [X(c.x1), X(c.x0), Y(c.y0), Y(c.y1)], A = c.n / 100; for (const r of reg) { const e = Math.max(Math.abs(b[0] - r.x0), Math.abs(b[1] - r.x1), Math.abs(b[2] - r.y0), Math.abs(b[3] - r.y1)); if (e < 2 && Math.abs(A - r.area) < .12 * r.area + 1.5) cand.push([e + Math.abs(A - r.area) / r.area * 3, i, r]); } });
const byComp = new Map(); for (const [, i, r] of cand.sort((a, b) => a[0] - b[0])) if (!byComp.has(i) && !taken.has(r)) { byComp.set(i, r); taken.add(r); }
// closing the gaps changed some areas: a second, looser pass by overlap of the boxes for what is left
{ const c2 = []; C.forEach((c, i) => { if (byComp.has(i) || c.n < 300 || c.x0 === 0 || c.y0 === 0 || c.x1 === W || c.y1 === H) return; const b = [X(c.x1), X(c.x0), Y(c.y0), Y(c.y1)], A = (b[1] - b[0]) * (b[3] - b[2]); for (const r of reg) if (!taken.has(r)) { const o = Math.max(0, Math.min(b[1], r.x1) - Math.max(b[0], r.x0)) * Math.max(0, Math.min(b[3], r.y1) - Math.max(b[2], r.y0)), q = o / (A + (r.x1 - r.x0) * (r.y1 - r.y0) - o), f = Math.min(c.n / 100, r.area) / Math.max(c.n / 100, r.area); if (q > .3 && f > .3) c2.push([q + f, i, r]); } });
  for (const [, i, r] of c2.sort((a, b) => b[0] - a[0])) if (!byComp.has(i) && !taken.has(r)) { byComp.set(i, r); taken.add(r); } }
// casings, trunks, hatches and lifts are known from openings.json
const solidAt = J('records/openings.json').openings.filter(o => o.deck === KEY && ['casing', 'fan trunk', 'hatch', 'court void'].includes(o.kind) && o.x_ft);
const known = new Map(rooms.rooms.map(r => [r.id, r])), label = [], names = [{ id: 'OUT', kind: 'out' }], used = new Set();
// Lettering that stands free of the walls is wiped, so that it cannot shape a wall. Wall ink is ink in a straight run of 24 px or more.
const wall = new Uint8Array(N); { const RUN = 24;
  for (let y = 0; y < H; y++) for (let x = 0, a = -1; x <= W; x++) { const on = x < W && ink[y * W + x]; if (on && a < 0) a = x; if (!on && a >= 0) { if (x - a >= RUN) wall.fill(1, y * W + a, y * W + x); a = -1; } }
  for (let x = 0; x < W; x++) for (let y = 0, a = -1; y <= H; y++) { const on = y < H && ink[y * W + x]; if (on && a < 0) a = y; if (!on && a >= 0) { if (y - a >= RUN) for (let q = a; q < y; q++) wall[q * W + x] = 1; a = -1; } } }
// spaces that lie wholly at the ship's side are slices of its drawn double line
const side = new Float32Array(C.length);
if (!['BOAT', 'A', 'B'].includes(D)) { for (let i = 0; i < N; i++) if (comp[i] >= 0) { const x = i % W, y = (i / W) | 0; if (Math.abs(Y(y)) > hbs[x] - 2) side[comp[i]]++; } C.forEach((c, i) => side[i] /= c.n); }
C.forEach((c, i) => { const r = byComp.get(i), k = r && known.get(`${D}-${r.id}`), w = c.x1 - c.x0, h = c.y1 - c.y0;
  if (k) { used.add(k.id); names.push({ id: k.id, kind: k.kind, name: k.name, berths: k.berths, read: k.read, area: k.area_ft2, bb: [k.x0, k.x1, k.y0, k.y1] }); label[i] = names.length - 1; return; }
  if (c.x0 === 0 || c.y0 === 0 || c.x1 === W || c.y1 === H) { label[i] = 0; return; }
  if (c.n > 3000 && c.n / (w * h) < .1) { label[i] = 0; return; }        // the ribbon between the two lines of the ship's side
  if (side[i] > .85 && c.n > 60) { label[i] = 0; return; }
  // large closed areas that the records left out are mostly passages. The ribbon between the lines of the ship's side is long and empty
  if (c.n >= 1500 && !(w > 700 && c.n / (w * h) < .06)) { const thin = 2 * c.n / (w + h) / 10 < 5.5 || c.n / (w * h) < .5; names.push({ id: `${D}-u${i}`, kind: thin ? 'passage' : 'room', name: thin ? 'passage, not named in the records' : 'room, use not read on the plan', read: 'shape only', area: c.n / 100, bb: [X(c.x1), X(c.x0), Y(c.y0), Y(c.y1)] }); label[i] = names.length - 1; return; }
  label[i] = -1; });
const L = new Int32Array(N).fill(-1); for (let i = 0; i < N; i++) if (outer[i]) L[i] = 0; else if (comp[i] >= 0) L[i] = label[comp[i]];
// drawn steps are thin: give each stair box one label of its own, joined to a room later
const wells = J('records/openings.json').openings.filter(o => o.deck === KEY && o.owner !== 'plain' && (o.kind === 'stairwell' || o.kind === 'liftwell')).map(o => { const b = o.poly_ft ? [0, 1].map(k => [Math.min(...o.poly_ft.map(p => p[k])), Math.max(...o.poly_ft.map(p => p[k]))]) : [o.x_ft, o.y_ft]; return { x0: b[0][0], x1: b[0][1], y0: b[1][0], y1: b[1][1], treads_drawn: 0, well: o.id }; });
const lap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const stairs = [...rooms.stairs, ...wells.filter(w => !rooms.stairs.some(s => lap(s, w) > .3 * Math.min((s.x1 - s.x0) * (s.y1 - s.y0), (w.x1 - w.x0) * (w.y1 - w.y0))))];
stairs.forEach((s, k) => { const n = names.push({ id: `${D}-stair${k}`, kind: 'stair', name: 'stairs', treads: s.treads_drawn, well: s.well, area: (s.x1 - s.x0) * (s.y1 - s.y0), bb: [s.x0, s.x1, s.y0, s.y1] }) - 1;
  for (let y = Math.round((s.y0 + 52) * 10); y < (s.y1 + 52) * 10; y++) for (let x = Math.round((888 - s.x1) * 10); x < (888 - s.x0) * 10; x++) if (y >= 0 && y < H && x >= 0 && x < W) L[y * W + x] = n; });
// rooms that the reader added by eye have a box only
const missing = rooms.rooms.filter(r => !used.has(r.id));
for (const r of missing) { if (!/-X/.test(r.id)) continue; names.push({ id: r.id, kind: r.kind, name: r.name, area: (r.x1 - r.x0) * (r.y1 - r.y0), bb: [r.x0, r.x1, r.y0, r.y1], byEye: true }); }
for (const o of solidAt) { const cnt = new Map(); let tot = 0; for (let y = Math.max(0, Math.round((o.y_ft[0] + 52) * 10)); y < (o.y_ft[1] + 52) * 10; y += 2) for (let x = Math.round((888 - o.x_ft[1]) * 10); x < (888 - o.x_ft[0]) * 10; x += 2) { const l = L[y * W + x]; if (l > 0) { cnt.set(l, (cnt.get(l) || 0) + 1); tot++; } } for (const [l, n] of cnt) { const m = names[l]; if (n * .04 > .55 * m.area && m.kind !== 'stair') { m.was = m.name; m.kind = o.kind; m.name = o.kind === 'casing' ? 'casing' : o.kind; m.op = o.id; } } }
// ---- grow the rooms over ink and noise until they meet in the middle of the wall
function grow(stop) { let q = new Int32Array(N), a = 0, b = 0; const free = i => L[i] < 0 && !(stop && wall[i]); for (let i = 0; i < N; i++) if (L[i] >= 0) q[b++] = i;
  while (a < b) { const i = q[a++], x = i % W, l = L[i]; if (x && free(i - 1)) { L[i - 1] = l; q[b++] = i - 1; } if (x < W - 1 && free(i + 1)) { L[i + 1] = l; q[b++] = i + 1; } if (i >= W && free(i - W)) { L[i - W] = l; q[b++] = i - W; } if (i < N - W && free(i + W)) { L[i + W] = l; q[b++] = i + W; } } }
// first over letters, leaves and arcs, then name what is still closed off by walls, then over the walls themselves
grow(true);
{ const seen = new Uint8Array(N); for (let s = 0; s < N; s++) if (L[s] < 0 && !wall[s] && !seen[s]) { let p = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; const m = []; st[p++] = s; seen[s] = 1; while (p) { const i = st[--p], x = i % W, y = (i / W) | 0; m.push(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); for (const j of [x ? i - 1 : i, x < W - 1 ? i + 1 : i, y ? i - W : i, y < H - 1 ? i + W : i]) if (L[j] < 0 && !wall[j] && !seen[j]) { seen[j] = 1; st[p++] = j; } }
  if (!['BOAT', 'A', 'B'].includes(D) && m.filter(i => Math.abs(Y((i / W) | 0)) > hbs[i % W] - 2).length > .85 * m.length) { for (const i of m) L[i] = 0; continue; }
  if (m.length < 150 || Math.min(x1 - x0, y1 - y0) < 9 || m.length / ((x1 - x0) * (y1 - y0)) < .5) continue; const n = names.push({ id: `${D}-s${names.length}`, kind: 'scrap', name: 'closed space, not named', area: m.length / 100, bb: [X(x1), X(x0), Y(y0), Y(y1)] }) - 1; for (const i of m) L[i] = n; } }
grow(false);
// the ship's centre line is drawn through open spaces. Where both sides are the same space it is no wall
const merged = []; { const cnt = new Map(); for (let x = 0; x < W; x++) for (let y = 512; y < 529; y++) { const a = L[y * W + x], b = L[y * W + W + x]; if (a > 0 && b > 0 && a !== b) { const k = Math.min(a, b) + ',' + Math.max(a, b); cnt.set(k, (cnt.get(k) || 0) + 1); } }
  const u = names.map((_, i) => i), f = a => { while (u[a] !== a) a = u[a]; return a; }, open = n => /passage|lobby|entrance|deck space|open space/.test(n.name) && n.kind !== 'casing' || n.kind === 'passage';
  for (const [k, n] of cnt) { const [a, b] = k.split(',').map(Number), A = names[a], B = names[b]; if (n < 12) continue; if (A.name === B.name && !['cabin', 'bath', 'wc', 'scrap', 'stair'].includes(A.kind) || (open(A) && open(B))) { u[f(b)] = f(a); merged.push([A.id, B.id, n / 10]); } else if (n > 25 && process.argv[3]) console.log('  centre line kept as wall', A.id, A.name, '|', B.id, B.name, n / 10); }
  for (let i = 0; i < N; i++) if (L[i] > 0) L[i] = f(L[i]); names.forEach((n, i) => { if (f(i) !== i) { const t = names[f(i)]; n.into = t.id; t.area += n.area; t.bb = [Math.min(t.bb[0], n.bb[0]), Math.max(t.bb[1], n.bb[1]), Math.min(t.bb[2], n.bb[2]), Math.max(t.bb[3], n.bb[3])]; } }); }
// ---- crack edges between different labels
const V = W + 1, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : L[y * W + x];
const hE = (x, y) => at(x, y - 1) !== at(x, y), vE = (x, y) => at(x - 1, y) !== at(x, y); // edge from vertex to the right / downwards
const deg = (x, y) => hE(x, y) + hE(x - 1, y) + vE(x, y) + vE(x, y - 1), doneH = new Uint8Array(V * (H + 1)), doneV = new Uint8Array(V * (H + 1)), arcs = [];
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const has = (x, y, d) => d === 0 ? hE(x, y) : d === 1 ? vE(x, y) : d === 2 ? hE(x - 1, y) : vE(x, y - 1);
const mark = (x, y, d, set) => { const t = d & 1 ? doneV : doneH, i = d === 0 || d === 1 ? y * V + x : d === 2 ? y * V + x - 1 : (y - 1) * V + x; if (set) t[i] = 1; return t[i]; };
const sides = (x, y, d) => d === 0 ? [at(x, y - 1), at(x, y)] : d === 1 ? [at(x, y), at(x - 1, y)] : d === 2 ? [at(x - 1, y), at(x - 1, y - 1)] : [at(x - 1, y - 1), at(x, y - 1)];
function walk(x, y, d) { const p = [[x, y]], [l, r] = sides(x, y, d), sx = x, sy = y; for (;;) { mark(x, y, d, 1); x += DIR[d][0]; y += DIR[d][1]; p.push([x, y]); if (deg(x, y) !== 2 || (x === sx && y === sy)) break; for (const e of [0, 1, 2, 3]) if (e !== ((d + 2) & 3) && has(x, y, e)) { d = e; break; } } arcs.push({ l, r, p }); }
for (const pass of [0, 1]) for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { const g = deg(x, y); if (!g || (pass === 0 && g === 2)) continue; for (let d = 0; d < 4; d++) if (has(x, y, d) && !mark(x, y, d)) walk(x, y, d); }
// ---- nodes, short arcs collapse, simplify, square up
const key = p => p[0] + ',' + p[1], nodes = new Map(), par = []; const nid = p => { const k = key(p); if (!nodes.has(k)) { nodes.set(k, par.length); par.push(par.length); } return nodes.get(k); };
const find = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
for (const a of arcs) { a.a = nid(a.p[0]); a.b = nid(a.p.at(-1)); }
for (const a of arcs) if (a.a !== a.b && a.p.length <= 6) { a.dead = true; par[find(a.a)] = find(a.b); }
const live = arcs.filter(a => !a.dead && !(find(a.a) === find(a.b) && a.p.length < 14)), pos = new Map(); for (const [k, i] of nodes) { const f = find(i), [x, y] = k.split(',').map(Number), q = pos.get(f) || [0, 0, 0]; q[0] += x; q[1] += y; q[2]++; pos.set(f, q); }
const PT = [], nodePt = new Map(); const pt = (x, y) => { PT.push([x, y]); return PT.length - 1; }, np = i => { const f = find(i); if (!nodePt.has(f)) { const q = pos.get(f); nodePt.set(f, pt(q[0] / q[2], q[1] / q[2])); } return nodePt.get(f); };
function dp(P, i, j, tol, keep) { let m = 0, k = -1; const [ax, ay] = P[i], [bx, by] = P[j], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); for (let q = i + 1; q < j; q++) { const d = l < 1e-6 ? Math.hypot(P[q][0] - ax, P[q][1] - ay) : Math.abs((P[q][0] - ax) * dy - (P[q][1] - ay) * dx) / l; if (d > m) { m = d; k = q; } } if (m > tol) { dp(P, i, k, tol, keep); keep.push(k); dp(P, k, j, tol, keep); } }
for (const a of live) { const P = a.p, n = P.length - 1; const A = np(a.a), B = np(a.b); P[0] = PT[A].slice(); P[n] = PT[B].slice(); const keep = [];
  if (A === B) { let k = 0, m = 0; for (let q = 1; q < n; q++) { const d = Math.hypot(P[q][0] - P[0][0], P[q][1] - P[0][1]); if (d > m) { m = d; k = q; } } dp(P, 0, k, 4.5, keep); keep.push(k); dp(P, k, n, 4.5, keep); } else dp(P, 0, n, 4.5, keep);
  a.i = [A, ...keep.sort((p, q) => p - q).map(k => pt(...P[k])), B]; }
for (const ax of [1, 0]) { const u = PT.map((_, i) => i), lo = PT.map(p => p[ax]), hi = PT.map(p => p[ax]), S = PT.map(p => [0, 0]), f = a => { while (u[a] !== a) a = u[a] = u[u[a]]; return a; };
  const seg = live.flatMap(a => a.i.slice(1).map((q, k) => [a.i[k], q])).map(([p, q]) => ({ p, q, d: Math.abs(PT[p][ax] - PT[q][ax]), l: Math.abs(PT[p][1 - ax] - PT[q][1 - ax]) })).filter(s => s.l > 7 && s.d < Math.min(5, .3 * s.l)).sort((a, b) => b.l - a.l);
  for (const s of seg) { const a = f(s.p), b = f(s.q); if (a === b || Math.max(hi[a], hi[b]) - Math.min(lo[a], lo[b]) > 7) continue; u[a] = b; hi[b] = Math.max(hi[a], hi[b]); lo[b] = Math.min(lo[a], lo[b]); }
  for (const s of seg) for (const i of [s.p, s.q]) { const r = S[f(i)]; r[0] += PT[i][ax] * s.l; r[1] += s.l; }
  PT.forEach((p, i) => { const r = S[f(i)]; if (r[1]) p.push(r[0] / r[1]); else p.push(p[ax]); }); PT.forEach(p => { p[ax] = p.pop(); }); }
// ---- door marks: a small white wedge between leaf and arc, its foot on a wall line
const doors = [], nearArc = []; const cell = 40, grid = new Map(); live.forEach((a, k) => { for (let i = 0; i + 1 < a.i.length; i++) { const p = PT[a.i[i]], q = PT[a.i[i + 1]]; const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 20) + 1; const seen = new Set(); for (let t = 0; t <= n; t++) { const g = Math.floor((p[0] + (q[0] - p[0]) * t / n) / cell) + ',' + Math.floor((p[1] + (q[1] - p[1]) * t / n) / cell); if (!seen.has(g)) { seen.add(g); if (!grid.has(g)) grid.set(g, []); grid.get(g).push([k, i]); } } } });
const wedge = C.map((c, i) => [c, i]).filter(([c, i]) => label[i] === -1 && c.n >= 25 && c.n <= 420 && c.x1 - c.x0 <= 34 && c.y1 - c.y0 <= 34 && Math.min(c.x1 - c.x0, c.y1 - c.y0) >= 5 && c.n / ((c.x1 - c.x0) * (c.y1 - c.y0)) < .86);
for (const [c, i] of wedge) { const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2; let best = null; const pix = []; for (let y = c.y0; y < c.y1; y++) for (let x = c.x0; x < c.x1; x++) if (comp[y * W + x] === i) pix.push([x + .5, y + .5]);
  for (let gx = -1; gx < 2; gx++) for (let gy = -1; gy < 2; gy++) for (const [k, s] of grid.get(Math.floor(cx / cell + gx) + ',' + Math.floor(cy / cell + gy)) || []) { const a = live[k], p = PT[a.i[s]], q = PT[a.i[s + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 16) continue; const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l;
    let lo = 1e9, hi = -1e9; const T = pix.map(([x, y]) => { const t = (x - p[0]) * ux + (y - p[1]) * uy, d = -(x - p[0]) * uy + (y - p[1]) * ux; lo = Math.min(lo, d); hi = Math.max(hi, d); return [t, d]; }); if (lo < -.5 && hi > .5) continue; const sg = hi > 0 ? 1 : -1, near = Math.min(Math.abs(lo), Math.abs(hi)), far = Math.max(Math.abs(lo), Math.abs(hi)); if (near > 6.5 || far > 30) continue;
    const foot = T.filter(([, d]) => Math.abs(d) < near + 2).map(t => t[0]), tip = T.filter(([, d]) => Math.abs(d) > far - 1.5).map(t => t[0]), f0 = Math.min(...foot), f1 = Math.max(...foot), w = f1 - f0, t = tip.reduce((x, y) => x + y, 0) / tip.length; if (w < 7 || w > 30 || f0 < -5 || f1 > l + 5) continue; const width = foot.length; const top = T.filter(([, d]) => Math.abs(d) > near + (far - near) * .8), tw = Math.max(...top.map(t => t[0])) - Math.min(...top.map(t => t[0])); if (tw > w * .75) continue;
    // the wall line must run on beyond the wedge: figures such as 4 have a short bar
    let run = 0; for (const s of [-1, 1]) for (let e = 0; e < 60; e++) { const T0 = s < 0 ? f0 - e : f1 + e, x = p[0] + ux * T0, y = p[1] + uy * T0; let on = 0; for (let o = -4; o <= 4; o++) { const X0 = Math.floor(x - uy * o), Y0 = Math.floor(y + ux * o); if (X0 >= 0 && Y0 >= 0 && X0 < W && Y0 < H && ink[Y0 * W + X0]) on = 1; } if (!on) break; run++; } if (run < 14) continue;
    const score = near + (run < 30 ? 2 : 0); if (!best || score < best.score) best = { score, k, s, f0, f1, l, hinge: t - f0 > f1 - t ? 0 : 1, sg }; }
  if (!best) continue; const { k, s, f0, f1, l, hinge, sg } = best, a = live[k]; doors.push({ arc: k, seg: s, t: +((f0 + f1) / 2 / l).toFixed(4), w: +((f1 - f0 + 4) / 10).toFixed(2), hinge, into: sg > 0 ? names[a.r]?.id : names[a.l]?.id, sg, at: [+X(cx).toFixed(2), +Y(cy).toFixed(2)] }); }
// parts of a line with no ink under it are openings without a door: [from, to] as shares of the segment
for (const a of live) { a.g = []; for (let s = 0; s + 1 < a.i.length; s++) { const p = PT[a.i[s]], q = PT[a.i[s + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, g = []; let b = -1; const m = Math.ceil(l); for (let t = 0; t <= m; t++) { let on = t === m; for (let o = -5; o <= 5 && !on; o++) { const x = Math.floor(p[0] + ux * t - uy * o), y = Math.floor(p[1] + uy * t + ux * o); if (x >= 0 && y >= 0 && x < W && y < H && ink[y * W + x]) on = true; } if (!on && b < 0) b = t; if (on && b >= 0) { if (t - b > 16) g.push([+(b / l).toFixed(3), +Math.min(1, t / l).toFixed(3)]); b = -1; } } a.g.push(g); } }
const R2 = v => +v.toFixed(3), out = { deck: D, names, missing: missing.map(r => r.id), merged, stairs, pts: PT.map(p => [R2(X(p[0])), R2(Y(p[1]))]), arcs: live.map(a => ({ l: a.l, r: a.r, i: a.i, ...(a.g.some(g => g.length) ? { g: a.g } : {}) })), doors };
writeFileSync(`${ROOT}parts/plain/trace-${D}.json`, JSON.stringify(out));
console.log(D, 'rooms matched', used.size, 'of', rooms.rooms.length,  '| scraps', names.filter(n => n.kind === 'scrap').length, 'arcs', live.length, 'points', PT.length, 'merged', merged.length, 'added', names.filter(n => /-u/.test(n.id)).length, 'gaps', live.reduce((s, a) => s + a.g.flat().length, 0), 'wedges', wedge.length, 'doors', doors.length);
