// SPDX-License-Identifier: GPL-3.0-or-later
// The ship's skeleton: shell, decks, bulkheads, tank top, casings, all openings. Zone = section between bulkheads x one deck space.
import { readFileSync } from 'node:fs'; import { makeShip, FT, PLATE_DROP, pl } from '../lib/ship.js'; import { Mesh, panel, circle, columns, endRows } from '../lib/panel.js';
export const ROOT = new URL('../../', import.meta.url).pathname; const J = f => JSON.parse(readFileSync(ROOT + f));
export const S = makeShip(J('records/datum.json'), J('records/exterior-hull-offsets.json')), OP = J('records/openings.json').openings;
import { whiteOffset } from './paint.mjs';
// Odd multiples of twelve retain every one of the former half-step vertices.
export const SIDES = 36;
export const MID_STAIRS = [-18.2,22];
export const CREW_LADDERS = [-17].map(y => {
  const rungX=682.3, landingX=680.2; // Boat deck ends at 682: two photographs, r7
  const bottom=[rungX,y,S.deckZ('A',rungX,y)], top=[landingX,y,S.deckZ('boat',landingX,y)];
  return {bottom,top};
});
export const sidelightSides = o => Math.max(o.width_ft,o.height_ft) >= 2 ? 60 : SIDES;
export const whiteBreak = x => S.deckSide('C', x) + whiteOffset(x);
export const BX = [0, 93, 195, 306, 420, 516, 642, 759, 883], TIERS = ['T', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'boat'], UPOF = { T: 'G', G: 'F', F: 'E', E: 'D', D: 'C', C: 'B', B: 'A', A: 'boat' };
export const MATS = { 'shell black': { color: [.012, .012, .014], normal: 'laps.png', nscale: .5, rough: .5, double: true }, 'shell white': { color: [.78, .77, .73], normal: 'laps.png', nscale: .5, rough: .5, double: true }, 'yellow line': { color: [.62, .4, .09], normal: 'laps.png', nscale: .5, rough: .55, double: true }, 'bottom red': { color: [.17, .028, .02], normal: 'laps.png', nscale: .5, rough: .75, double: true }, 'deck plate': { color: [.16, .15, .14], rough: .8, metal: 0, double: true }, 'bulkhead paint': { color: [.62, .61, .57], rough: .7, double: true }, 'casing paint': { color: [.66, .65, .61], rough: .7, double: true }, 'tank top': { color: [.12, .11, .1], rough: .85, double: true } };
// the measured laps with rivets are ribbons in shellwork.mjs, so the plating under them is plain
for (const name of ['bottom red', 'shell black', 'shell white', 'yellow line']) { MATS['lap ' + name] = { ...MATS[name], nscale: .85 }; delete MATS[name].normal; }
const range = (a, b, s) => { const r = []; for (let x = a; x < b - .01; x += s) r.push(x); r.push(b); return r; }, sec = x => { for (let i = 0; i < 8; i++) if (x < BX[i + 1]) return i; return 7; };
const BOW = [0, 1, 2, 3.5, 5, 7.5, 10, 13, 16, 20, 25, 30], ST = [835, 839, 843, 847, 851.1, 855, 859, 863, 866.5, 870, 873, 875.5, 877.5, 879, 880.3, 881.3, 882.1, 882.6, 883];
const baseCuts = [...BOW, ...range(36, 300, 6), ...range(310, 560, 10), ...range(566, 829, 6), ...ST].filter((x, i, a) => i === 0 || x > a[i - 1] + .5), coarse = [0, 2, 5, 10, 16, 23, 30, ...range(42, 300, 14), ...range(330, 540, 35), ...range(560, 828, 16), 835, 843, 851.1, 859, 866, 873, 877.5, 880.3, 882, 883];
export const XG = t => t === 'T' ? 93 : 30;
export const realX = (t, x, z) => { const g = XG(t); if (x < g) { const s = S.stemX(z); return s + x * (g - s) / g; } if (x > 835) return 835 + (S.sternX(z) - 835) * (x - 835) / 48; return x; };
export const paramX = (t, x, z) => { const g = XG(t); if (x < g) { const s = S.stemX(z); return (x - s) * g / (g - s); } if (x > 835) return 835 + (x - 835) * 48 / (S.sternX(z) - 835); return x; };
export const lineZ = (d, t) => x => { let z = S.deckSide(d, x) - PLATE_DROP; for (let i = 0; i < 9; i++) z = S.deckSide(d, realX(t, x, z)) - PLATE_DROP; return z; };
// Opening for the centre screw, [z, x] round the oval. Plate III inner dashed line, form as on the Olympic stern photograph H1513
const AP = { x0: 836, x1: 848, z0: 3, z1: 24.2 };
export const APERTURE = Array.from({ length: 28 }, (_, i) => { const a = (i + .5) / 28 * 2 * Math.PI, p = v => Math.sign(v) * Math.abs(v) ** .74; return [(AP.z0 + AP.z1) / 2 + p(Math.sin(a)) * (AP.z1 - AP.z0) / 2, (AP.x0 + AP.x1) / 2 + p(Math.cos(a)) * (AP.x1 - AP.x0) / 2]; }), RED = 35;
// B deck side abreast the bridge: upright above the rail. The lines of the hull end there; carried on they would flare to 46.5 ft, while two photographs give 45.2 +-.5 at the deckhead (src/hull/checks/edges.mjs) and the midship section shows an upright plate
export const hullY = (x, z) => { if (x >= 177 && x < 306) z = Math.min(z, S.deckSide('B', x) + 3.6); const y = S.hb(x, z); return x > 850.99 && x < 851.01 && z < 60.01 ? .45 : x > 820 && z < 59.9 && x < 851.01 ? Math.max(y, .45) : y; };
export const log = { dropped: [], notes: [] };
const src = { shell: 'records/exterior-hull-offsets.json (offsets from the published body plan) and Shipbuilder 1911 Plate III for stem and counter', deck: 'records/datum.json; extents from Shipbuilder 1911 Plates IV to VIII', bh: 'records/datum.json bulkheads', cas: 'records/partitions.json, Shipbuilder 1911 plans' };
// ---- shell, one deck space, one side
const FIXZ = [.25, .5, .75, 1, 1.6, 2.4, 3, 3.5, 4, 4.5, 5, 6, 6.5, 7, 8, 9, 10, 12, 14, 18, 22, 25.5];
const RAIL = x => S.deckSide('C', x) + 4;
// Top of the plating where a tier is only a bulwark. The corners next to the full height plating are rounded, as on Plate III and the starboard bow photograph
const quart = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.sqrt(1 - u * u);
// C07. The upper end is 723.3 on Stuart and 722.3 on Cobh relative
// to the last C light. Starboard C, +/-1 ft. Run and port reflection D.
// Keep the B extension and centre entrance independent of this turn.
const AFTER_WELL = 722.6;
const CORNER = { C: [[125, -1.8], [177, .8], [AFTER_WELL, -5], [775.5, 5.5]], B: [[212, 8.5], [650, -6.5]] };
export const railZ = (t, x) => { const lo = S.deckSide(t, x) + (t === 'C' ? 4 : 3.6), top = S.deckSide(UPOF[t], x) - PLATE_DROP; let k = 0; for (const [c, r] of CORNER[t]) { const u = 1 - (c - x) / r; if (u >= 0 && u <= 1.0001) k = Math.max(k, quart(u)); else if (r > 0 && x > c && x < c + 2) k = 1; } return lo + (top - lo) * k; };
// r8: the large B corners step by equal angles. The old six stations lost two to the .25 ft rule of panel() and drew
// the curve with four chords. Light and collision use a subset of the full stations.
const cornerCuts = (t, a, b, lod) => CORNER[t].flatMap(([c, r]) => t === 'B' ? (n => Array.from({ length: n }, (_, i) => +(c - r * (1 - Math.sin(i / n * Math.PI / 2))).toFixed(5)))(lod === 'full' ? 12 : lod === 'light' ? 6 : 3) : [1, .7, .45, .25, .1, .02].map(u => c - r * u)).filter(x => x > a && x < b);
function sheet(t, sx, side, lod, xr) {          // everything panel() needs for one piece of shell
  const sg = side === 'port' ? -1 : 1, up = UPOF[t], full = lod === 'full', lo = t === 'T' ? () => 0 : lineZ(t, t), top = lineZ(up, t);
  let [a, b] = [BX[sx], BX[sx + 1]]; if (xr) { a = Math.max(a, xr[0]); b = Math.min(b, xr[1]); } if (b - a < .1) return null;
  const rail = xr && xr[2] === 'rail', hi = rail ? x => railZ(t, x) : top, H = [], paint = x => whiteBreak(realX(t, x, whiteBreak(x)));
  if (lod !== 'coll') for (const o of OP) { if (o.owner !== 'hull' || o.side !== side || o.deck !== (t === 'T' ? 'orlop' : t) || !o.width_ft) continue; const X = o.x_ft, Z = o.z_ft, w = (o.along_ft || o.width_ft) / 2, h = (o.rise_ft || o.height_ft) / 2, sk = o.skew || 0, k = o.shape === 'rect' ? .03 : ['light-starboard-D-175','light-starboard-E-138','light-port-E-132','light-starboard-poop-97','light-port-poopC-16'].includes(o.id) ? .24 : .16;
    const loop = (o.shape === 'rect' ? [[X - w, Z - h], [X + w, Z - h], [X + w, Z + h], [X - w, Z + h]] : circle(X, Z, w, sidelightSides(o), h)).map(([x, z]) => [paramX(t, x + sk * (z - Z), z), z]), px = loop.map(p => p[0]); H.push({ x0: Math.floor((Math.min(...px) - o.width_ft / 2 * k) * 100) / 100, x1: Math.ceil((Math.max(...px) + o.width_ft / 2 * k) * 100) / 100, b0: Z - h * (1 + k), b1: Z + h * (1 + k), id: o.id, loop }); }
  for(const o of OP){
    if(!o.xyz_ft || o.x_ft<a || o.x_ft>b || (o.side!==side && o.side!=='centre'))continue;
    if((o.kind==='hawse'||o.kind==='mooring pipe') && (o.deck===t || o.deck===up)){
      // The C or D plate intersects each pipe. Cut the same outline into
      // both sheets, with an explicit vertex where it meets the plate.
      const centre=o.side==='centre', mid=lineZ(o.deck,t);
      const arc=o.xyz_ft.filter(p=>!centre||sg*p[1]>=0).map(([x,y,z])=>[y===0?0:+paramX(t,x,z).toFixed(5),z]);
      const edges=arc.map((p,i)=>[p,arc[(i+1)%arc.length]]).filter(([a,b])=>a[0]!==b[0]);
      const xs=arc.map(p=>p[0]);
      for(const [[a,u],[b,v]] of edges){
        if((mid(a)-u)*(mid(b)-v)>=0)continue;
        let l=0,r=1;for(let i=0;i<32;i++){const m=(l+r)/2;if((mid(a+m*(b-a))-u-m*(v-u))*(mid(a)-u)>0)l=m;else r=m}
        xs.push(+(a+(l+r)/2*(b-a)).toFixed(5));
      }
      const x0=Math.min(...xs),x1=Math.max(...xs);
      const section=x=>edges.filter(([[a],[b]])=>(x-a)*(x-b)<=0).map(([[a,u],[b,v]])=>u+(x-a)*(v-u)/(b-a));
      H.push({id:o.id,x0,x1,xs,f0:x=>Math.min(...section(x)),f1:x=>Math.max(...section(x))});
    }else if(o.kind==='freeing port' && full && o.deck===t){
      const loop=o.xyz_ft.map(([x,y,z])=>[paramX(t,x,z),z]),xx=loop.map(p=>p[0]),zz=loop.map(p=>p[1]);
      H.push({id:o.id,x0:Math.min(...xx)-.04,x1:Math.max(...xx)+.04,b0:Math.min(...zz)-.04,b1:Math.max(...zz)+.04,loop});
    }
  }
  if (t === 'T' && sx === 7) { const loop = APERTURE.map(([z, x]) => [paramX(t, x, z), z]), px = loop.map(p => p[0]); H.push({ x0: Math.min(...px) - .9, x1: Math.max(...px) + .9, b0: AP.z0 - .5, b1: AP.z1 + .5, id: 'aperture', loop }); }
  const move = v => { const h = H.find(h => h.x0 < v && h.x1 > v); return h && v > 1 && v < 880 ? (h.x1 + .3) : v; }; a = move(a); b = move(b);
  // the light sheet takes its columns from the full one, so that a light zone fits beside a full one
  // The counter turns sharply above D. Follow the measured stations
  // on both coarse meshes. Keep the existing columns at mixed joins.
  const refine = t==='T' && sx>=5 && sx<=6 || 'GFED'.includes(t) && sx>=6 || t==='C' && lod==='coll' && (sx<=1 || sx===7);
  const sparse = refine ? baseCuts : coarse;
  let base = full ? baseCuts : sparse, F = null; if (lod === 'light') { F = sheet(t, sx, side, 'full', xr); const c = columns(F); base = [...new Set(sparse.map(x => c.reduce((p, q) => Math.abs(q - x) < Math.abs(p - x) ? q : p)).concat(t === 'T' ? [] : c.filter(x => Math.min(Math.abs(lo(x) - RED), Math.abs(top(x) - RED)) < .6)))].sort((p, q) => p - q); }
  // a column where a deck line meets the red paint line, so that no triangle carries a colour across it
  const cross = []; if (lod !== 'coll' && (t === 'T' || t === 'G' || t === 'F')) for (const g of [lo, top]) for (let x = a; x < b; x++) { const e = Math.min(b, x + 1); if ((g(x) - RED) * (g(e) - RED) < 0) { let p = x, q = e; for (let i = 0; i < 40; i++) { const m = (p + q) / 2; (g(m) - RED) * (g(p) - RED) > 0 ? p = m : q = m; } if (p > a + .05 && p < b - .05) cross.push(p); } }
  const cc = [...(rail ? cornerCuts(t, a, b, lod) : []), ...cross], cuts = [a, ...base.filter(x => x > a + .3 && x < b - .3 && !cc.some(c => Math.abs(c - x) < .5)), ...cc, b].sort((p, q) => p - q), fr = full || refine ? { T: [], C: [.72], B: [.5] }[t] || [.25, .5, .75] : t === 'C' && lod === 'light' ? [.72] : [.5];
  const rows = t === 'T' ? [...(full ? FIXZ : [.5, 1.6, 3.5, 5, 6.5, 10, 18, 22]).map(z => () => z), x => 25.5 + (top(x) - 25.5) * .5] : fr.map(f => x => lo(x) + (top(x) - lo(x)) * f);
  if (t === 'T' || t === 'G' || t === 'F') { const r = () => RED; r.must = true; rows.unshift(r); } if (t === 'D' && sx === 7) { rows.unshift(x => x < 759.01 ? -9 : 60); /* r9b: under the counter corner */ if (full || refine) rows.push(x => x < 759.01 ? -9 : S.poopPaintZ(x) - 8.7); } if (t === 'C') rows.unshift(paint, x => x < 125 || x > 782 ? paint(x) + .2 : RAIL(x), x => paint(x) - .875, x => (lo(x) + paint(x)) / 2); if (t === 'B') rows.unshift(x => S.deckSide('B', x) + 3.6);
  const mat = (x, z) => z < RED ? 'bottom red' : t === 'B' || (t === 'C' && z > paint(x)) ? 'shell white' : t === 'C' && z > paint(x) - .875 ? 'yellow line' : 'shell black';
  // The shorter forefoot diagonal cuts the measured worst bend from
  // 31.68 to 17.12 degrees. See parts/exterior-shell/diagonal.csv.
  const otherDiagonal = full && t==='T' && sx===0 ? (x,z)=>x>=23 && x<=40 && z>=4 && z<=8 : null;
  return { cuts, keep: rail && t === 'B' ? cornerCuts(t, a, b, lod) : [], lo, hi, rows, otherDiagonal, ends: F ? endRows(F) : (t === 'B' || t === 'C') && [a, b].map(x => rows.map(r => r(x))), holes: lod === 'light' ? H.filter(h => h.id === 'aperture'||h.id.startsWith('hawse-')||h.id.startsWith('lead-')) : H.filter(h => (h.x0 + h.x1) / 2 > a && (h.x0 + h.x1) / 2 < b), map: (x, z) => { const X = realX(t, x, z); return [X, sg * hullY(X, z), z]; }, mat, flip: side !== 'port', nx: [0, 883], uv: (x, z, p) => [p[0] / 60, (z - S.deckSide('C', p[0]) * Math.min(1, Math.max(0, (z - 10) / 50))) / 24] };
}
// real x of every vertex a tier puts on the line of deck d
const cc = new Map();
export function edgeX(t, d, sx, side, lod) {
  if (!TIERS.includes(t) || t === 'A' || t === 'boat') return []; const k = [t, d, sx, side, lod].join(); if (cc.has(k)) return cc.get(k); const r = [];
  for (const xr of SHELLX[t] || [null]) { if (d !== t && xr && xr[2] === 'rail') continue; const o = sheet(t, sx, side, lod, xr); if (o) for (const x of columns(o)) r.push(realX(t, x, lineZ(d, t)(x))); }
  cc.set(k, r); return r;
}
const below = t => TIERS[TIERS.indexOf(t) - 1];
export function shell(M, t, sx, side, lod, xr) {
  const o = sheet(t, sx, side, lod, xr); if (!o) return; const sg = side === 'port' ? -1 : 1, up = UPOF[t], P = d => x => paramX(t, x, S.deckSide(d, x) - PLATE_DROP);
  // a border may sit a few inches past the section line, so neighbours of the next sections count too
  const near = (tt, d) => [sx - 1, sx, sx + 1].filter(i => i >= 0 && i < 8).flatMap(i => edgeX(tt, d, i, side, lod === 'coll' ? 'coll' : 'full')).map(P(d));
  const own = d => lod === 'light' ? near(t, d) : [];
  if (t !== 'T') o.loX = [...near(below(t), t), ...own(t)]; if (!(xr && xr[2] === 'rail')) o.hiX = [...near(up, up), ...own(up)];
  for (const d of panel(M, o)) log.dropped.push(d.id);
  // Port and starboard meet along the keel. A triangle wholly on Y=0
  // is an internal fin with an opposite duplicate on the other half.
  if (sx===0 && t==='T') for (const p of Object.values(M.parts)) {
    const idx=[];
    for (let i=0;i<p.idx.length;i+=3) {
      const t=p.idx.slice(i,i+3);
      if(t.some(j=>Math.abs(p.pos[j*3+1])>1e-7)) idx.push(...t);
    }
    p.idx=idx;
  }
  if (sx !== 7) return;
  if (t === 'T') for (let i = 0; i < APERTURE.length; i++) { const [z0, x0] = APERTURE[i], [z1, x1] = APERTURE[(i + 1) % APERTURE.length], Q = [[x0, 0, z0], [x1, 0, z1], [x1, sg * hullY(x1, z1), z1], [x0, sg * hullY(x0, z0), z0]]; M.quad('bottom red', sg > 0 ? Q : Q.reverse()); }
  if (t === 'T') { const xs = [...columns(o).map(x => realX(t, x, 0)).filter(x => x > 814)]; for (let i = 0; i + 1 < xs.length; i++) { const Q = [[xs[i], 0, 0], [xs[i], sg * hullY(xs[i], 0), 0], [xs[i + 1], sg * hullY(xs[i + 1], 0), 0], [xs[i + 1], 0, 0]]; M.quad('bottom red', sg > 0 ? Q.reverse() : Q); } }
  if (S.deckSide(t === 'T' ? 'G' : t, 851) < 60 && o.lo(883) < 60) { const zz = [o.lo(883), ...(o.ends ? o.ends[1] : o.rows.map(r => r(883))), 60, o.hi(883)].filter(z => z >= o.lo(883) && z <= Math.min(60, o.hi(883))).sort((a, b) => a - b); for (let i = 0; i + 1 < zz.length; i++) { const Q = [[851, 0, zz[i]], [851, sg * hullY(851, zz[i]), zz[i]], [851, sg * hullY(851, zz[i + 1]), zz[i + 1]], [851, 0, zz[i + 1]]]; if (zz[i + 1] - zz[i] > .01) M.quad(o.mat(851, (zz[i] + zz[i + 1]) / 2), sg > 0 ? Q : Q.reverse()); }
    if (t === 'D') { const z = Math.min(...(o.ends ? o.ends[1] : o.rows.map(r => r(883))).filter(z => z > 60.1)), Q = [[851, 0, 60], [851, sg * .45, 60], [S.sternX(z), 0, z]]; M.quad('shell black', sg > 0 ? Q : Q.reverse()); } }
}
export const SHELLX = { C: [[0, 125], [125, 177, 'rail'], [177, AFTER_WELL], [AFTER_WELL, 775.5, 'rail'], [775.5, 883]], B: [[177, 212, 'rail'], [212, 650], [650, 721, 'rail']] };
// ---- edge of the Boat Deck round the bridge, starboard, x rising: read on the 1911 Boat Deck plan every 5 ft and drawn as one smooth curve
export const EBS = (() => { const P = [[13.9, 185.4], [17, 185.85], [20, 186.95], [25, 189.1], [30, 191.4], [35, 193.55], [40, 194.65], [47, 194.72]], n = P.length, d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])), m = P.map((_, i) => i === 0 ? 0 : i === n - 1 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])), r = [[185.4, 13.9]]; for (let i = 0; i + 1 < n; i++) { const h = P[i + 1][0] - P[i][0], k = i === 0 ? 6 : i === n - 2 ? 2 : Math.round(h / 1.25); for (let j = i ? 0 : 1; j < k; j++) { const t = j / k, a = t * t, b = a * t; r.push([(2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1], P[i][0] + h * t]); } } r.push([194.72, 46.65], [194.8, 46.88], [195.1, 47]); return r.map(q => q.map(v => +v.toFixed(3))); })();
// ---- deck plates
// r7: the panel builder drops stations closer than .25 ft, so a .02 ft step came out as a long diagonal slab.
const EA = [[185.5, 46.2], [212, 47], [686, 47], [686.26, 32], [695.7, 32], [695.96, 24.5], [707.5, 24.5], [707.76, 11.6], [707.92, 11.0], [708.36, 10.56], [708.96, 10.4], [732.7, 10.4], [733.6, 10.16], [734.26, 9.5], [734.5, 8.6]], EB = [...EBS, [671, 47], [671.26, 33], [682, 33]];
const tail = d => { let x = 882; for (let i = 0; i < 30; i++) x = S.sternX(S.deckSide(d, x) - PLATE_DROP); return x; };
export const PLATES = { orlop: [[10, 195], [639, 834]], G: [[7, 195], [516, 585], [639, 834]], F: [[0, 848]], E: [[0, 851]], D: [[0, 851]], C: [[0, tail('C')]], B: [[0, 125], [177, 735], [775.5, tail('B')]], A: [[185.5, 734.5]], boat: [[185.5, 682]] };
export const edgeY = (d, x) => { if (d === 'A') return pl(EA, x); if (d === 'boat') return pl(EB, x); const y = hullY(x, S.deckSide(d, x) - PLATE_DROP); return d === 'B' && x > 721.01 && x < 736 ? 23 - 9 * (x - 721) / 14 : y; };
const crossings = (P, x) => { const r = []; for (let i = 0; i < P.length; i++) { const [a, b] = [P[i], P[(i + 1) % P.length]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) r.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return r; };
// A well listed by two owners is cut once, as the box round both. Wells that only touch or overlap stay separate and lose the edge they share
export const pipeCuts=d=>OP.filter(o=>o.deck===d&&o.kind==='pipe hole').map(o=>{
  // The B pipe straddles the plate join at X20. Clip the section
  // independently on each side so neither plate bridges the bore.
  const poly=o.xyz_plate_ft.map(([x,y])=>[+x.toFixed(5),y]);
  const xs=[...new Set(poly.map(p=>p[0]))].sort((a,b)=>a-b);
  const x0=xs[0],x1=xs.at(-1), c=x=>crossings(poly,Math.max(x0,Math.min(x1,x)));
  return {id:o.id,x0,x1,xs,f0:x=>Math.min(...c(x)),f1:x=>Math.max(...c(x)),poly};
});
export const mastCuts = d => OP.filter(o=>o.deck===d && o.kind==='mast hole').map(o=>{
  const {x_ft:x,y_ft:y,radius_ft:r}=o, loop=circle(x,y,r,48);
  return {id:o.id,x0:x-r-.12,x1:x+r+.12,b0:y-r-.12,b1:y+r+.12,loop,poly:loop};
});
export const deckHoles = d => { const L = OP.filter(o => o.deck === d && ['stairwell', 'liftwell', 'casing', 'fan trunk', 'hatch', 'court void', 'roof void', 'anchor well', 'pipe notch'].includes(o.kind)), twin = new Map(L.filter(o => o.owner === 'plain' && o.same_as && L.some(q => q.id === o.same_as)).map(o => [o.same_as, o])), used = new Set([...twin.values()]); return L.filter(o => !used.has(o)).map(o => {
  if (!o.poly_ft) { const q = twin.get(o.id), u = k => q ? [Math.min(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : o[k], [x0, x1] = u('x_ft'), [y0, y1] = u('y_ft'); return { x0, x1, b0: y0, b1: y1, id: o.id, poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] }; }
  // The rectangular steel cut lies under the fascia. The stair builder owns the finished edge and floor.
  const steel = /^stair-well-[ABC]$/.test(o.id);
  const poly = steel ? o.poly_ft.map(([x,y])=>[x+(x<310?-.12:.32),y+.24*Math.sign(y)]) : o.id==='stair-well-boat'?o.poly_ft.map(([x,y])=>[x,y+Math.sign(y)*.24]):o.poly_ft;
  const X = poly.map(p => p[0]), x0 = Math.min(...X), x1 = Math.max(...X), c = x => crossings(poly, Math.min(x1 - 1e-4, Math.max(x0 + 1e-4, x))); return { x0, x1, xs: [...new Set(X.map(v => +v.toFixed(3)))], f0: x => Math.min(...c(x)), f1: x => Math.max(...c(x)), id: o.id, poly }; }).concat(mastCuts(d),pipeCuts(d)); };
const inHole = (h, x, y) => x > h.x0 && x < h.x1 && y > (h.f0 ? h.f0(x) : h.b0) && y < (h.f1 ? h.f1(x) : h.b1);
// parts of the edge a-b of hole h that have plating beside them
function freeEdge(L, h, a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) return []; const n = [(b[1] - a[1]) / l * .02, -(b[0] - a[0]) / l * .02], O = L.filter(q => q !== h && q.x0 < Math.max(a[0], b[0]) + .1 && q.x1 > Math.min(a[0], b[0]) - .1); if (!O.length) return [[a, b]];
  const ts = new Set([0, 1]); for (const q of O) { for (const [k, v] of [[0, q.x0], [0, q.x1], ...q.poly.map(p => [0, p[0]]), ...q.poly.map(p => [1, p[1]])]) if (Math.abs(b[k] - a[k]) > 1e-6) { const t = (v - a[k]) / (b[k] - a[k]); if (t > 0 && t < 1) ts.add(t); } }
  const T = [...ts].sort((p, q) => p - q), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r = []; for (let i = 0; i + 1 < T.length; i++) { if (T[i + 1] - T[i] < 1e-5) continue; const m = at((T[i] + T[i + 1]) / 2); if (O.some(q => inHole(q, m[0] + n[0], m[1] + n[1]))) continue; const s = [at(T[i]), at(T[i + 1])]; if (r.length && Math.hypot(r.at(-1)[1][0] - s[0][0], r.at(-1)[1][1] - s[0][1]) < 1e-6) r.at(-1)[1] = s[1]; else r.push(s); } return r; }
const HOLES = Object.fromEntries(Object.keys(PLATES).map(d => [d, deckHoles(d)]));
export function plate(M, d, sx, lod, opt = {}) {
  for (const [p0, p1] of PLATES[d]) {
    const zs = x => S.deckSide(d, x) - PLATE_DROP, tr = d === 'orlop' ? 'T' : d, conv = x => { let X = x; for (let i = 0; i < 4; i++) X = realX(tr, x, zs(X)); return X; };
    const a = Math.max(BX[sx], p0), b = Math.min(BX[sx + 1], p1); if (b - a < .1) continue;
    const ends = d === 'A' ? EA.map(p => p[0]) : d === 'boat' ? EB.map(p => p[0]) : d === 'B' ? [721, 721.02] : [], c = [a, ...(lod === 'full' ? baseCuts : coarse).map(x => d === 'A' || d === 'boat' ? x : conv(x)).filter(x => x > a + .1 && x < b - .1), b];
    const ed = side => d === 'A' || d === 'boat' || d === 'orlop' ? null : [sx - 1, sx, sx + 1].filter(i => i >= 0 && i < 8).flatMap(i => [...edgeX(d, d, i, side, lod === 'coll' ? 'coll' : 'full'), ...edgeX(below(d), d, i, side, lod === 'coll' ? 'coll' : 'full')]);
    const snap = lod === 'light' && !(d === 'A' || d === 'boat' || d === 'orlop') ? [...new Set(c.slice(1, -1).map(x => ed('starboard').reduce((p, q) => Math.abs(q - x) < Math.abs(p - x) ? q : p, 1e9)))].filter(x => x > a + .1 && x < b - .1) : null; if (snap) c.splice(0, c.length, a, ...snap, b);
    const cuts = c.filter(x => !ends.some(e => Math.abs(e - x) < .4)).concat(ends.filter(e => e >= a && e <= b)).concat(a, b).sort((p, q) => p - q).filter((x, i, A) => !i || x > A[i - 1] + 1e-3), e = x => { const v = edgeY(d, x); return v < .01 ? 0 : v; }, F = lod === 'full' ? [-.8, -.45, 0, .45, .8] : [0];
    panel(M, { cuts, keep: d === 'A' || d === 'boat' ? ends.filter(x => [686, 686.26, 695.7, 695.96, 707.5, 707.76, 707.92, 708.36, 708.96, 732.7, 733.6, 734.26, 671, 671.26].includes(x)) : [], lo: x => -e(x), hi: e, rows: F.map(f => x => f * e(x)), nx: [Math.max(.01, a - 1), Math.min(882.7, b + 1)], loX: ed('port'), hiX: ed('starboard'), holes: HOLES[d], map: (x, y) => [x, y, S.deckZ(d, x, y) - PLATE_DROP], mat: opt.mat || 'deck plate' });
    if (a === 0) for (const m in M.parts) { const P = M.parts[m].pos; for (let i = 0; i < P.length; i += 3) if (P[i] < .01 && Math.abs(P[i + 1]) < .01) { P[i] = 0; P[i + 1] = 0; P[i + 2] = S.deckZ(d, 0, 0) - PLATE_DROP; } } // one point at the stem, no folded slivers
    if (lod === 'full') for (const h of HOLES[d]) {
      // Room walls and stair fascias already close these edges below the steel plate.
      if(h.id.startsWith('pipe-notch-')) continue;
      if (/^(stair-well-[ABC]|raised-roof-lounge-boat|fan-trunk-2f-[ABC])$/.test(h.id)) continue;
      const P = h.poly; let ar = 0; P.forEach((q, i) => { const r = P[(i + 1) % P.length]; ar += q[0] * r[1] - r[0] * q[1]; });
      for (let i = 0; i < P.length; i++) { let [Q, W] = [P[i], P[(i + 1) % P.length]]; if (ar < 0) [Q, W] = [W, Q]; for (const [q, r] of freeEdge(HOLES[d], h, Q, W)) { // Clip the whole segment. Clamping X alone projected distant sloping reveals onto section boundaries.
        if (Math.max(q[0],r[0]) < cuts[0] || Math.min(q[0],r[0]) > cuts.at(-1)) continue;
        const lim = v => Math.min(cuts.at(-1),Math.max(cuts[0],v));
        const t = [q,r].map(([x,y])=>[lim(x),q[0]===r[0]?y:q[1]+(lim(x)-q[0])*(r[1]-q[1])/(r[0]-q[0])]); if (Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]) < .02 || (q[0] === r[0] && lim(q[0]) !== q[0])) continue; const z = p => S.deckZ(d, p[0], p[1]) - PLATE_DROP; M.quad(opt.mat || 'deck plate', [[...t[1], z(t[1])], [...t[0], z(t[0])], [...t[0], z(t[0]) - .45], [...t[1], z(t[1]) - .45]]); } } }
  }
}
// ---- transverse bulkheads
const DOORS = OP.filter(o => o.kind === 'watertight door');
export function bulkhead(M, x, t, lod, y0 = null, y1 = null) {
  const up = UPOF[t], hiZ = y => S.deckZ(up, x, y) - PLATE_DROP, tank = x >= 46.5 && x <= 796.5, loZ = y => t === 'T' ? (tank ? S.deckZ('tank', x) : S.keelZ(x) + .3) : S.deckZ(t, x, y) - PLATE_DROP;
  const zl = loZ(0), zh = hiZ(0), ref = S.hb(x, hiZ(46)), n = 24; let mn = 1e9; for (let i = 0; i <= n; i++) mn = Math.min(mn, Math.max(.02, S.hb(x, zl + (zh - zl) * (i / n) ** 2) - .04)); const c = Math.max(.01, Math.min(.92 * mn, ref - .5));
  const map = (p, z) => { const w = Math.max(.02, S.hb(x, z) - .04), a = Math.abs(p), y = a <= c ? a : c + (a - c) * (w - c) / (ref - c); return [x, Math.sign(p) * y, z]; }, a = y0 === null ? -ref : y0, b = y1 === null ? ref : y1;
  const H = lod === 'light' ? [] : DOORS.filter(o => Math.abs(o.x_ft - x) < .01 && (o.deck === t || (t === 'T' && (o.deck === 'tank' || o.deck === 'orlop')))).map(o => { const z = o.deck === 'tank' ? S.deckZ('tank', x) : S.deckZ(o.deck, x, 0) - PLATE_DROP; return { x0: o.y_ft[0], x1: o.y_ft[1], b0: o.deck === 'orlop' ? z : zl - 1, b1: (o.sill_z_ft ?? (z + PLATE_DROP)) + o.above_deck_ft[1], id: o.id }; }).filter(h => h.x0 > a && h.x1 < b);
  for (const h of H) if (h.x1 > c || h.x0 < -c) log.notes.push('door outside straight part ' + h.id);
  const zt = x0 => S.deckSide(up, x0) - PLATE_DROP, rows = t === 'T' ? (lod === 'full' ? [...FIXZ, RED, 25.5 + (zt(x) - 25.5) / 2] : [1.6, 4, 9, 18]).map(z => () => z) : [.25, .5, .75].map(f => y => loZ(y) + (hiZ(y) - loZ(y)) * f), cuts = [...new Set([a, -c, c, b, ...(lod === 'full' ? [-.6, -.3, 0, .3, .6] : [0]).map(f => f * ref)])].filter(v => v >= a && v <= b).sort((p, q) => p - q);
  panel(M, { cuts, lo: loZ, hi: hiZ, rows, holes: H, map, mat: 'bulkhead paint' });
}
// PLAN-F shows the dining stair enclosure at u4623..4706 and the
// third class stair at u6303..6389. The returns are inferred at the
// high end of each run, under the rim of the corresponding E well.
const stairReturns={E:[247.6,-21.35,-17.5],H:[425.95,-9.85,10.25]};
export const bulkheadPieces = () => {
  const r=[];
  for(const b of S.bulkheads){
    const top=b.id==='A'?'C':b.top_deck;
    for(const t of TIERS.slice(0,TIERS.indexOf(top))){
      const bd=b.by_deck?.[t],id=b.id;
      let x=bd?.x_ft??b.x_ft;
      if(id==='A'&&t!=='T')x=34;
      if(id==='B'&&t!=='T'&&t!=='D')x=99.9;
      // The G plan shows a straight wall at about X637. Use frame 71A
      // at X639, retaining all three openings. The recess belongs below G.
      if(id==='M'&&t==='G'){
        r.push({id,x:639,t,y0:null,y1:null,conf:'D',src:'PLAN-G. Straight form C, X639 D per datum.json side wings. See records/unconfirmed.md.'});
        continue;
      }
      const step=id==='M'&&!bd?[642,-9,11]:t==='F'?stairReturns[id]:null;
      if(!step){r.push({id,x,t,y0:null,y1:null,conf:bd?.conf??b.conf});continue;}
      if(id==='M')x=639;
      const [centre,lo,hi]=step, conf=id==='M'?b.conf:'D';
      r.push({id,x,t,y0:null,y1:lo,conf:b.conf,suffix:'-port'},
        {id,x:centre,t,y0:lo,y1:hi,conf,suffix:'-centre',ret:[x,centre]},
        {id,x,t,y0:hi,y1:null,conf:b.conf,suffix:'-starboard'});
    }
  }
  return r;
};
// ---- casing and trunk walls from the plate of deck d up to the next
export function casing(M, o) { const d = o.deck, up = UPOF[d]; if (!up) return; const [x0, x1] = o.x_ft, [y0, y1] = o.y_ft, z = (e, x, y) => S.deckZ(e, x, y) - PLATE_DROP, P = o.poly_ft || [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; M.quad('casing paint', [[...a, z(d, ...a)], [...b, z(d, ...b)], [...b, z(up, ...b)], [...a, z(up, ...a)]]); } }
// The plating is made of flat faces, so an edge drawn on the true curve can come through it. Tank top, bulkheads and orlop deck are pulled inside.
function settle(Z,lod) {
  const cell = 6, T = new Map(), key = (a, b) => a * 1000 + b;
  for (const ns of Z.values()) for (const n of ns) if (n.name.endsWith('shell')) for (const m in n.mesh.parts) { const p = n.mesh.parts[m]; for (let i = 0; i < p.idx.length; i += 3) { const t = [0, 1, 2].map(k => p.pos.slice(3 * p.idx[i + k], 3 * p.idx[i + k] + 3)); if (t[0][1] + t[1][1] + t[2][1] <= 0) continue; const x = t.map(q => q[0]), z = t.map(q => q[2]); for (let a = Math.floor(Math.min(...x) / cell); a <= Math.max(...x) / cell; a++) for (let b = Math.floor(Math.min(...z) / cell); b <= Math.max(...z) / cell; b++) { const k = key(a, b); if (!T.has(k)) T.set(k, []); T.get(k).push(t); } } }
  const at = (x, z) => { let r = null; for (const [A, B, C] of T.get(key(Math.floor(x / cell), Math.floor(z / cell))) || []) { const d = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2]); if (Math.abs(d) < 1e-7) continue; const u = ((B[2] - C[2]) * (x - C[0]) + (C[0] - B[0]) * (z - C[2])) / d, v = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / d, w = 1 - u - v; if (u > -1e-4 && v > -1e-4 && w > -1e-4) { const y = u * A[1] + v * B[1] + w * C[1]; r = r === null ? y : Math.max(r, y); } } return r; };
  // A coarse edge can cross a facet between its two ends. Test the chord, on both sides.
  if(lod==='light') for (const [id,ns] of Z) for(const n of ns) if(/tanktop|bulkhead|-[TG]-deck$|-S7-C-deck$/.test(n.name)) for(const {pos:p,idx} of Object.values(n.mesh.parts)){
    const inset=new Map();
    for(let i=0;i<idx.length;i++){
      const a=3*idx[i], b=3*idx[i%3===2?i-2:i+1];
      if (Math.max(Math.abs(p[a+1]),Math.abs(p[b+1]))<.1) continue;
      for(let j=0;j<8;j++){
        const f=j/8, lerp=k=>p[a+k]*(1-f)+p[b+k]*f, x=lerp(0), y=Math.abs(lerp(1)), z=lerp(2);
        if(y<hullY(x,z)-.8) continue;
        const limit=at(x,z);
        if(limit===null||y<=limit-.005) continue;
        for(const v of [a,b]) inset.set(v,Math.max(inset.get(v)||0,y-limit+.015));
      }
    }
    for(const [v,dy] of inset) p[v+1]=Math.sign(p[v+1])*Math.max(0,Math.abs(p[v+1])-dy);
  }
  for (const [id, ns] of Z) for (const n of ns) if (/tanktop|bulkhead/.test(n.name) || (id.endsWith('-T') && n.name.endsWith('deck'))) for (const m in n.mesh.parts) { const p = n.mesh.parts[m].pos; for (let i = 0; i < p.length; i += 3) { const y = Math.abs(p[i + 1]); if (y < .1) continue; const e = [-.05, 0, .05].map(d => at(p[i] + d, p[i + 2])).filter(v => v !== null); if (!e.length) continue; const lim = Math.max(0, Math.min(...e) - .08); if (y > lim) p[i + 1] = Math.sign(p[i + 1]) * lim; } }
}
export function build(lod) {                    // -> Map zone id -> [{name, mesh, extras}]
  const Z = new Map(), put = (id, name, M, extras) => { if (!M.tris) return; if (!Z.has(id)) Z.set(id, []); Z.get(id).push({ name, mesh: M, extras }); };
  for (let s = 0; s < 8; s++) for (const t of TIERS) {
    const id = `hull-S${s}-${t}`;
    if (t !== 'A' && t !== 'boat') { const M = new Mesh(); for (const side of ['starboard', 'port']) for (const xr of SHELLX[t] || [null]) shell(M, t, s, side, lod, xr); put(id, id + '-shell', M, { conf: 'C', src: src.shell, label: 'shell plating' }); }
    const D = new Mesh(); if (t === 'T') plate(D, 'orlop', s, lod); else plate(D, t, s, lod); put(id, id + '-deck', D, { conf: 'B', src: src.deck, label: t === 'T' ? 'orlop deck plating' : `${t} deck plating` });
    if (t === 'T') { const K = new Mesh(), a = Math.max(BX[s], 46.5), b = Math.min(BX[s + 1], 796.5); if (b > a) { const seg = s === 4 ? [[a, b, 5.25]] : s === 5 ? [[a, 585, 6.5], [585, b, 5.25]] : [[a, b, 5.25]]; for (const [p, q, z] of seg) { const e = x => Math.max(0, S.hb(x, z) - .04); panel(K, { cuts: [p, ...(lod === 'coll' ? coarse : baseCuts).filter(x => x > p + .3 && x < q - .3), q], lo: x => -e(x), hi: e, rows: [() => 0], map: (x, y) => [x, y, z], mat: 'tank top' }); { const xs = p < 93 ? range(p, 93, 4).map(v => Math.min(v, q)) : [p, q]; for (let i = 0; i + 1 < xs.length; i++) K.quad('tank top', [[xs[i], 0, S.keelZ(xs[i]) + .05], [xs[i + 1], 0, S.keelZ(xs[i + 1]) + .05], [xs[i + 1], 0, z], [xs[i], 0, z]]); } } put(id, id + '-tanktop', K, { conf: 'A', src: 'records/datum.json tank_top; centre division from the British report', label: 'tank top and centre keelson' }); } }
    if (lod !== 'light') { const C = new Mesh(); for (const o of OP) if ((o.kind === 'casing' || o.kind === 'fan trunk') && o.owner === 'hull' && o.deck === t && sec((o.x_ft[0] + o.x_ft[1]) / 2) === s) casing(C, o); put(id, id + '-casings', C, { conf: 'B', src: src.cas, label: 'casing and fan trunk plating' }); }
  }
  for (const b of bulkheadPieces()) {
    const M=new Mesh(),id='hull-S'+sec((b.ret?.[0]??b.x)-.5)+'-'+b.t;
    bulkhead(M,b.x,b.t,lod,b.y0,b.y1);
    if(b.ret)for(const y of [b.y0,b.y1]){
      const [a,c]=b.ret, at=(x,d)=>[x,y,d==='T'?S.deckZ('tank',x):S.deckZ(d,x,y)-PLATE_DROP];
      M.quad('bulkhead paint',[at(a,b.t),at(c,b.t),at(c,UPOF[b.t]),at(a,UPOF[b.t])]);
    }
    const source=b.ret&&b.t==='F'?'Shipbuilder PLAN-F, stair enclosure return inferred. See parts/hull/work/flight.png.':src.bh;
    put(id,id+'-bulkhead-'+b.id+(b.suffix||''),M,{conf:b.conf,src:b.src??source,label:'watertight bulkhead '+b.id});
  }
  settle(Z, lod);
  // Deck points coincide after snapping to the stem or settling against the shell.
  // Drop only triangles whose two final positions are exactly identical.
  for (const nodes of Z.values()) for (const n of nodes) for (const p of Object.values(n.mesh.parts)) {
    const same=(a,b)=>p.pos[3*a]===p.pos[3*b] && p.pos[3*a+1]===p.pos[3*b+1] && p.pos[3*a+2]===p.pos[3*b+2];
    let write=0;
    for(let i=0;i<p.idx.length;i+=3){
      const a=p.idx[i],b=p.idx[i+1],c=p.idx[i+2];
      if(same(a,b)||same(b,c)||same(c,a)) continue;
      p.idx[write++]=a; p.idx[write++]=b; p.idx[write++]=c;
    }
    p.idx.length=write;
  }
  return Z;
}
