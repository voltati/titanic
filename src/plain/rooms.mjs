// SPDX-License-Identifier: GPL-3.0-or-later
import {houseA,roofCuts} from './house.mjs'
// Traced plan -> spaces, wall lines, openings. One call per deck. Feet, ship axes.
//   const R = rooms('E')   R.sp: spaces by label   R.segs: wall lines with openings   R.reach: which spaces can be reached and how
import { readFileSync, existsSync } from 'node:fs'; import { makeShip, PLATE_DROP } from '../lib/ship.js'; import { foot, fronts, ENDS, UPK } from './flights.mjs'; import { MERGE, laterMerge, openLine, MOVED, shut, NAMED, POINT, lowerMerge, isVoid, inTall, isTank, CLOSED, WTD, noDoor, THICK, BHMARK, WAY, windowHoles } from './seen.mjs';
export const ROOT = new URL('../../', import.meta.url).pathname, J = f => JSON.parse(readFileSync(ROOT + f));
const datum=J('records/datum.json'),ship=makeShip(datum,J('records/exterior-hull-offsets.json'))
// British report, Structure. 78 inches under the reciprocating engines, 63 elsewhere.
export const S = {...ship,deckZ:(d,x,y)=>d==='tank'&&x>=516&&x<=585?datum.tank_top.z_engine_room_ft:ship.deckZ(d,x,y)}, OP = J(process.env.PLAIN_OPENINGS || 'records/openings.json').openings, DROP = PLATE_DROP;
export const KEY = { BOAT: 'boat', A: 'A', B: 'B', C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', O: 'orlop', T: 'tank' }, UP = { A: 'BOAT', B: 'A', C: 'B', D: 'C', E: 'D', F: 'E', G: 'F', O: 'G', T: 'O' };
export const BX = [0, 93, 195, 306, 420, 516, 642, 759, 883], sec = x => { for (let i = 0; i < 8; i++) if (x < BX[i + 1]) return i; return 7; };
export const DH = 6.5, WT = .25;                // door height and wall thickness, ft. Both D
const SOLID = new Set(['casing', 'fan trunk', 'hatch', 'court void', 'vent', 'scrap', 'boiler', 'liftwell']);
export function classOf(d, x, y) { if (d === 'E' && y < -14 && x > 667 && x < 759) return 3; /* '3rd class permanent' on the plan, port side */              // 1, 2, 3 or 'c' crew: only steers colours, from below-spec.md and the plans
  const p = y < 0;
  if (d === 'E') return x < 103 ? 'c' : x < 179 ? 3 : x < 516 ? (y > 10 ? 1 : y > -10 && x < 340 ? 1 : 'c') : x < 759 ? (y < -9 ? 'c' : 2) : 3;
  if (d === 'D') return x < 103 ? 'c' : x < 195 ? 3 : x < 490 ? 1 : x < 600 ? 'c' : x < 759 ? 2 : 3;
  if (d === 'C') return x < 177 ? 'c' : x < 640 ? 1 : x < 759 ? 2 : 3;
  if (d === 'F') return x < 103 ? 'c' : x < 249 ? 3 : x < 340 ? 1 : x < 516 ? 3 : x < 640 ? 'c' : x < 759 ? 2 : 3;
  if (d === 'G') return x < 93 ? 'c' : x < 195 ? 3 : x < 640 ? 'c' : 3;
  if (d === 'B' || d === 'A') return x < 640 ? 1 : 2; return d === 'BOAT' ? (x < 640 ? 1 : 2) : 'c';
}
// spaces the tracing named wrongly: what the plan shows, seen by eye
const SEEN = { 'E-260': { cat: 'room', kind: 'passage', name: "engineers' passage behind the turbine casing", note: 'drawn on the 1911 plan, its door to the port passage is a guess' } };
export function rooms(D, opt = {}) {
  const T = J(`parts/plain/trace-${D}.json`), key = KEY[D], up = UP[D] && KEY[UP[D]], pts = T.pts.map(p => p.slice()), names = T.names, det = existsSync(ROOT + 'src/plain/detailed.json') ? J('src/plain/detailed.json')[D] || [] : [];
  if (!opt.noink && existsSync(`${ROOT}parts/plain/inkfix-${D}.json`)) { const m = J(`parts/plain/inkfix-${D}.json`); if (m.points === pts.length) for (const i in m.move) { pts[i][0] += m.move[i][0]; pts[i][1] += m.move[i][1]; } else console.error('inkfix-' + D + ' does not fit the trace, run inkfix.mjs again'); }
  // walls the tracing bent because a figure or a stair touched them on the plate, seen by eye: [x, y, radius, new x, new y]
  for (const [x, y, r, nx, ny] of POINT[D] || []) for (const p of pts) if (Math.hypot(p[0] - x, p[1] - y) < r) { p[0] = nx ?? p[0]; p[1] = ny ?? p[1]; }
  // spaces that lettering or the centre line cut in two
  for (const [keep, part, name, kind] of [...(MERGE[D] || []), ...lowerMerge(D, names), ...laterMerge(D)]) { const k = names.findIndex(n => n.id === keep), q = names.findIndex(n => n.id === part); if (k < 0 || (part && q < 0)) { console.error('no space', D, keep, part); continue; } if (part) for (const a of T.arcs) { if (a.l === q) a.l = k; if (a.r === q) a.r = k; } if (name) names[k].name = name; if (kind) names[k].kind = kind; names[k].area = (names[k].area || 0) + (names[q]?.area || 0); if (part) for (const d of T.doors) if (d.into === part) d.into = keep; }
  // outboard walls that were moved to clear Titanic's sidelights: src/plain/portwalls.mjs, records/walls-final.json
  if (!opt.raw && existsSync(`${ROOT}parts/plain/wallmove-${D}.json`)) { const m = J(`parts/plain/wallmove-${D}.json`); if (m.points === pts.length) for (const i in m.move) pts[i][0] += m.move[i]; else console.error('wallmove-' + D + ' does not fit the trace, run portwalls.mjs again'); }
  const hb = (x, z) => S.hb(x, z), fz = (x, y = 0) => S.deckZ(key, x, y);
  // PLAN-C, pixels 7710 to 7800. The centreline and the mast circle
  // were misread as a partition with two opposed door swings.
  if(D==='C'){
    if(names[181].id!=='C-u714'||names[220].id!=='C-31')throw Error('check foremast trace')
    pts[623]=[117.025,-1.12]
    pts[628]=[117.025,2.2]
    pts[719]=[107.89,2.2]
    T.arcs[556].i=[622,629,623]
    T.arcs[710].l=181
    T.arcs[710].r=180
    T.arcs[711].i[0]=628
    T.doors=T.doors.filter(d=>d.arc!==710)
    names[181].name='Passage to the foremast'
  }
  // The walls of the ash ejector spaces go from the centre line to the plate's own line, see MOVED.
  if(process.env.PLAIN_LATER==='1')for(const m of MOVED[D]||[]){
    const a=T.arcs.find(a=>a.i[0]===m.from&&a.i.at(-1)===m.to)
    if(!a||a.g?.some(g=>g?.length))throw Error('ash ejector wall changed')
    a.i=[m.from,...m.line.map(p=>pts.push(p.slice())-1),m.to];delete a.g
    if(m.y0!=null)pts[m.from][1]=m.y0
    pts[m.to][1]=m.y
  }
  // Outlines without a door on the plate that stand in an open space or a stair. They are
  // machinery or a landing, not rooms. Each goes to the space it stands in.
  // PLAIN_LATER=1 adds what the search of 31 December found beyond release 8.
  const later=process.env.PLAIN_LATER==='1'
  const drawn={
    // PLAN-A, X 204.3 to 208.4, Y -34.9 to -31.5: empty box between the two outside
    // flights, the same on both sides. Read as the landing. The trace had a closet on port only.
    A:{'A-u1':['A-s146']},
    C:!later?{'C-u252':['C-398']}:{
      // X 20.6 to 33, Y -5.6 to 6.5: bed of the windlass engine with drum, rods and valve chest.
      // X 63.6 to 71.2: gear between the capstans, port and starboard.
      'C-2':['C-4','C-u780','C-s433','C-s449','C-s445','C-s448','C-u589','C-u1108','C-u1240'],
      // Box at the end of the flight at X 93.2 to 97
      'C-19':['C-s418'],
      // Steering engine, quadrant and capstan gear under the poop
      'C-u252':['C-398','C-403','C-s450','C-406','C-s430','C-u1406'],
    },
  }[D]||{}
  for(const [to,from] of Object.entries(drawn)){
    const find=id=>{const i=names.findIndex(n=>n.id===id);if(i<0)throw Error(id+' trace changed');return i}
    const t=find(to),gone=new Set(from.map(find))
    for(const a of T.arcs){if(gone.has(a.l))a.l=t;if(gone.has(a.r))a.r=t}
  }
  if(D==='C'&&later)names[names.findIndex(n=>n.id==='C-u252')].name='steering gear and capstan gear under the poop'
  // src/ddeck/saloon.js owns the entire after wall and its six openings.
  // Align the two pantry returns with that wall. PLAN-D differs by 2.9 to 4.3 ft.
  if(D==='D')for(const i of [14,17,671,685])pts[i][0]=482.7
  // ---- points on a hull bulkhead go exactly onto it
  const BH = []; for (const b of S.bulkheads) { const top = b.id === 'A' ? 'C' : b.top_deck, order = ['T', 'O', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'BOAT']; if (order.indexOf(D) >= order.indexOf(top)) continue; const x = b.by_deck?.[D]?.x_ft ?? (b.id === 'A' && D !== 'T' && D !== 'O' ? 34 : b.id === 'B' && !['T', 'O', 'D'].includes(D) ? 99.9 : b.x_ft); if(b.id==='M'&&D==='G')BH.push({x:639,y0:-99,y1:99,id:'M'}); else if (b.id === 'M' && !b.by_deck?.[D]) BH.push({ x: 639, y0: -99, y1: -9 }, { x: 642, y0: -9, y1: 11 }, { x: 639, y0: 11, y1: 99 }); else BH.push({ x, y0: -99, y1: 99, id: b.id }); }
  const segs = []; T.arcs.forEach((a, k) => { for (let s = 0; s + 1 < a.i.length; s++) if (a.i[s] !== a.i[s + 1] && a.l !== a.r) segs.push({ p: a.i[s], q: a.i[s + 1], l: a.l, r: a.r, k, s, g: a.g?.[s] || [], ops: [] }); });
  for (const s of segs) { const a = pts[s.p], b = pts[s.q]; if (Math.abs(a[0] - b[0]) > .5 || Math.abs(a[1] - b[1]) < 1.5) continue; const m = (a[1] + b[1]) / 2, x = (a[0] + b[0]) / 2, h = BH.find(h => Math.abs(h.x - x) < 1.3 && m > h.y0 && m < h.y1); if (h) { s.bh = h; } }
  for (const s of segs) if (s.bh) for (const i of [s.p, s.q]) pts[i][0] = s.bh.x;
  // The separate lift export includes the E lobby and depends on the gates.
  const lifts=D==='E'&&process.env.PLAIN_LIFT_0500==='1'
  if(lifts)for(const p of pts)if(p&&Math.abs(p[0]-300.779)<.001&&p[1]>=-9.69&&p[1]<=9.89)p[0]=300.85
  // The trace continues past the stern post. Keep the PLAN-D end wall
  // square where its full width fits at the floor. Position inferred, D.
  if(!opt.raw&&D==='D')for(const i of [271,272,467,547,586])pts[i][0]=848.5
  if(!opt.raw&&D==='E')for(const i of [642,646,647,854])pts[i][0]-=1.6
  // ---- spaces
  const ring = names.map(() => []); { const E = names.map(() => []); for (const s of segs) { if (s.l) E[s.l].push([s.p, s.q]); if (s.r) E[s.r].push([s.q, s.p]); } // the space lies on the left of its edges
    E.forEach((es, n) => { const from = new Map(); es.forEach((e, i) => { if (!from.has(e[0])) from.set(e[0], []); from.get(e[0]).push(i); }); const used = new Uint8Array(es.length);
      for (let i = 0; i < es.length; i++) if (!used[i]) { const r = [es[i][0]]; let c = i; for (let g = 0; g < es.length + 2; g++) { used[c] = 1; const [a, b] = es[c]; if (b === r[0] && !(from.get(b) || []).some(j => !used[j] && 0)) break; r.push(b); const nx = (from.get(b) || []).filter(j => !used[j]); if (!nx.length) { break; } if (nx.length > 1) { const A = Math.atan2(pts[b][1] - pts[a][1], pts[b][0] - pts[a][0]); nx.sort((u, v) => { const t = j => { let w = Math.atan2(pts[es[j][1]][1] - pts[b][1], pts[es[j][1]][0] - pts[b][0]) - A; while (w <= -Math.PI) w += 2 * Math.PI; while (w > Math.PI) w -= 2 * Math.PI; return w; }; return t(v) - t(u); }); } c = nx[0]; }
        if (r.length > 2) ring[n].push(r); } }); }
  const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = pts[r[i]], q = pts[r[(i + 1) % r.length]]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const sp = names.map((n, i) => { if (!i) return { id: 'OUT', cat: 'out', i }; if (!ring[i].length) return { id: n.id, cat: 'gone', i, name: n.name }; const P = ring[i].flat().map(k => pts[k]), bb = [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))], A = Math.abs(ring[i].reduce((s, r) => s + area(r), 0)), w = bb[1] - bb[0], h = bb[3] - bb[2];
    let cat = SOLID.has(n.kind) ? 'solid' : n.kind === 'stair' ? 'stair' : 'room', kind = n.kind, name = n.name || ''; if (/lift-shafts/.test(n.well || '') || /^(1st class lift|lift$|lift or stair well)/.test(name)) { cat = 'solid'; kind = 'lift'; name = 'lift shaft'; }
    if (kind === 'passage' && /not named/.test(name) && A < 60 && A / (w * h) > .5 && Math.max(w, h) < 12) { kind = 'room'; name = 'small room, use not read on the plan'; }
    if (/^(uptake|fan tank|vent)/i.test(name)) { cat = 'solid'; }
    const c = { i, id: n.id, kind, cat, name, berths: n.berths, A, bb, rings: ring[i], well: n.well, op: n.op, src: 'plan', cls: classOf(D, (bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2) };
    const x = (bb[0] + bb[1]) / 2, y = (bb[2] + bb[3]) / 2; for (const e of det) if (!e.clear && !e.outline) if (e.ids?.includes(n.id) || (e.box && x > e.box[0] && x < e.box[1] && y > e.box[2] && y < e.box[3])) { c.cat = 'other'; c.by = e.by; } return c; });
  // part of a space that a detailed zone builds: no floor, ceiling, wall or lamp of ours in there
  const clear = det.filter(e => e.clear).map(e => e.clear), skins = det.filter(e => e.outline).flatMap(e => e.outline.map((p, i) => { const L = e.outline, n = L.length, q = L[(i + 1) % n], o = L[(i + n - 1) % n], r = L[(i + 2) % n], u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, out = d => [d[1], -d[0]], t = e.t + .03, d1 = u(p, q), d0 = u(o, p), d2 = u(q, r), sg = L.reduce((s, a, k) => { const b = L[(k + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, N = d => out(d).map(v => v * sg), a = [p[0] + (N(d0)[0] + N(d1)[0]) * t, p[1] + (N(d0)[1] + N(d1)[1]) * t], b = [q[0] + (N(d1)[0] + N(d2)[0]) * t, q[1] + (N(d1)[1] + N(d2)[1]) * t], ax = Math.abs(d1[0]) > .5 ? 0 : 1, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ops = OP.filter(w => w.owner === 'stair' && w.deck === e.deck && /^door/.test(w.kind) && (ax ? w.x_ft : w.y_ft).every(v => Math.abs(v - p[1 - ax]) < 1)).map(w => (ax ? w.y_ft : w.x_ft).map(v => (v - a[ax]) / (b[ax] - a[ax]) * len).sort((x, y) => x - y).concat(w.above_deck_ft?.[1] || 6.6)); return { a, b, n: N(d1), len, ops, by: e.by }; })), inClear = (x, y, m = 0) => clear.some(c => x > c[0] + m && x < c[1] - m && y > c[2] + m && y < c[3] - m);
  for (const c of sp) if (c.bb) { if (isVoid(D, c)) { c.cat = 'void'; c.kind = 'void'; } else if (inTall(D, c) && c.cat === 'room') c.over = true; else if (isTank(c) || CLOSED[D]?.[c.id]) { c.cat = 'solid'; c.kind = 'tank'; c.name = CLOSED[D]?.[c.id] || c.name; } }
  for (const c of sp) if (SEEN[c.id]) Object.assign(c, SEEN[c.id]);
  for (const c of sp) if (c.bb) { if (NAMED[c.id]) c.name = NAMED[c.id]; const n = shut(c.id); if (n) Object.assign(c, { cat: 'solid', kind: 'shaft', name: n }); }
  for(const c of sp) {
    if(D==='O'&&process.env.PLAIN_LOWER==='1'&&['O-u505','O-u536'].includes(c.id)){
      c.cat='solid'
      c.kind='insulation'
      c.name=c.id==='O-u505'?'refrigerated cargo divider':'No. 5 hatch lining'
    }
    if(c.kind==='exterior')c.cat='out'
    if(c.id==='A-u1'||c.name==='Second class promenade'||c.name==='Boat Deck')c.open=true
    // Deck planked by the hull: no plain floor to be seen between these X. The floor stays in the collision.
    // Aft of X 680 the A deck floor is also the roof of the rooms on B. Aft of X 780 the hull's poop front
    // closes off the space under the poop.
    // C-stair1, C-stair2 and C-stair11 are the plate's marks of the ladders to the poop and the forecastle.
    // They stand on the open well decks. C-stair19 and C-stair20 run out from under the forecastle (bulkhead X 125).
    c.planked={'C-u82':[-1e3,780],'C-375':[-1e3,780],'C-stair1':[-1e3,780],'C-stair2':[-1e3,780],'C-stair11':[-1e3,1e3],'C-stair19':[125,1e3],'C-stair20':[125,1e3],...(later&&{'A-u1':[-1e3,680],'C-40':[-1e3,1e3],'C-356':[647.3,1e3]})}[c.id]
      ||(later&&(c.name==='Second class promenade'||c.name==='Boat Deck')?[-1e3,1e3]:undefined)
    // PLAN-C draws only the dashed poop edge at X 775 across them: after well deck, not rooms.
    if(['C-u82','C-375','C-stair1','C-stair2','C-stair11'].includes(c.id))c.weather=true
    // Without the false partitions the usual spacing would leave one lamp for 57 ft.
    if(later&&c.id==='C-2'||c.id==='C-u252')c.lampGap=20
    if(D==='A' && ['A-s172','A-u2','A-u688','A-u43','A-stair4','A-stair5','A-stair7'].includes(c.id)) c.cat='other'
    if(D==='A'&&c.id==='A-u192'){c.kind='vent';c.cat='solid';c.name='Ventilator above the fan trunk'}
    if(D==='A'&&c.id==='A-u249') c.cat='stair'
    if(D==='A'&&c.id==='A-u48') c.name='First class smoking room'
  }
  // stairs that are built (flights.mjs): spaces they cover become stair ground, stair marks without a partner on the next deck become part of the floor
  const FT0 = foot(D), below = Object.keys(UPK).find(k => UPK[k] === D), FT1 = below ? foot(below) : [], FEET = [...FT0, ...FT1], over = (b, q) => Math.max(0, Math.min(b[1], q[1]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[2], q[2]));
  for (const c of sp) { if (!c.rings || c.cat === 'other' || c.cat === 'void' || c.kind === 'lift' || c.kind === 'casing') continue; const cover = Math.max(0, ...FEET.map(q => over(c.bb, q))) / ((c.bb[1] - c.bb[0]) * (c.bb[3] - c.bb[2]) || 1); if (c.cat === 'stair' && cover < .3) { c.cat = 'room'; c.kind = 'passage'; c.name = 'stair mark on the plan, no stair built'; c.loose = true; } else if (cover > .5 && c.kind !== 'passage' && (c.cat !== 'solid' || c.kind === 'scrap')) { c.cat = 'stair'; c.kind = 'stair'; } }
  // closets: a closed scrap of the size of a WC next to a lavatory, bath or cabin becomes a small room, all other scraps stay solid
  const nb = new Map(); const add = (a, b, s) => { if (!nb.has(a)) nb.set(a, new Map()); const m = nb.get(a); if (!m.has(b)) m.set(b, []); m.get(b).push(s); }; for (const s of segs) if (s.l !== s.r) { add(s.l, s.r, s); add(s.r, s.l, s); }
  const len = s => Math.hypot(pts[s.p][0] - pts[s.q][0], pts[s.p][1] - pts[s.q][1]);
  for (const r of sp) if (r.kind === 'scrap' && r.cat === 'solid' && !['D-s301','D-s370','G-s203','T-s193'].includes(r.id)) { const w = Math.min(r.bb[1] - r.bb[0], r.bb[3] - r.bb[2]), near = [...(nb.get(r.i) || new Map()).keys()].map(k => sp[k]), wet = near.some(n => /lavat|wc|bath|wash|passage and|toilet/i.test(n.name + n.kind) || (n.kind === 'scrap' && n.A > 7)); const lg = Math.max(r.bb[1] - r.bb[0], r.bb[3] - r.bb[2]); if ((w >= 2.4 || (w >= 1.95 && lg > 5 && lg < 8 && near.some(n => /lavat|wc|bath/i.test(n.name + n.kind) || n.kind === 'scrap'))) && r.A >= 7.5 && r.A / ((r.bb[1] - r.bb[0]) * (r.bb[3] - r.bb[2])) > .6 && (wet || r.A > 14)) { r.cat = 'room'; r.kind = r.A < 24 && wet ? 'wc' : 'closet'; r.name = r.kind === 'wc' ? 'WC' : 'closet, use not read on the plan'; r.guess = true; } }
  if(D==='F'&&!shut('F-s457'))Object.assign(sp.find(r=>r.id==='F-s457'),{cat:'room',kind:'closet',name:'Middle compartment beside locker F-141, use unknown',note:'PLAN-F x 5850..5875 y 434..463. The compartment is drawn. Door and use are inferred.'})
  // the space between the two lines of a double wall is no room
  for (const r of sp) if (r.cat === 'room' && r.rings) { let P = 0; for (const q of r.rings) for (let k = 0; k < q.length; k++) { const u = pts[q[k]], v = pts[q[(k + 1) % q.length]]; P += Math.hypot(u[0] - v[0], u[1] - v[1]); } if (2 * r.A / P < 1.3) { r.cat = 'solid'; r.kind = 'scrap'; } }
  for (const r of sp) if (r.cat === 'room' && Math.min(r.bb[1] - r.bb[0], r.bb[3] - r.bb[2]) < 1.95) { r.cat = 'solid'; r.kind = 'scrap'; }
  // ---- wall or open?
  // a passage that runs on through a bulkhead needs a doorway there. Where no passage does, the hull's own watertight doors count
  const bhDoors = [], hullLater = []; const want = (x, lo, hi, s) => { const w = Math.min(4, hi - lo - .3), c = (lo + hi) / 2; bhDoors.push({ x, y0: c - w / 2, y1: c + w / 2 }); if (s) { const a = pts[s.p], b = pts[s.q], t = (c - a[1]) / (b[1] - a[1]) * Math.hypot(b[0] - a[0], b[1] - a[1]); s.ops.push({ t0: t - w / 2, t1: t + w / 2, kind: 'watertight' }); } };
  const isUpper = ['BOAT', 'A', 'B'].includes(D); let bhSegs = 0;
  for (const s of segs) { const a = pts[s.p], b = pts[s.q], L = sp[s.l], R = sp[s.r]; s.len = len(s); s.type = 'wall'; if (openLine(D, L.id, R.id, a, b)) { s.type = 'none'; continue; } const atShell = p => Math.abs(p[1]) > hb(p[0], fz(p[0]) + 3) - 3.2 || p[0] > 838 || p[0] < 9;
    if (L.cat === 'out' || R.cat === 'out') { s.type = L.open || R.open || D==='B' ? 'none' : !isUpper && !(D === 'T') && atShell(a) && atShell(b) ? 'shell' : D === 'T' && atShell(a) && atShell(b) ? 'shell' : 'outer'; }
    else if (s.bh) { s.type = 'bulkhead'; const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]), way = r => r.cat === 'room' && (r.kind === 'passage' || /passage|entrance|road/i.test(r.name)); if (way(L) && way(R) && hi - lo > 2.2) want(s.bh.x, lo, hi, s); else hullLater.push(s); bhSegs++; }
    else if (/^store$/.test(L.name) && /^store$/.test(R.name) && a[0] < 40 && b[0] < 40) s.type = 'none'; // the chain line of the ship's axis is no wall
    else if (['solid', 'void'].includes(L.cat) && ['solid', 'void'].includes(R.cat)) s.type = L.kind === 'tank' || R.kind === 'tank' ? 'none' : 'none'; else if (L.cat === 'other' && R.cat === 'other') s.type = 'none';
    else for (const [g0, g1] of s.g) { if (['solid', 'other', 'void'].includes(L.cat) || ['solid', 'other', 'void'].includes(R.cat)) continue; const t0 = g0 * s.len, t1 = g1 * s.len; if (t1 - t0 > 1.7) s.ops.push({ t0, t1, kind: 'gap' }); } }
  for (const h of BH) for (const r of sp) if (r.cat === 'room' && r.rings && r.bb[0] < h.x - 1.5 && r.bb[1] > h.x + 1.5) { const c = []; for (const q of r.rings) for (let k = 0; k < q.length; k++) { const a = pts[q[k]], b = pts[q[(k + 1) % q.length]]; if ((a[0] > h.x) !== (b[0] > h.x)) c.push(a[1] + (b[1] - a[1]) * (h.x - a[0]) / (b[0] - a[0])); } c.sort((a, b) => a - b); for (let k = 0; k + 1 < c.length; k += 2) { const lo = Math.max(c[k], h.y0), hi = Math.min(c[k + 1], h.y1); if (hi - lo <= 2.2) continue;
      // the doorway goes where a person can pass straight through: no wall within 2 ft before or behind it
      const free = y => !segs.some(s => { if (s.bh || s.g.some(g => g[0] < .02 && g[1] > .98)) return false; const a = pts[s.p], b = pts[s.q]; if (Math.abs(a[1] - b[1]) < .4) return Math.abs(a[1] - y) < .15 && Math.max(a[0], b[0]) > h.x - 2 && Math.min(a[0], b[0]) < h.x + 2; if ((a[1] > y) === (b[1] > y)) return false; const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); return Math.abs(x - h.x) < 2; }); const runs = []; let r0 = null; for (let y = lo + .05; y <= hi + .1; y += .1) { const f = y < hi && free(y); if (f && r0 === null) r0 = y; if (!f && r0 !== null) { if (y - r0 > 2.2) runs.push([r0, y]); r0 = null; } } const had = (u, v) => bhDoors.some(d => Math.abs(d.x - h.x) < .1 && d.y0 < v - 1 && d.y1 > u + 1); if (had(lo, hi)) continue; const v = q => Math.min(4, q[1] - q[0]) - Math.abs(q[0] + q[1]) * .02, q = runs.sort((a, b) => v(b) - v(a))[0] || [lo, hi]; want(h.x, q[0], q[1]); } }
  for (const s of hullLater) for (const o of D === 'T' ? WTD.map(w => ({ kind: 'watertight door', deck: key, x_ft: w[0], y_ft: [w[1], w[1]], id: 'plate' })) : OP) if (o.kind === 'watertight door' && o.deck === key && Math.abs(o.x_ft - s.bh.x) < 3.5) { const a = pts[s.p], b = pts[s.q], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]), c = (o.y_ft[0] + o.y_ft[1]) / 2; if (c < lo + .5 || c > hi - .5 || !['room', 'stair'].includes(sp[s.l].cat) || !['room', 'stair'].includes(sp[s.r].cat)) continue; if (bhDoors.some(d => Math.abs(d.x - s.bh.x) < 1 && (D === 'T' ? c >= d.y0 && c <= d.y1 : Math.sign(d.y0 + d.y1) === Math.sign(c)))) continue; const w = Math.min(3.5, hi - lo - .3), m = Math.min(hi - w / 2 - .1, Math.max(lo + w / 2 + .1, c)); if (w > 2) { want(s.bh.x, m - w / 2 - .15, m + w / 2 + .15, s); bhDoors.at(-1).hull = o.id; } }
  for (const [x, y, w] of BHMARK[D] || []) for (const s of hullLater) { const a = pts[s.p], b = pts[s.q]; if (Math.abs(s.bh.x - x) < 1 && Math.min(a[1], b[1]) < y - w / 2 && Math.max(a[1], b[1]) > y + w / 2) want(s.bh.x, y - w / 2 - .15, y + w / 2 + .15, s); }
  if (D === 'T') for (const [x, y] of WTD) for (const s of segs) if (s.type === 'wall') { const a = pts[s.p], b = pts[s.q]; if (Math.abs((a[0] + b[0]) / 2 - x) > 1.5 || Math.min(a[1], b[1]) > y - .5 || Math.max(a[1], b[1]) < y + .5 || Math.abs(a[1] - b[1]) < 4.2) continue; const t = Math.min(s.len - 2.1, Math.max(2.1, (y - a[1]) / (b[1] - a[1]) * s.len)); s.ops.push({ t0: t - 2, t1: t + 2, kind: 'watertight' }); }
  for (const [x, y, w] of WAY[D] || []) for (const s of segs) { const a = pts[s.p], b = pts[s.q], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); if (Math.abs(a[0] - x) < 1 && Math.abs(b[0] - x) < 1 && lo < y - w / 2 && hi > y + w / 2) { const t = Math.abs(y - a[1]); s.ops.push({ t0: t - w / 2, t1: t + w / 2, kind: 'gap' }); } }
  for (const s of segs) { const a = pts[s.p], b = pts[s.q]; if (inClear((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5)) { s.type = 'none'; s.ops = []; } }
  // stairs stand open towards passages, lobbies and large rooms. Walls that cross a stair are left out over its width
  const openTo = o => o.cat === 'stair' || o.loose || (o.cat === 'room' && (o.kind === 'passage' || o.A > 300 || /passage|lobby|entrance|road/i.test(o.name)));
  for (const s of segs) if (s.type === 'wall') { const L = sp[s.l], R = sp[s.r]; if ((L.cat === 'stair' && openTo(R)) || (R.cat === 'stair' && openTo(L)) || (L.loose && R.cat === 'room') || (R.loose && L.cat === 'room')) { s.type = 'open'; s.ops = []; } }
  for (const s of segs) if (s.type === 'wall' && s.len > .05) for (const q of [...FEET, ...fronts(D)]) { if (q.length > 4 && (Math.abs(pts[s.p][q[4]] - pts[s.q][q[4]]) > .4 * s.len || [s.l, s.r].some(i => ['out', 'other', 'void'].includes(sp[i].cat) || (sp[i].cat === 'solid' && sp[i].kind !== 'scrap')))) continue; const e = q.length > 4 ? 0 : .15; const a = pts[s.p], b = pts[s.q]; let t0 = 0, t1 = 1; for (const [k, lo, hi] of [[0, q[0] + e, q[1] - e], [1, q[2] + e, q[3] - e]]) { const d = b[k] - a[k]; if (Math.abs(d) < 1e-6) { if (a[k] < lo || a[k] > hi) t1 = -1; } else { let u = (lo - a[k]) / d, v = (hi - a[k]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } } if ((t1 - t0) * s.len > .05) { if (t0 * s.len < .8) t0 = 0; if ((1 - t1) * s.len < .8) t1 = 1; s.ops = s.ops.filter(o => o.t1 < t0 * s.len || o.t0 > t1 * s.len); s.ops.push({ t0: t0 * s.len, t1: t1 * s.len, kind: 'gap', full: 1 }); } }
  // Exterior openings supplied by super.mjs. Use measured thresholds in the grid.
  if(D==='BOAT') for(const s of segs) if([s.l,s.r].some(i=>sp[i].open)&&s.type==='wall'){
    const a=pts[s.p],b=pts[s.q],axis=a[0]===b[0]?1:0
    s.skin=true
    for(const [x,y,w] of [[214.1,-13,2.5],[214.1,13,2.5],[261.5,23.2,2.6],[264.5,-23.2,2.6],[344.05,28.6,2.1],[484.5,-14.6,2.5],[488.5,18.65,2.5],[529,-22.8,2.5],[534.5,22.5,2.5],[658.4,9.8,3],[658.4,-10.3,3]]){
      const p=[x,y],t=p[axis]-a[axis]
      if(Math.abs(p[1-axis]-a[1-axis])<.01&&t>=w/2-.11&&t<=s.len-w/2+.11)s.ops.push({t0:Math.max(0,t-w/2),t1:Math.min(s.len,t+w/2),kind:'gap'})
    }
  }
  if(D==='C'){
    // PLAN-C and Shipbuilder figs. 129 and 130. Hull builds the cranes and winches.
    const drum=i=>['C-45','C-46','C-378','C-379','C-u770','C-u1069'].includes(sp[i].id)
    for(const r of sp)if(drum(r.i)){r.cat='solid';r.kind='machinery';r.name=r.id.startsWith('C-u')?'3 ton electric winch':'Electric crane drum';r.by=Number(r.bb[0])<200?'hull-S1-C':'hull-S6-C'}
    for(const s of segs)if(drum(s.l)||drum(s.r)){s.type='none';s.ops=[]}
  }
  if(D==='C'){
    const s=segs.find(s=>Math.abs(pts[s.p][0]-287.438)<.01&&pts[s.p][1]<-23&&pts[s.q][1]>23)
    if(!s)throw Error('Missing C forward landing wall')
    s.ops=[[-22.95,-18.55],[18.55,22.95]].map(([a,b])=>({kind:'gap',t0:a-pts[s.p][1],t1:b-pts[s.p][1]}))
    const face=skins.find(s=>Math.abs(s.a[0]-290.37)<.01&&s.len>47)
    face.ops=[[18.55,22.95],[-22.95,-18.55]].map(([a,b])=>[face.a[1]-b,face.a[1]-a,6.6])
  }
  if(D==='A'){
    // PLAN-A door marks at the two lobby returns. The additional stair
    // lining turns through the jambs. Carry both cuts around its corner.
    for(const f of skins){
      const x=Math.min(f.a[0],f.b[0]),y=Math.min(Math.abs(f.a[1]),Math.abs(f.b[1]))
      if(Math.abs(x-296.42)>.01)continue
      if(Math.abs(y-19.53)<.01){
        const w=(f.a[1]>0?296.81:296.98)-x
        f.ops=[f.a[0]<f.b[0]?[0,w,6.6]:[f.len-w,f.len,6.6]]
      }else if(Math.abs(y-15.53)<.01&&Math.abs(f.len-4)<.01)f.ops=[[0,f.len,6.6]]
    }
  }
  // ---- doors drawn on the plan
  const pip = (r, x, y) => { let c = false; if (r.rings) for (const q of r.rings) for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = pts[q[i]], b = pts[q[j]]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }, ends = ENDS.filter(e => e.D === D).map(e => ({ ...e, sp: sp.find(r => r.i && r.cat !== 'out' && r.rings && pip(r, ...e.p))?.i })), lobby = new Set(ends.map(e => e.sp).filter(Boolean)); for (const i of lobby) if (sp[i].cat === 'solid' && sp[i].kind === 'scrap') { sp[i].cat = 'room'; sp[i].kind = 'lobby'; sp[i].name = 'stair lobby'; sp[i].guess = true; }
  const walk = c => c.cat === 'room' || c.cat === 'stair', doors = []; const bySeg = new Map(segs.map(s => [s.k + '/' + s.s, s])); let ignored = 0;
  const place = (s, t, w, hinge, into, conf, why) => { // t: middle of the opening in ft along the line
    // PLAN-G shows a door between the two spaces at the stair foot,
    // with an unbroken wall against the third class open berths.
    if(D==='G'&&s.p===250&&s.q===254&&conf==='D')return null
    if(D==='C'&&s.p===827&&s.q===980)return null // PLAN-C continuous forward plating
    w = w < 2.35 ? 2.25 : w < 2.85 ? 2.5 : 3; if (s.len < w + .35) w = 2.25; if (s.len < w + .3) w = 2; if (s.len < w + .28) return null; const m = .14; t = Math.min(s.len - w / 2 - m, Math.max(w / 2 + m, t)); let t0 = t - w / 2, t1 = t + w / 2; if (s.ops.some(o => t1 > o.t0 - .3 && t0 < o.t1 + .3)) return null;
    const o = { t0, t1, kind: 'door', w, hinge, into, conf, why }; s.ops.push(o); doors.push({ s, o }); return o; };
  if(D==='G'&&process.env.PLAIN_LOWER==='1'){
    // PLAN-G at 10 px/ft. Door arcs on the port machinery platform.
    // The paint store and brine tank room both open onto the oil tank flat.
    for(const [p,q,t,hinge] of [[22,5,1.9,0],[14,15,3.55,0]]){
      const s=segs.find(s=>s.p===p&&s.q===q)
      if(!s||!place(s,t,2.25,hinge,s.r,'B','PLAN-G port platform door mark. Width and hinge inferred.'))throw Error('Missing platform doorway '+p)
    }
    // The engineers' store has a splayed opening only 2.06 ft long.
    const s=segs.find(s=>s.p===3&&s.q===4)
    if(!s||s.len<2)throw Error('Store doorway')
    const o={kind:'door',t0:0,t1:s.len,w:s.len,hinge:0,into:s.r,conf:'B',why:'PLAN-G door mark across the splayed corner. Width follows the two wall ends.'}
    s.ops.push(o);doors.push({s,o})
  }
  const wide = s => Math.max(0, ...s.ops.filter(o => o.kind === 'gap').map(o => o.t1 - o.t0));
  const marks = T.doors.map(d => ({ d, s: bySeg.get(d.arc + '/' + d.seg) })).filter(m => m.s); for (const { d, s } of marks) { const L = sp[s.l], R = sp[s.r]; if (s.type !== 'wall' || !walk(L) || !walk(R)) { ignored++; continue; } if ((Math.min(L.A, R.A) < 24 && !lobby.has(s.l) && !lobby.has(s.r)) || L.cat === 'stair' || R.cat === 'stair') { ignored++; continue; } const into = names[s.l].id === d.into ? s.l : names[s.r].id === d.into ? s.r : (L.A < R.A ? s.l : s.r); if (!place(s, d.t * s.len, Math.min(3, d.w + .3), d.hinge, into, D==='B'?'D':'B', D==='B'?'BEV door centre, swing and leaf inferred':'door mark on the 1911 plan')) ignored++; }
  if(D==='C'){
    const s=segs.find(s=>s.p===492&&s.q===491)
    place(s,3*s.len/5.05,2.25,0,s.r,'D','PLAN-C port entrance at Y -11.5. Width and swing inferred from the opposite door')
  }
  // doors through the thick walls of the cold stores: an opening in both lines, the leaf in the outer one
  const portals = []; for (const [id, ax, c, sd] of THICK[D] || []) { const r = sp.find(q => q.id === id), hit = []; if (!r) { console.error('no space', id); continue; } for (const s of segs) if (['wall', 'none', 'outer'].includes(s.type)) { const a = pts[s.p], b = pts[s.q], o = 1 - ax; if ((a[o] > c) === (b[o] > c)) continue; const t = (c - a[o]) / (b[o] - a[o]), v = a[ax] + (b[ax] - a[ax]) * t; if (v > r.bb[2 * ax] - 5 && v < r.bb[2 * ax + 1] + 5) hit.push({ s, t, v }); }
    let best = null; for (const h of hit) if (h.s.l === r.i || h.s.r === r.i) for (const g of hit) if (g !== h && (g.v - h.v) * sd > 0 && Math.abs(g.v - h.v) < 5 && [g.s.l, g.s.r].some(i => walk(sp[i]) && i !== r.i) && ![g.s.l, g.s.r].includes(r.i)) { const d = Math.abs(g.v - h.v); if (!best || d < best.d) best = { d, h, g }; }
    if (!best) { console.error('no way through the wall of', id, hit.map(h => sp[h.s.l].id + '|' + sp[h.s.r].id + '@' + h.v.toFixed(1)).join(' ')); continue; } const { h, g } = best, n = [g.s.l, g.s.r].find(i => walk(sp[i])), inner = { t0: h.t * h.s.len - 1.5, t1: h.t * h.s.len + 1.5, kind: 'gap' }; h.s.ops.push(inner); if (g.s.type === 'none') g.s.type = 'wall'; place(g.s, g.t * g.s.len, 3, 0, ax ? n : r.i, 'B', 'door mark on the 1911 plan'); const lo = Math.min(h.v, g.v), hi = Math.max(h.v, g.v); portals.push({ a: r.i, b: n, r: ax ? [c - 1.5, c + 1.5, lo, hi] : [lo, hi, c - 1.5, c + 1.5], ax }); }
  // ---- every space must be reachable
  const link = () => { const g = sp.map(() => []); for (const s of segs) if (s.type === 'open' || s.ops.length) { g[s.l].push([s.r, s]); g[s.r].push([s.l, s]); } for (const q of portals) { g[q.a].push([q.b]); g[q.b].push([q.a]); } return g; };
  const seeds = opt.seeds?.(sp) || (() => { const p = sp.filter(r => r.cat === 'room' && r.kind === 'passage').sort((a, b) => b.A - a.A); return [p[0] || sp.filter(r => r.cat === 'room').sort((a, b) => b.A - a.A)[0], ...ends.map(e => sp[e.sp]).filter(r => (r?.cat === 'room' && r.A > 60) || (r?.cat === 'stair' && 'FGOT'.includes(D)))].filter(Boolean).map(r => r.i); })();
  // The detailed landing connects both C corridors. Do not invent a
  // crosswall door to reach the forward corridor during door inference.
  if(D==='C')seeds.push(sp.find(r=>r.id==='C-u44').i)
  const flood = from => { const g = link(), seen = new Set(from), q = [...from]; while (q.length) for (const [n] of g[q.pop()]) if (!seen.has(n) && walk(sp[n])) { seen.add(n); q.push(n); } return seen; };
  let seen = flood(seeds), added = []; for (let guard = 0; guard < 900; guard++) { let best = null; for (const r of sp) if (walk(r) && !seen.has(r.i)) for (const [n, ss] of nb.get(r.i) || []) if (seen.has(n) && walk(sp[n])) for (const s of ss) { if (D==='B' && [r.name,sp[n].name].some(q=>q.startsWith('Sitting room B')) && pts[s.p][0]<341 && pts[s.q][0]<341) continue; if (D==='C'&&[s.l,s.r].some(i=>sp[i].id==='C-40')&&[s.l,s.r].some(i=>/^C-5[0-7]$/.test(sp[i].id)))continue; if (s.skin || s.type !== 'wall' || s.len < 2.3 || noDoor(D, pts[s.p], pts[s.q])) continue; const o = sp[n], pass = o.kind === 'passage' || /passage|lobby|entrance|lavat|corridor/i.test(o.name); const v = (pass ? 100 : o.cat === 'stair' ? 40 : 0) + Math.min(s.len, 8) + (r.A > 60 ? 6 : 0) + (r.kind === 'passage' ? 30 : 0) - (['cabin', 'bath', 'wc'].includes(o.kind) ? 60 : 0) + (o.kind === 'cabin' && /bath|wc/.test(r.kind) ? 45 : 0); if (!best || v > best.v) best = { v, r, n, s }; }
    if (!best) break; const { r, n, s } = best, a = pts[s.p], inner = Math.min(s.len / 2, 1.75), o = place(s, r.A < 60 ? s.len / 2 : inner, r.kind === 'wc' || r.kind === 'closet' ? 2.25 : 2.5, 0, r.i, 'D', 'no door mark on the plan, placed towards the nearest passage'); if (!o) { s.type = s.type === 'wall' ? 'wall ' : s.type; continue; } added.push(r.id); seen = flood([...seen]); }
  for (const s of segs) if (s.type === 'wall ') s.type = 'wall';
  // doors that src/plain/repair.mjs moved or turned, because they could not be used where the first guess put them
  if (!opt.raw && !opt.nofix && existsSync(`${ROOT}parts/plain/doorfix-${D}.json`)) for (const f of J(`parts/plain/doorfix-${D}.json`)) { const s = bySeg.get(f.arc + '/' + f.seg); if (!s) continue; if (f.old) { const a = bySeg.get(f.old[0] + '/' + f.old[1]), i = a ? a.ops.findIndex(o => o.kind === 'door' && Math.abs((o.t0 + o.t1) / 2 - f.old[2]) < .3) : -1; if (i < 0) continue; const o = a.ops[i]; a.ops.splice(i, 1); doors.splice(doors.findIndex(d => d.o === o), 1); } const o = { t0: f.t - f.w / 2, t1: f.t + f.w / 2, kind: 'door', w: f.w, hinge: f.hinge, into: f.into === 'l' ? s.l : s.r, conf: f.conf, why: f.why }; s.ops.push(o); doors.push({ s, o }); }
  // a partition across a passage that is known on both sides needs a door, or the passage would end there
  { const way = r => r.cat === 'room' && r.kind === 'passage', done = new Set(); for (const s of segs) if (!s.skin && s.type === 'wall' && way(sp[s.l]) && way(sp[s.r]) && s.l !== s.r && s.len > 2.6 && s.len < 14 && !s.ops.length) { const a = pts[s.p], b = pts[s.q], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]) / s.len, (b[0] - a[0]) / s.len], clear = [3.5, -3.5].every(d => pip(d > 0 ? sp[s.l] : sp[s.r], m[0] + n[0] * d, m[1] + n[1] * d) || pip(d > 0 ? sp[s.r] : sp[s.l], m[0] + n[0] * d, m[1] + n[1] * d)); if (clear && place(s, s.len / 2, 3, 0, s.l, 'D', 'the plan shows a partition across the passage')) done.add(s.k); } }
  // A second inferred leaf looking into a well or a detailed hall has no
  // supporting floor 0.6 m beyond its sill. Keep the entrance on the other wall.
  const blind={D:[['D-12',99.82,5.74],['D-288',838.71,-16.72],['D-261',791.55,33.42]],G:[['G-u515',637.3,-2.53]],A:[['A-u309',289.2,-1.2],['A-51',289.2,-5.5],['A-112',557.2,-9.9],['A-103',542.5,-5],['A-104',542.5,1]],E:[['E-15',98.6,-9.1],['E-u1882',137.8,32.5]]}
  for(const [id,x,y] of blind[D]||[])for(const {s,o} of doors.slice()){
    if(sp[o.into].id!==id||o.conf!=='D')continue
    const a=pts[s.p],b=pts[s.q],t=(o.hinge?o.t1:o.t0)/s.len
    if(Math.hypot(a[0]+t*(b[0]-a[0])-x,a[1]+t*(b[1]-a[1])-y)>.16)continue
    s.ops.splice(s.ops.indexOf(o),1)
    doors.splice(doors.findIndex(d=>d.o===o),1)
  }
  // PLAN-G: the store passage turns at the turbine casing. Only the return has a floor on both sides.
  if(D==='G'){
    const s=bySeg.get('257/0')
    place(s,2.1,2.25,0,s.r,'D','On the transverse return to the passage, clear of the turbine opening')
  }
  if(D==='A'){ const s=bySeg.get('133/2'); place(s,4,2.5,0,s.l,'D','Undocumented threshold on aft face, clear of the stairwell') }
  if(D==='A'){
    // The detailed corridor owns its frame. Figure 80 and corridor.js set DX.
    const s=bySeg.get('335/0')
    const o=s.ops.find(o=>o.kind==='door')
    if(!o)throw Error('missing reading room door')
    const t=394.25-pts[s.p][0]
    Object.assign(o,{t0:t-1.4,t1:t+1.4,w:2.8,conf:'D',why:'Matched to the reading room frame in adeck/corridor.js. Plate mark differs.'})
  }
  windowHoles(D, sp, segs, pts)
  if(D==='B'){
    for(const k of [561,681]){
      const s=bySeg.get(k+'/0')
      s.skin=true
      s.ops=[{t0:701.8-pts[s.p][0],t1:704.4-pts[s.p][0],kind:'gap'}]
      for(let j=doors.length-1;j>=0;j--)if(doors[j].s===s)doors.splice(j,1)
    }
  }
  if(lifts){
    clear.push([300.85,308.9,-10.05,10.05])
    for(const s of segs)if([s.l,s.r].some(i=>sp[i].id==='E-stair30')){
      s.type='none'
      s.ops=[]
    }
  }
  if(D==='C'&&!opt.raw){
    // PLAN-C, second class entrances. Two outward swings per side forward,
    // one per side aft. Hull super.mjs supplies the outside jambs.
    const promenade=sp.find(r=>r.id==='C-356').i,entrance=sp.find(r=>r.id==='C-362').i
    for(const [p,q,centres] of [[127,310,[715.1]],[1082,1083,[715.1]],[279,281,[654.8,662.7]],[292,294,[654.8,662.7]],[969,968,[654.8,662.7]]]){
      const s=segs.find(s=>s.p===p&&s.q===q)
      for(let i=doors.length-1;i>=0;i--)if(doors[i].s===s)doors.splice(i,1)
      s.ops=[]
      for(const x of centres){
        const t=Math.abs(pts[p][0]-x),w=2.65
        if(t<w/2||t+w/2>s.len)throw Error('C promenade opening outside its wall')
        const o={kind:p===292?'gap':'door',w,t0:t-w/2,t1:t+w/2,hinge:1,into:promenade,conf:'D',why:'PLAN-C swing. Centre and clear width fitted to the hull jambs.'}
        s.ops.push(o)
        if(p===292)portals.push({a:entrance,b:promenade,ax:1,r:[x-w/2,x+w/2,-30.55,-29.811]})
        else doors.push({s,o})
      }
    }
  }
  if(D==='D'&&process.env.PLAIN_SECOND==='1'){
    const saloon=sp.find(r=>r.id==='D-179')
    saloon.cat='other'
    saloon.by='ddeck-second'
    for(const s of segs)if([s.l,s.r].includes(saloon.i)){
      s.type='none';s.ops=[]
    }
    for(let i=doors.length-1;i>=0;i--){
      const {s}=doors[i]
      if([s.l,s.r].includes(saloon.i))doors.splice(i,1)
    }
  }
  if(!opt.raw){
    // Swing inferred doors away from the narrow passage and marked leaf.
    for(const {s,o} of doors)if(o.conf==='D'){
      // PLAN-F chain locker and PLAN-T bunker divisions have no door marks.
      // Keep the 2.5 ft leaf and move both jambs clear of the exported plating.
      if((process.env.PLAIN_SKIN==='1'||process.env.PLAIN_LATER==='1')&&((D==='F'&&s.p===566&&s.q===632)||
         (D==='T'&&((s.p===2&&s.q===38)||(s.p===25&&s.q===71))))){
        o.t0=2.5
        o.t1=o.t0+o.w
        o.why='PLAN-'+D+' has no door mark. Inferred opening moved 2 ft inboard to clear shell facets.'
      }
      if(process.env.PLAIN_LOWER==='1'&&D==='G'&&s.p===255&&s.q===253)o.into=s.r
      if(D==='D'&&s.p===804&&s.q===812){
        o.t0=.16
        o.t1=o.t0+o.w
        o.why='Unmarked WC leaf, shifted inboard to clear the revised hull section at X804.68.'
      }
      if(D==='F'&&s.p===731&&s.q===736){
        o.hinge=1
        o.why='Unmarked leaf, hinge on the inboard jamb to clear the shell through the swing.'
      }
      if(D==='D'&&s.p===179&&s.q===213){
        // The original guess put the hinge beyond the shell at Y -26.4.
        o.into=s.l
        o.t0=-23.75-pts[s.p][1]
        o.t1=o.t0+o.w
        o.why='Unmarked entrance on PLAN-D. Swing and position inferred clear of the shell at X823.1.'
      }
    }
  }
  if(D==='C'&&['1','join'].includes(process.env.PLAIN_POOP)){
    // PLAN-C and RMG G10784. Retain the starboard swing and close the
    // unsupported centreline passage between the two public rooms.
    const wall=segs.find(s=>s.p===731&&s.q===602)
    wall.ops=[]
    const port=segs.find(s=>s.p===494&&s.q===493)
    if(!place(port,port.len*(-11.6-pts[494][1])/(pts[493][1]-pts[494][1]),2.25,0,port.r,'B','PLAN-C port stair head'))
      throw Error('C port stair door does not fit')
  }
  if(D==='C'&&process.env.PLAIN_POOP==='join'){
    const reserved=new Set(['C-388','C-391','C-392','C-stair0'])
    for(const r of sp)if(reserved.has(r.id))r.cat='detailed'
    for(const s of segs)if([s.l,s.r].some(i=>reserved.has(sp[i].id))){
      if(s.type!=='shell')s.type='none'
      s.ops=[]
    }
    for(let i=doors.length-1;i>=0;i--)if(doors[i].s.type==='none')doors.splice(i,1)
  }
  if(D==='A')houseA(sp,segs,pts,doors,portals)
  if(D==='A'){
    // PLAN-A, X 197.5 to 216, both sides: the outline of the two outside flights
    // (B to A, A to Boat) is their strings and end risers, not a wall. The hull
    // builds the flights and their rails. The house side stays a wall.
    // A-u2 and A-u688 are the base rings of the two after electric cranes (PLAN-A, ELEC CRANE). The hull builds the cranes.
    const flight=new Set(['A-stair4','A-stair5','A-stair7','A-u2','A-u688'])
    for(const s of segs){
      const other=flight.has(sp[s.l].id)?sp[s.r]:flight.has(sp[s.r].id)?sp[s.l]:null
      if(other?.open){s.type='none';s.ops=[]}
    }
  }
  if(D==='A'&&process.env.PLAIN_STAIRS==='dog'){
    for(const s of segs)if([s.l,s.r].some(i=>sp[i].id==='A-112')){
      s.type='none'
      s.ops=[]
    }
  }
  if(D==='A'&&process.env.PLAIN_READING==='1'){
    // A-76 is the combined trace. The detailed owner supplies the screen,
    // bow and door. Retain the plain promenade and adjacent cabin faces.
    const r=sp.find(r=>r.id==='A-76')
    r.cat='other'
    r.by='adeck-reading'
    for(const s of segs)if([s.l,s.r].includes(r.i)){
      s.ops=[]
      if(s.p===358&&s.q===57||s.p===59&&s.q===57)s.type='none'
    }
    for(let i=doors.length-1;i>=0;i--)if([doors[i].s.l,doors[i].s.r].includes(r.i))doors.splice(i,1)
    clear.push([371.8,411.9,-28.3,-10],[387.3,411.9,-10,10.3])
    const radius=(8.55**2+3.35**2)/6.7
    for(let i=0;i<36;i++){
      const a=389.4+i*17.1/36,b=a+17.1/36
      const u=Math.max(a,Math.min(b,397.95))-397.95
      clear.push([a,b,-31.35+radius-Math.sqrt((radius+.3)**2-u*u),-28.3])
    }
  }
  if(D==='BOAT'){
    clear.push(...roofCuts())
    const gym=segs.find(s=>pts[s.p][0]===340.6&&pts[s.p][1]===10.6&&pts[s.q][1]===28.6)
    gym.ops.push({kind:'gap',t0:14,t1:16.4,height:6.6})
  }
  if(D==='D')for(const s of segs){
    if((s.p===14&&s.q===17)||(s.p===671&&s.q===685)){
      s.type='none'
      s.ops=[]
    }
  }
  seen=flood(seeds)
  const unreach = sp.filter(r => walk(r) && !seen.has(r.i));
  return { skins, portals, D, key, up, T, pts, names, sp, segs, doors, nb, seen, seeds, added, unreach, ignored, BH, bhDoors, ends, FEET, hb, fz, walk, clear, inClear };
}
if (process.argv[1]?.endsWith('rooms.mjs')) for (const D of process.argv.slice(2)) { const R = rooms(D), c = {}; for (const r of R.sp) c[r.cat] = (c[r.cat] || 0) + 1; const ty = {}; for (const s of R.segs) ty[s.type] = (ty[s.type] || 0) + 1; console.log(D, JSON.stringify(c), JSON.stringify(ty), 'doors', R.doors.length, 'of them D', R.added.length, 'marks ignored', R.ignored, 'unreachable', R.unreach.length, R.unreach.map(r => `${r.id} ${r.name.slice(0, 22)} ${Math.round(r.A)}`).slice(0, 25).join('; ')); const bad = R.sp.filter(r => r.rings && r.cat !== 'out' && R.names[r.i].area && Math.abs(r.A / R.names[r.i].area - 1) > .35 && r.A > 40); console.log('  area off:', bad.length, bad.slice(0, 8).map(r => r.id + ' ' + r.A.toFixed(0) + '/' + R.names[r.i].area.toFixed(0)).join(' ')); }
