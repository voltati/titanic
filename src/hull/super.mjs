// SPDX-License-Identifier: GPL-3.0-or-later
import {boarding} from './decking.mjs';
// Superstructure: planking, deck edges, bulwarks, A deck screen, deckhouses with windows and doors, bridge, roofs, rails, ladders.
import { S, OP, hullY, EBS, CREW_LADDERS, MID_STAIRS } from './model.mjs'; import { build as fore, sideA, FRONT_A, FRONT_B, WHEEL, stairHoles } from './fore.mjs'; import { Z, DROP, run, area, roof, house, rail, steps, fn, mirror, rod, obox, move, fitting, wall, beam, lathe, tube } from './kit.mjs'; import { circle } from '../lib/panel.js'; import { endStructure, ladderSteps } from './ends.mjs'; import { ROOMWIN, LOPLAN, BOW, SMOKERAIL } from './adeck.mjs';
const PL = 'Shipbuilder 1911 Plates III and IV (refs/below/plans, calibrated)', PH = 'photographs of Titanic, April 1912, listed in records/exterior-spec.md (FSB, FPB, FBD, FGY)', CO = 'photograph titanic-at-cobh, places measured with src/hull/checks/cobhfit.mjs', H_A = 9.5 - DROP, H_B = 9 - DROP;
const flat = (d, x, h) => { const z = Z(d, x); return () => z + h; };
// ---- outlines, port side lo and starboard side hi, from forward aft
export const LO = { boatA: [[220.5, -23.2], [308.3, -23.2], [308.3, -28.6], [340.6, -28.6], [340.6, -10.6], [385.6, -10.6]],
  A: [...FRONT_A.map(([x, y]) => [x, -y]), [220, -31.4], [305, -32.4], [306.3, -31], [306.32, -28.6], [340.6, -28.6], [340.6, -10.6], [371, -10.6], [371, -28.7], ...BOW, ...LOPLAN.map(([x, y]) => [x, -y]), [483.5, -28.6], [484.8, -27.5], [484.82, -16.6], [539, -16.6], [539.02, -32.5], [540, -33.6], [556.5, -33.6], [557, -29], [577, -29], [581, -32.6], [594, -32.6], [598.5, -28.9], [610.5, -28.9], [614.5, -32.7], [627, -32.7], [631, -28.7], [637.5, -28.7], [637.52, -32.3], [642, -32.3], [646, -36.1], [659.5, -36.1], [663, -31.8], [668, -31.8], [668, -15], [676.8, -15]] };
// Odell, 11 April. Port reading room. The baseline turns into the
// existing Plate III outline. The two radii are estimates, grade D.
function readingEdge() {
  const corner=Array.from({length:5},(_,i)=>{
    const a=i*Math.PI/8;
    return [371.1-.6*Math.cos(a),-28.1-.6*Math.sin(a)];
  });
  const R=4.5, turn=Math.atan(1.48/2.1875), x0=389-R*Math.tan(turn/2);
  const hollow=Array.from({length:7},(_,i)=>{
    const a=i*turn/6;
    return [x0+R*Math.sin(a),-28.7-R*(1-Math.cos(a))];
  });
  // Each glazed panel lies on one chord. A joint separates its jambs
  // from the next opening. The underlying bay retains the old breadth.
  const bay=[392.22,393.90,395.15,397.75,399.9375,402.125,404.3125,406.5]
    .map(x=>[x,-28.7-3.2*Math.sin(Math.PI*(x-389)/17.5)**.8]);
  return [...corner,...hollow,...bay];
}
export const HI = { boatA: [[220.5, 23.2], [308.3, 23.2], [308.3, 28.6], [385.6, 28.6]],
  A: [...FRONT_A, [305, 32], [306.3, 31], [306.32, 28.6], [340.6, 28.6], [340.6, 16.9], [411, 16.9], [411, 28.7], ...LOPLAN, [471.8,28.85], [483, 28.5], [484, 27.5], [484.02, 20.4], [538.5, 20.4], [538.52, 32.8], [556.5, 32.8], [556.52, 28.2], [577, 28.2], [581, 31.9], [593, 31.9], [597.5, 28.2], [610, 28.2], [614, 31.5], [626, 31.5], [630.5, 28], [636.8, 28], [636.82, 31.2], [641.5, 31.2], [645, 35], [659, 35], [663, 31], [667.5, 31], [667.52, 15], [676.8, 15]] };
export const EAs = [[185.5, 46.2], [212, 47], [686, 47], [686.02, 32], [695.7, 32], [695.72, 24.5], [707.5, 24.5], [707.52, 11.6], [707.66, 11], [708.1, 10.56], [708.7, 10.4], [732.7, 10.4], [733.6, 10.16], [734.26, 9.5], [734.5, 8.6]] /* r8d: the midship steps stand where Plate III draws them, flush with the bar, lavatory and stair house below. They were 3.5 ft forward and left those rooms open */, EBs = [[185.33, 0], ...EBS, [671, 47], [671.02, 33], [682, 33]];
const CAS3 = { lo: [[455.5, -10.2], [472, -10.2], [472, -16.4], [484.5, -16.4], [484.5, -10.2], [502.7, -10.2]], hi: [[455.5, 10.2], [472, 10.2], [472, 20], [488.5, 20], [488.5, 17.3], [496, 17.3], [496, 12.8], [502.7, 12.8]] };
export const LOUNGE = { lo: [...readingEdge(), ...LOPLAN.map(([x, y]) => [x, -y]), [472, -28.6]], hi: [[370.5, -10.6], [385.6, -10.6], [385.62, 16.2], [411, 16.2], [411.02, 28.4], ...LOPLAN.map(([x, y]) => [x, y - .2]), [472, 28.4]] };
const rect = (x0, x1, y0, y1) => ({ lo: [[x0, y0], [x1, y0]], hi: [[x0, y1], [x1, y1]] });
// r8b: a house with rounded corners, radius r0 at the forward end and r1 at the after end
const rounded = (x0, x1, y0, y1, r0, r1) => { const N = 6, side = (y, s) => [...(r0 ? Array.from({ length: N + 1 }, (_, i) => { const a = i / N * Math.PI / 2; return [x0 + r0 * (1 - Math.cos(a)), y - s * r0 * (1 - Math.sin(a))]; }) : [[x0, y]]), ...(r1 ? Array.from({ length: N + 1 }, (_, i) => { const a = i / N * Math.PI / 2; return [x1 - r1 * (1 - Math.sin(a)), y - s * r1 * (1 - Math.cos(a))]; }) : [[x1, y]])]; return { lo: side(y0, -1), hi: side(y1, 1) }; };
// top of the planking of the raised roofs over the Boat Deck. Lounge: 12 ft 3 in room height in The Shipbuilder. Smoking room: port side photograph of Titanic
export const ROOFH = { lounge: 3.55, smoke: 2.7 }; // r8b: smoke 2.4 to 2.7. The two Barker prints solved apart, parts/exterior-top/r8b/notes.md
/* r8b: Plate III draws these corners round. Radii 1.3, 1.05 and 1 ft read from the sheet */ export const SMOKE = rounded(571.5, 637, -28.5, 28.2, 1.3, 1.3); const TANK = rect(514, 541.8, -22.8, 22.5), DOME2 = rect(541.8, 563, -10, 10.4), TURB = rounded(571.5, 616, -9.8, 10.6, 0, 1.05), SEC = rounded(640.3, 667.2, -10.3, 9.8, 1, 0);
export const SOLID = {                           // what stands on each open deck, so planking leaves it free
  boat: [{ lo: LO.boatA, hi: HI.boatA }, WHEEL, LOUNGE, { lo: CAS3.lo.filter(p => p[0] >= 472), hi: CAS3.hi.filter(p => p[0] >= 472) }, TANK, DOME2, SMOKE, SEC], A: [{ lo: LO.A, hi: HI.A }],
  B: [{ lo: [...FRONT_B.map(([x, y]) => [x, -y]), [207, -31], [207.02, -39.3], [212, -45.05], [212.02, -60]], hi: [...FRONT_B, [207, 31], [207.02, 39.3], [212, 45.05], [212.02, 60]] }, { lo: [[646.3, -60], [650, -60], [650.02, -27.5], [664.5, -27.5], [664.52, -31.7], [694.5, -31.7], [694.52, -25], [700.6, -25]], hi: [[646.3, 60], [650, 60], [650.02, 27.5], [664.5, 27.5], [664.52, 31.7], [694.5, 31.7], [694.52, 25], [700.6, 25]] }] };
SOLID.B.push(rect(700.6,707.7,-25,-14.9),rect(700.6,707.7,14.9,25),rect(707.7,734.4,-10,10));
SOLID.B.push(rect(75.2, 87, -7, 7)); { const W = [[2, 1.1], [13, 6.6], [15, 6.6], [17.6, 5.75], [17.62, 2.1], [20, 1.3]]; SOLID.B.push({ lo: W.map(([x, y]) => [x, -y]), hi: W }); } SOLID.B.push(rect(212, 646.3, -60, 60));
SOLID.C = [rect(126.7, 143.4, -9.8, 10.2), rect(152.8, 164.1, -9.8, 10), rect(734.9, 746.8, -9, 9.2), rect(765.7, 775.4, -9, 9.4), { lo: [[719, -60], [719.02, -24.5], [721, -21], [734.3, -13.5]], hi: [[719, 60], [719.02, 24.5], [721, 21], [734.3, 13.5]] }];
const STEPS_A = EAs.map(p => p[0]).filter(x => x >= 686).flatMap(x => [686, 695.7, 707.5].includes(x) ? [x, x + .04] : [686.02, 695.72, 707.52].includes(x) ? [] : [x]);
const WW = { boat: 7 / 12, A: 7 / 12, B: 13 / 12, C: 15.5 / 12 };
function planks(K, d, x0, x1, edge) {            // gaps between the edge and the houses
  // Plate III gives about 283 and 513 ft. Follow the measured screen
  // cover and the wide post on Welch where they meet the decking.
  const joints=!K.coll && (d==='A'||d==='boat') /* r8: light too, it differed from full by 124 sq ft of samples */ ? [282.5,510.7] : [];
  const sol = SOLID[d] || [], br = [x0, x1, ...joints.flatMap(x=>[x-.2,x-.14,x+.14,x+.2]), ...(d === 'boat' ? EBS.map(p => p[0]) : []), /* r7: the steps in the deck edge, else boards run diagonally out past the rail */ ...(d === 'B' ? [721, 721.02] /* r8: the edge steps from the side to Y 23 here; one light cell crossed the step and left 144 sq ft bare */ : []), ...(d === 'A' ? STEPS_A /* r9: the steps had moved, the breaks had not, and boards ran out into the air abaft X 707.5 */ : d === 'boat' ? [671, 671.04] : []), ...sol.flatMap(s => [...s.lo, ...s.hi].map(p => p[0]))].filter(x => x >= x0 && x <= x1).sort((a, b) => a - b).filter((x, i, A) => !i || x > A[i - 1] + .03), ww = K.coll ? 0 : WW[d];
  for (let i = 0; i + 1 < br.length; i++) { const a = br[i], b = br[i + 1], m = (a + b) / 2, st = sol.filter(s => s.lo[0][0] < m && s.lo[s.lo.length - 1][0] > m).map(s => ({ lo: fn(s.lo), hi: fn(s.hi) })).sort((p, q) => p.lo(m) - q.lo(m)); let lo = x => -edge(x) + ww, prev = lo;
    const strip = (f,g) => {
      if(g(m)-f(m)<=.2)return;
      const pine=d==='C'||d==='B'&&(x1<130||x0>770);
      const opts={x0:a,x1:b,holes:stairHoles(d),lo:f,hi:x=>Math.max(f(x),g(x)),
        zf:(x,y)=>Z(d,x,y),mat:pine?'pitch pine':'planking',g:'planking'};
      const joint=joints.find(x=>Math.abs(x-m)<.2);
      if(!joint)return boarding(K,d,opts);
      const cover=Math.abs(m-joint)<.14;
      area(K,d,{...opts,mat:cover?'steel':'black paint',g:'joint-cover',conf:'D',
        zf:(x,y)=>Z(d,x,y)+.02*Math.min(1,Math.max(0,(.2-Math.abs(x-joint))/.06)),
        src:'Shipbuilder Plate III and TRMA expjoints.txt. Surveyed screen break and wide post. Cover width and finish inferred.',
        label:'transverse expansion joint and cover'});
    };
    for (const s of st) { const p = prev; strip(p, x => Math.min(s.lo(x), edge(x) - ww)); prev = x => Math.max(p(x), s.hi(x)); } strip(prev, x => edge(x) - ww); }
}
// r8e: the deckhead under A deck closed the second class stair well. Same opening as the plating.
const WELLS_A = OP.filter(o => o.id === 'stair-2nd-fwd-A').map(o => ({ x0: o.x_ft[0], x1: o.x_ft[1], b0: o.y_ft[0], b1: o.y_ft[1], id: 'stair' }));
const soffit = (K, d, up, x0, x1, lo, hi, br = []) => { if (!K.coll) /* r8: light too, a visitor outside saw through to the dark behind the A deck edge */ area(K, d, { x0, x1, br, holes: [...stairHoles(up), ...(up === 'A' ? WELLS_A : [])], lo, hi, zf: (x, y) => Z(up, x, y) - DROP - .06, mat: 'white paint', flip: true, g: 'deckheads', conf: 'C', src: PH, label: 'underside of the deck above' }); };
const both = (P, f) => { f(P, 1); f(mirror(P), -1); };
export function build(K) {
  // Aft recess from the solved photograph. false restores the plan-era opening alone.
  const AFT_RECESS = true;
  const w = (at, w, b0, b1, kind = 'win', o = {}) => ({ at, w, b0, b1, kind, ...o }), sides = (xs, y, ...r) => xs.flatMap(x => [w([x, y], ...r), w([x, -y], ...r)]);
  // ==== planking
  fore(K, { lo: LO.A, hi: HI.A }); planks(K, 'boat', 185.45, 682, fn(EBs)); planks(K, 'A', 185.6, 734.5, fn(EAs)); const hy = (d, x) => hullY(x, Z(d, x) - DROP);
  planks(K, 'B', 3, 125, x => hy('B', x)); planks(K, 'B', 177.15, 212, x => hy('B', x)); planks(K, 'B', 650, 734, x => x > 721 ? 23 - 9 * (x - 721) / 14 : hy('B', x)); planks(K, 'B', 776, 881, x => hy('B', x)); planks(K, 'C', 125.5, 177, x => hy('C', x)); planks(K, 'C', 719, 775, x => hy('C', x));
  // r8: the two open recesses of the poop front, from the bulkhead line X 775.34 to the glazed wall. Extents are those of endStructure() in ends.mjs.
  if (!K.coll) for (const s of [1, -1]) boarding(K, 'C', { x0: 775, x1: 779.9, holes: [], lo: () => s > 0 ? 14 : -35.9, hi: () => s > 0 ? 35.9 : -14.5, zf: (x, y) => Z('C', x, y), mat: 'pitch pine', g: 'planking' });
  // ==== deck edges, bulwarks and undersides
  const loop = P => [...P.slice().reverse().map(([x, y]) => [x, y]), ...P.map(([x, y]) => [x, -y])];  // starboard aft, round the bow, port aft
  const edgeB = loop(EBs.slice(1)).reverse(), edgeA = loop(EAs).reverse(); // reversed: outside on the right hand
  const out = P => P.slice().reverse();
  const SB = 'Shipbuilder 1911 Plate III, Fig. 14; ' + PH;
  const EO = { h: 0.02, g: 'edges', conf: 'C', src: SB, label: 'deck edge plating' }; // Lower rim of the edge plate: .57 ft under the deck line at the side, The Shipbuilder 1911 fig 14. The A deck screen and strake already reach the Boat Deck, so the edge is thin there
  const E14 = { ...EO, conf: 'B', src: 'Shipbuilder 1911 Fig. 14, edge plate .57 ft below the deck at the side' }; both([[682, 33], [671.02, 33]], (P, s) => run(K, 'boat', s > 0 ? P : P.slice().reverse(), { ...E14, lo: -.57 })); both([[671.02, 33], [671, 47]], (P, s) => run(K, 'boat', s > 0 ? P : P.slice().reverse(), { ...E14, lo: -.57 })); both([[671, 47], [244.5, 47]], (P, s) => run(K, 'boat', s > 0 ? P : P.slice().reverse(), { ...E14, lo: -DROP })); run(K, 'boat', [[682, -33], [682, 33]], { ...E14, lo: -.57, conf: 'C', src: 'Boat deck aft end X 682: aft-a-deck and poop-deck-from-boat-deck photographs, seen near Y -2 to 24; outboard kept straight as Plate III, which draws 688' }); both([...EAs.slice(2).reverse(), [221.4, 47]], (P, s) => run(K, 'A', s > 0 ? P : P.slice().reverse(), { ...E14, lo: -.57 })); run(K, 'A', [[731, -10.4], [731, 10.4]], { ...E14, lo: -.57 }); // h: 0.02, lo: -1.35, g: 'edges', conf: 'C', src: SB, label: 'deck edge plating' }); run(K, 'A', out(edgeA), { h: 0.02, lo: -1, g: 'edges', conf: 'C', src: SB, label: 'deck edge plating' });
  // bulwark: outer and inner face and a teak rail
  const bul = (d, P, h, o = {}) => { run(K, d, P, { h, lo: 0, g: 'bulwarks', conf: o.conf || 'C', src: o.src || SB, label: 'bulwark' }); if (!K.coll) { if (!K.light) run(K, d, P.slice().reverse(), { h, lo: 0, zf: o.zf, g: 'bulwarks', conf: o.conf || 'C', src: o.src || SB, label: 'bulwark' }); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.max(1, Math.round(L / (K.full ? 20 : 60))); for (let k = 0; k < n; k++) { const q = t => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return [x, y, Z(d, x, y) + h]; }, p0 = q(k / n), p1 = q((k + 1) / n), M = K.m((p0[0] + p1[0]) / 2, d, 'bulwarks', o.conf || 'C', o.src || SB, 'bulwark'); if (K.full) beam(M, 'teak', p0, p1, .42, .16); else { const nx = (p1[1] - p0[1]) / (L / n) * .2, ny = -(p1[0] - p0[0]) / (L / n) * .2, U = [[p0[0] + nx, p0[1] + ny, p0[2] + .15], [p1[0] + nx, p1[1] + ny, p1[2] + .15], [p1[0] - nx, p1[1] - ny, p1[2] + .15], [p0[0] - nx, p0[1] - ny, p0[2] + .15]]; M.quad('teak', U[0] && ((U[1][0] - U[0][0]) * (U[2][1] - U[1][1]) - (U[1][1] - U[0][1]) * (U[2][0] - U[1][0]) > 0) ? U : U.reverse()); } } } } };
  const pf = out(edgeA).filter(p => p[0] < 687 && Math.abs(p[1]) > 46), A0 = pf; // starboard aft corner .. port aft corner
  const dir = P => { const [a, b] = P; return P; };
  // A deck: open bulwark forward and aft of the screen
  // After the glazed screen, read on titanic-at-cobh.jpg (src/hull/checks/cobhfit.mjs): low opening with a deep strake above it from x 415.5 to 504, its foot curving up at the forward end; full height from 504 aft; posts 9.05 ft apart
  bul('A', [[424, -47], [686, -47]], 3.6, { src: CO, conf: 'A' }); bul('A', [[686, 47], [424, 47]], 3.6, { src: CO, conf: 'A' });
  { const top = 6.8, o = { g: 'screen', conf: 'A', src: CO, label: 'side plating of the after promenade' }, n = K.full ? 14 : K.light ? 5 : 3, E = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return [424 - 8.5 * Math.sin(a), 3.6 + (top - 3.6) * (1 - Math.cos(a))]; }), lin = (P, x) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (x <= Math.max(a[0], b[0]) + 1e-6 && x >= Math.min(a[0], b[0]) - 1e-6 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
    const m = K.full ? 6 : 2, G2 = Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI / 2; return [502.5 + 1.5 * Math.sin(a), top + 1.9 * (1 - Math.cos(a))]; }); // rounded after corner of the low head
    for (const s of [1, -1]) for (const [y, back] of K.full ? [[47, 0], [46.88, 1]] : [[47, 0]]) { const go = (a, b, q) => run(K, 'A', (s > 0) !== !!back ? [[b, y * s], [a, y * s]] : [[a, y * s], [b, y * s]], { ...o, mat: K.full && !back ? 'white plate' : 'white paint', ...q });
      for (let i = 0; i < n; i++) go(E[i + 1][0], E[i][0], { h: x => lin(E, x), lo: 0 }); go(415.5, 502.5, { h: H_A, lo: top }); for (let i = 0; i < m; i++) go(G2[i][0], G2[i + 1][0], { h: H_A, lo: (G2[i][1] + G2[i + 1][1]) / 2 }); go(504, 686, { h: H_A, lo: 8.7 }); }
    if (K.full) for (const s of [1, -1]) { const e = (P, x0) => tube(K.m(x0, 'A', 'screen', 'A', CO, o.label), 'white paint', P.map(([x, b]) => [x, 46.94 * s, Z('A', x, 47) + b]), .09, 6); e(E, 420); e([[415.6, top], [459, top], [502.5, top], ...G2.slice(1), [504, H_A - .3]], 460); } }
  // glazed forward screen, 42 windows a side
  { const ws = Array.from({ length: 42 }, (_, i) => i < 13 ? 224.15 + 4.54 * i : 286 + 4.497 * (i - 13)), so = { g: 'screen', conf: 'A', src: 'photographs rms-titanic-3 (size 2.37 by 3.2 ft, solid dark, no bar or pale frame seen, first ten windows) and titanic-at-cobh (all 42 places, a wider gap after the 13th)', label: 'glazed screen of the forward promenade' }, op = s => ws.map(x => w([x, 47 * s], 2.37, 4, 7.2, 'win', { frame: 'black paint', fw: .07, plate: 0, glass: 'glass', outer: 'shade glass' }));
    run(K, 'A', [[221.4, -47], [415.5, -47]], { ...so, h: H_A, ops: op(-1) }); run(K, 'A', [[415.5, 47], [221.4, 47]], { ...so, h: H_A, ops: op(1) }); if (K.full) for (const s of [1, -1]) { run(K, 'A', s > 0 ? [[221.4, 46.7], [415.5, 46.7]] : [[415.5, -46.7], [221.4, -46.7]], { ...so, h: H_A, ops: ws.map(x => w([x, 46.7 * s], 2.37, 4, 7.2, 'win', { glass: null, frame: 'white paint', fw: .05 })) }); for (const x of [221.4, 415.5]) run(K, 'A', [[x, 46.7 * s], [x, 47 * s]].sort((a, b) => (x < 300 ? b[1] - a[1] : a[1] - b[1])), { ...so, h: H_A }); } }
  // Narrow cover at the screen break. Position from the photograph, width and profile unresolved.
  if (K.full) for (const s of [1,-1]) {
    const x=282.5, z=Z('A',x,47), m=K.m(x,'A','joint','D',PH + '; Shipbuilder Plate III, about 283 ft','expansion joint cover');
    m.box('white paint',x-.15,x+.15,Math.min(47*s,47.08*s),Math.max(47*s,47.08*s),z-DROP,z+H_A,s>0?'p':'s');
  }
  // posts of the open promenades
  const post = (d, x, y, h, b = 0, r = .2) => { const z = Z(d, x, y); if (K.coll) return; const M = K.m(x, d, 'posts', 'A', CO, 'promenade posts'); if (K.full) rod(M, 'white paint', [x, y, z + b], [x, y, z + h], r, 6); else M.quad('white paint', [[x - r, y, z + b], [x + r, y, z + b], [x + r, y, z + h], [x - r, y, z + h]]); };
  for (const s of [1, -1]) { // The expansion joint interrupts the cadence. Measured on rms-titanic-2 by the boat builder.
    const stations = [...Array.from({length:10},(_,i)=>423.35+9.054*i),510.7,516.4,...Array.from({length:17},(_,i)=>525+9.1*i)];
    for (const x of stations) post('A',x,46.7*s,x<504?6.85:8.75,3.6,x===510.7?.38:.2);
     for (let i = 0; i < 5; i++) { const x = 660.5 + 6.33 * i; post('B', x, (hy('B', x) - .3) * s, H_B - .1, 3.6); } }
  const gap = (d, x, s, e) => s < 0 ? fn(LO[d])(x) : fn(HI[d])(x);
  soffit(K, 'A', 'boat', 185.45, 195.2, x => -fn(EBs)(x), fn(EBs), EBS.map(p => p[0])); area(K, 'A', { x0: 195.2, x1: 682, holes: stairHoles('boat'), br: [...LO.A, ...EBs].map(p => p[0]), lo: x => -fn(EBs)(x), hi: x => Math.max(-fn(EBs)(x), fn(LO.A)(x)), zf: (x, y) => Z('boat', x, y) - DROP - .06, mat: 'white paint', flip: true, g: 'deckheads', src: PH, label: 'underside of the deck above' }); area(K, 'A', { x0: 195.2, x1: 682, holes: stairHoles('boat'), br: [...HI.A, ...EBs].map(p => p[0]), lo: x => Math.min(fn(EBs)(x), fn(HI.A)(x)), hi: x => fn(EBs)(x), zf: (x, y) => Z('boat', x, y) - DROP - .06, mat: 'white paint', flip: true, g: 'deckheads', src: PH, label: 'underside of the deck above' });
  soffit(K, 'B', 'A', 185.6, 212, x => .1 - sideA(x), x => sideA(x) - .1); soffit(K, 'B', 'A', 646.4, 686, x => -46.9, () => 46.9); soffit(K, 'B', 'A', 686.1, 734.5, x => -fn(EAs)(x), fn(EAs), STEPS_A);
  // Plate III, second class library and entrance. The two sides have slightly different returns.
  for(const side of [-1,1]){
    const corner=side<0?695.3:694.4, fore=side<0?30.2:30, aft=24.5;
    const P=[[647.3,10.2],[647.3,fore],[corner,fore],[corner,aft],[719,aft]].map(([x,y])=>[x,y*side]);
    run(K,'C',side<0?P:P.reverse(),{h:H_B,g:'houses',conf:'C',src:PL+', C plan, library, entrance and step by No. 4 hatch. Door widths inferred.',label:'second class promenade',
      // PLAN-C. Plain owns all six outward leaves, including their light versions.
      ops:[654.8,662.7,715.1].map(x=>w([x,side*(x>700?aft:fore)],2.65,0,6.6,'open',{plainLeaf:true}))});
    // r8e: the promenade runs on round the forward end of the entrance, PLAN-C, to the bulkhead at X 635.
    // Laid only where the plain floor is cut, X 640 aft and 29.5 ft out from the centre line.
    for(const [x0,x1] of [[640,642],[642,647.3]]){
      const edge=x=>hy('C',x)-(K.coll?0:WW.C), lo=side<0?x=>-edge(x):()=>29.5, hi=side<0?()=>-29.5:edge;
      area(K,'C',{x0,x1,lo,hi,zf:(x,y)=>Z('C',x,y),mat:'planking',g:'planking',conf:'C',src:'TRMA paint.txt lines 383 to 392. PLAN-C, open promenade forward of the second class entrance.',label:'yellow pine, second class promenade'});
    }
    for(const [x0,x1,y] of [[647.3,corner,fore],[corner,719,aft]]){
      const edge=x=>hy('C',x)-(K.coll?0:WW.C);
      const lo=side<0?x=>-edge(x):()=>y, hi=side<0?()=>-y:edge;
      area(K,'C',{x0,x1,lo,hi,zf:(x,y)=>Z('C',x,y),mat:'planking',g:'planking',conf:'C',src:'TRMA paint.txt lines 383 to 392. Covered promenade outside the well deck.',label:'yellow pine, second class promenade'});
      soffit(K,'C','B',x0,x1,lo,hi);
    }
  }
  // ==== C deck and B deck cross walls
  const ends = (d, x, y0, h, ops, fwd, o = {}) => run(K, d, fwd ? [[x, y0], [x, -y0]] : [[x, -y0], [x, y0]], { h, ops, conf: 'C', src: PL, g: 'crosswalls', label: 'cross wall', ...o }), P7 = (x, y, r = 1) => w([x, y], r, 4.9, 4.9 + r, 'port', { frame: 'brass', fw: .1, bars: [1, 1] });
  // The aft entrance windows start at 3.4 ft. Keep the paint break below their sills.
  const band = {h:3.72,mat:'mast brown'}, bandSrc=PL+', TRMA paint lines 839 to 846. Lower colour and height inferred from the opposite well walls.';
  // the shell flares above the C deck, so the front is carried out to it
  for (const s of [1, -1]) { const M = K.m(177, 'C', 'crosswalls', 'D', bandSrc, 'cross wall'), y0 = hy('C', 177) - .02, za = Z('C', 177, y0) - DROP, zb = Z('B', 177, 43.9) - DROP, n = K.full ? 6 : 1, cut=za+DROP+band.h,
    rows=[...Array.from({length:n+1},(_,i)=>za+(zb-za)*i/n),cut].sort((a,b)=>a-b);
    for(let i=1;i<rows.length;i++){ const a=rows[i-1],b=rows[i],m=K.coll?'w':b<=cut?band.mat:'white paint', P = [[177, y0 * s, a], [177, (y0 - .01) * s, b], [177, Math.max(y0 + .01, hullY(177, b) - .02) * s, b], [177, Math.max(y0 + .01, hullY(177, a) - .02) * s, a]]; M.quad(m, s > 0 ? P : P.reverse()); } }
  ends('C', 177, hy('C', 177) - .02, H_B, [], true, { band,src:bandSrc,conf: 'D', mat: K.full ? 'white plate' : 'white paint' });
  { const y = hy('C', 719) - .02; run(K, 'C', [[719, -y], [719, -24.5], [721, -21], [734.3, -13.5], [734.3, 13.5], [721, 21], [719, 24.5], [719, y]], { h: H_B, band:{...band,h:3.30}, conf:'D', src:bandSrc, g: 'crosswalls', label: 'aft wall of the second class entrance', ops: [w([719, -36], 3, 0, 6.5, 'door'), w([719, 35], 3, 0, 6.5, 'door'), w([727.6, -17.3], 2.6, 0, 6.5, 'door'), w([727.6, 17.3], 2.6, 0, 6.5, 'door'), w([734.3, -8], 1.6, 3.4, 6, 'win'), w([734.3, 8], 1.6, 3.4, 6, 'win')] }); }
  { const bw = { frame: 'dark frame', split: .68 }; /* r8: the diagonal runs straight to the after end of the side opening, X 212. Plate IV brings it to the side at 209.8, but the curve
     on rms-titanic-3 ends at 211.7 and no plate shows behind it; the old stub 209.8 to 212 stood .7 ft behind the curve. Outer end inferred. */
    const DW = s => w([209.25, 41.89 * s], 1.6, 3.87, 6.77, 'win', bw); run(K, 'B', [[212, 45.05], [207, 39.3], [207, 31], ...FRONT_B.slice().reverse(), ...FRONT_B.map(([x, y]) => [x, -y]), [207, -31], [207, -39.3], [212, -45.05]], { h: H_B, conf: 'B', mat: K.full ? 'white plate' : 'white paint', src: PL + '; windows read on photographs rms-titanic-3 and titanic-s-forecastle; window in the diagonal wall: rms-titanic-3 native px 2445 to 2464, head 2033, graded C to starboard, D to port by symmetry', label: 'B deck house front', ops: [DW(1), DW(-1), ...sides([197, 203], 31, 1.7, 3.87, 6.77, 'win', bw), ...[26.8, 17.4, 6.1].flatMap(y => [y, -y]).map(y => w([186.3, y], 1.9, 3.87, 6.77, 'win', bw)), ...[12.5, -12.5].map(y => w([186.3, y], 1.45, 4.775, 6.225, 'port', { frame: 'brass', fw: .1 })), w([186.3, 0], .8, 6.25, 6.75, 'win', { frame: 'dark frame', fw: .06 })] }); }
  { const L = [[646.3, -45.1], [649.85, -45.1], [650, -45.25], [650, -27.5], [664.5, -27.5], [664.5, -31.7], [694.5, -31.7], [694.5, -25], [707.7,-25],[707.7,-14.9],[700.6,-14.9],[700.6,14.9],[707.7,14.9],[707.7,25], [694.5, 25], [694.5, 31.7], [664.5, 31.7], [664.5, 27.5], [650, 27.5], [650, 45.25], [649.85, 45.1], [646.3, 45.1]]; // r9: behind the plating, it stood .02 to .07 ft outside
    run(K, 'B', L, { h: H_B, conf: 'C', src: PL + '; windows as in the photograph of the after deckhouse (FBD) and Plate III', label: 'B deck after house', ops: [...sides([653, 657.5, 661.5], 27.5, 1.9, 3, 6.4, 'win'), ...sides([668, 672.5, 677, 681.5, 686, 690.5], 31.7, 1.9, 3, 6.4, 'win'), ...[1, -1].flatMap(s => [w([650, 40 * s], 2.8, 0, 6.5, 'door'), w([650, 33 * s], 1.9, 3, 6.4, 'win'), w([703.1,14.9*s],2.6,0,6.5,'door')])] });
    /* r8d: Plate III draws the corners round, radius 1.9 ft aft and .7 ft forward. Its outer faces read Y 10.2 each side, so the wall stays at 10 */ const HS=rounded(707.7,734.4,-10,10,.7,1.9);
    run(K,'B',[...HS.lo,...HS.hi.slice().reverse(),HS.lo[0]],{h:H_B,conf:'C',src:PL+', separate entrance abaft the smoking room, corners round as drawn',label:'B deck second class entrance',ops:[/* r7, poop-deck-from-boat-deck: r9, camera poop-ends-2: starboard window X 728.7 to 730.9, sill 3.3, head 6.9, door X 716.5 to 718.9, head 6.9. Control: the after end of this wall reads X 732.9, plan 732.5 to 734.4; no arched window on that wall. Port not seen, kept */ w([729.8,10],2.2,3.3,6.9,'win'),w([730,-10],1.8,3,6.4,'win'),w([717.7,10],2.4,0,6.9,'door',{mat:'dark glass',lite:0}),w([715.5,-10],4.5,0,6.6,'door'),w([722.5,-10],1.8,3,6.4,'arch')]});
  }
  /* r7, poop-deck-from-boat-deck: entrance sign board across the passage, inner end on the wall (depth assumed). Lettering not readable. */
  if (!K.coll) { const z = Z('B', 714.55, 10); K.m(714.55, 'B', 'return', 'C', 'poop-deck-from-boat-deck: sign board beside the second class entrance door', 'entrance sign').box('dark frame', 714.49, 714.61, 10, 11.5, z + 7.9, z + 8.4); }
  // ==== A deck house
  // Close the end of the diagonal B house against the upright plating, above the rail only.
  for (const s of [1,-1]) {
    const x=212, y=45.05, edge=hullY(x,Z('A',x,47)-DROP), z=Z('B',x,47)+3.6;
    const P=[[x,s*y,z],[x,s*y,Z('A',x,y)-DROP],[x,s*edge,Z('A',x,47)-DROP],[x,s*edge,z]];
    K.m(x,'B','return','D',PL+'; end of the diagonal wall at the B side','house return').quad(K.coll?'w':'white paint',s>0?P:P.reverse());
  }
  const stair = d => OP.filter(o => o.owner === 'stair' && o.deck === d && ['door', 'doorway', 'window'].includes(o.kind)).map(o => { const X = o.x_ft, Y = o.y_ft, ath = X[0] === X[1], c = [(X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2], wd = ath ? Y[1] - Y[0] : X[1] - X[0]; if (!ath && Math.abs(c[1]) < 27 || o.id === 'A-lounge-corridor' || o.id === 'boat-gym') return null; /* inside the house */ const at = ath ? [c[0] < 320 ? 308.3 : 340.6, c[1]] : [c[0], Math.sign(c[1]) * 28.6]; return w(at, wd, o.kind === 'window' ? o.above_deck_ft[0] : 0, o.above_deck_ft[1], o.kind === 'window' ? 'arch' : 'open', { cross: 1, frame: 'dark frame' }); }).filter(Boolean);
  const yA = (x, s) => s < 0 ? fn(LO.A)(x) : fn(HI.A)(x), sw = (xs, ...r) => xs.flatMap(x => [1, -1].map(s => w([x, yA(x, s)], ...r))), win = [2, 2];
  // The April 10 photograph resolves these four projecting leaves.
  // Jamb and angle are inferred. Keep the voyage state closed.
  const projected=globalThis.process?.env?.BOAT1==='sailing'?new Map([[25.9,8],[20.1,10],[8.8,9],[-12.55,16]]):new Map();
  // aft-a-deck-titanic.jpg, u157..428 and v306..478. r8d: read again with the camera
  // that has the plan's house corner, wall end and rail in it. r7 had them 11 percent too far to starboard.
  const high=[-3.48,2.66,5.43].map(y=>w([676.8,y],2.36,6.72,8.7,'win',{frame:'white paint',plate:.06,fw:.09,glass:'dark glass'}));
  const /* r9: 214.9 is gone. Stuart was its only source, and the plated casing stands in front of that place. The opening seen there is at the landing, X206.6 */ wide = [[229.7, 4], [242.1, 4.9]], pairs = [254, 260.5, 266, 270, 273, 290, 296, 299], PW = { frame: 'dark frame', split: .7, plate: .14 }, aops = [...wide.flatMap(([x, d]) => sw([x], d, 3.9, 8.2, 'win', { ...PW, bars: [2, 1], split: .7 })), ...sw(pairs, 1.9, 2.9, 7.9, 'win', PW), ...sw([281], 2.6, 0, 6.5, 'door') /* r8b: the pair at X 206.5 is gone. Plate III draws an unbroken wall with a cabin behind, only the landing of the two flights stands there */, ...stair('A'),
    ...[347, 354.5, 364.5].map(x => w([x, 16.9], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' })), ...[375, 383.5, 393, 401.5].map(x => w([x, 16.9], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' })), ...[347, 354.5, 364.5].map(x => w([x, -10.6], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' })),
    ...ROOMWIN.map(q => w([q.x, q.y], q.w, q.b0, q.b1, q.form === 'arch' ? 'arch' : 'win', { frame: 'dark frame', glass: 'glass', ...(q.form === 'arch' ? { cross: 1 } : q.form === 'smoke' ? { bars: [2, 1], split: .74, thin: .1 } : q.form === 'wide' ? { bars: [4, 1], split: .72, thin: .1 } : { bars: [2, 1], split: .72, thin: .1 }) })), ...sw([476], 1.8, 2.2, 7.4, 'win', { bars: [1, 3] }),
    ...sw([489, 498, 527], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), ...sw([506, 518], 2.6, 0, 6.5, 'door'), ...sw([543.5, 552.5], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), ...sw([562], 2.4, 2.2, 7.4, 'win', { bars: [2, 3] }), ...sw([648, 652.5, 657], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), ...sw([665.3], 2, 2.4, 7.2, 'win'),
    ...[1, -1].flatMap(s => [s > 0 && AFT_RECESS ? w([667.8, 20.73], 8.16, 0, 8.35, 'open', {corner:1.55}) : w([667.8, 20.73 * s], 8.16, 0, 7.5, 'open', {corner:1.55}), w([673.2, 15*s], 2.6, 0, 6.5, 'door')]), w([676.8,-.4],2.52,.7,7.01,'door',{flush:true,sill:.7,browne:true,mat:'white paint',frame:'white paint'}), ...high, w([676.8,8.22],2.09,4.18,7.75,'arch',{frame:'dark frame',fw:.1,plate:.045,split:.68,thin:.05,rise:1}), w([484.6,-23.2],2.6,0,6.5,'door'), ...[25.9, 20.1, 12.55, 8.8, 3.6].flatMap(y => [y, -y]).map(y => w([195.2, y], 2.08, 3.9, 7.5, 'win', { ...PW, bars: [2, 1], split: .75, thin: .06, leafAngle:projected.get(y) }))];
  // aft-a-deck-titanic.jpg: white upright on the planking just aft of the house,
  // right of the arched window. Plate III draws no stanchions here. Position by eye.
  { const x = 681.4, y = 9.6, h = Z('boat', x, y) - DROP - Z('A', x, y), z = Z('A', x, y);
    post('A', x, y, h, 0, .15);
    if (!K.coll) { const M = K.m(x, 'A', 'posts', 'B', 'aft-a-deck-titanic.jpg, solved camera', 'promenade posts'); if (K.full) { rod(M, 'white paint', [x, y, z], [x, y, z + 1.1], .23, 8); for (const s of [-1, 1]) rod(M, 'white paint', [x, y + .45 * s, z + h - .04], [x, y, z + h - .5], .07, 5); } } }
  // Aft edge of the boat deck over this wall, same photograph: two white bands with a
  // dark line between, and small beam ends below. Only the width in view, Y -1.6 to 24.
  if (K.full) { const M = K.m(681.9, 'boat', 'edges', 'B', 'aft-a-deck-titanic.jpg and poop-deck-from-boat-deck.jpg, solved cameras', 'deck edge plating'), z = y => Z('boat', 682, y);
    /* r7: one fascia to both sides of the ship, no slit under the dark line */ for (let y = -33; y < 33; y += 3) { const b = Math.min(33, y + 3), strip = (b0, b1, x, m) => M.quad(m, [[x, y, z(y) + b0], [x, b, z(b) + b0], [x, b, z(b) + b1], [x, y, z(y) + b1]]); /* r8d: upper board .16 to .8 stands proud, a shadow line .14 deep under it, lower board to -.73 */
      const board = (b0, b1, x0, x1) => { strip(b0, b1, x1, 'white paint'); M.quad('white paint', [[x0, b, z(b) + b0], [x0, y, z(y) + b0], [x0, y, z(y) + b1], [x0, b, z(b) + b1]]); M.quad('white paint', [[x0, y, z(y) + b1], [x1, y, z(y) + b1], [x1, b, z(b) + b1], [x0, b, z(b) + b1]]); M.quad('white paint', [[x0, b, z(b) + b0], [x1, b, z(b) + b0], [x1, y, z(y) + b0], [x0, y, z(y) + b0]]); };
      board(.16, .8, 681.97, 682.12); strip(.02, .16, 682.02, 'black paint'); board(-.73, .02, 681.97, 682.04); }
    // r8d: the small blocks stand on the head of the house wall, 2.16 ft apart, across a dark slit. The photograph has none over the recess.
    const h = y => Z('boat', 676.8, y);
    for (let y = -15; y < 15; y += 3) M.quad('black paint', [[676.9, y, h(y) - .5], [676.9, y + 3, h(y + 3) - .5], [676.9, y + 3, h(y + 3) - .34], [676.9, y, h(y) - .34]]);
    for (let k = -11; k <= 2; k++) { const y = 10.19 + 2.16 * k; if (Math.abs(y) < 14.9) M.box('white paint', 676.91, 677.05, y - .06, y + .06, h(y) - .58, h(y) - .2); } }
  // r8d: flat lined deckhead over the recess, level with the foot of the fascia. Fine dark lines run athwart.
  if (!K.coll) for (const s of [1, -1]) { const M = K.m(675, 'A', 'deckheads', s > 0 ? 'B' : 'D', s > 0 ? 'aft-a-deck-titanic.jpg, camera r8d: height and the run of the lines. Board width unread, 1.8 ft is the spacing of the six lines that show' : 'mirrored from starboard, not photographed', 'lined deckhead of the after recess'), zz = (x, y) => Z('boat', x, y) - .73;
    const face = (mat, x0, x1, y0, y1, d) => { const [a, b] = s > 0 ? [y0, y1] : [-y1, -y0]; M.quad(mat, [[x0, a, zz(x0, a) - d], [x0, b, zz(x0, b) - d], [x1, b, zz(x1, b) - d], [x1, a, zz(x1, a) - d]]); };
    for (let y = 15.05; y < 32.9; y += 6) { const b = Math.min(32.9, y + 6); face('white paint', 667.6, 681.96, y, b, 0); if (K.full) for (let x = 669.4; x < 681.5; x += 1.8) face('grey paint', x - .03, x + .03, y, b, .012); } }
  // Recess, starboard: a glazed folding leaf stands against each jamb, 1.55 ft wide. The house corner hides the inner jamb, so its place repeats the outer leaf,
  // the middle is open. Each leaf head follows the arched corner of the opening.
  for (const [a, b, out] of AFT_RECESS ? [[16.65, 18.2, 16.65], [23.26, 24.81, 24.81]] : []) {
    const x = 667.5, z = Z('A', x, a), M = K.m(667.6, 'A', 'houses', 'B', 'aft-a-deck-titanic.jpg, solved camera', 'folding leaf');
    const top = y => 8.33 - 1.55 + Math.sqrt(Math.max(0, 1.55 ** 2 - Math.max(0, Math.abs(y - 20.73) - (4.08 - 1.55)) ** 2));
    const n = K.full ? 8 : 2, ys = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
    const sheet = (xx, mat, y0, y1, lo, hi) => M.quad(mat, [[xx, y0, z + lo], [xx, y1, z + lo], [xx, y1, z + hi(y1)], [xx, y0, z + hi(y0)]]);
    for (let i = 0; i < n; i++) { sheet(x + (K.coll ? 0 : .07), K.coll ? 'w' : 'white paint', ys[i], ys[i + 1], 0, top); if (K.full) M.quad('white paint', [[x - .07, ys[i + 1], z], [x - .07, ys[i], z], [x - .07, ys[i], z + top(ys[i])], [x - .07, ys[i + 1], z + top(ys[i + 1])]]); }
    if (!K.full) continue;
    // tall dark pane on the outer side with the arched head, narrow light on the inner stile
    const dir = out === a ? 1 : -1, span = (p, q) => [out + dir * p, out + dir * q].sort((u, v) => u - v);
    const [g0, g1] = span(.18, 1.02), m = 5;
    for (let i = 0; i < m; i++) { const y0 = g0 + (g1 - g0) * i / m, y1 = g0 + (g1 - g0) * (i + 1) / m; sheet(x + .08, 'dark glass', y0, y1, 2.9, y => top(y) - .35); }
    for (const h of [3.65, 6.45]) M.box('white paint', x + .08, x + .1, g0, g1, z + h, z + h + .16);
    sheet(x + .08, 'dark glass', ...span(1.2, 1.38), 6.55, () => 7.25);
  }
  run(K, 'A', [...LO.A, ...HI.A.slice().reverse(), LO.A[0]], { h: H_A, mat: K.full ? 'white plate' : 'white paint', conf: 'B', src: PL + '; windows from Plate III and refs/earlier-film study', label: 'A deck house', g: 'houses', ops: [...aops,w([484.81,-18.2],2.65,0,7,'open'),w([484.01,22],2.65,0,7.8,'open')] });
  if (K.full) for (const [s, a, b] of SMOKERAIL) { const P = s < 0 ? LO.A : HI.A, src = 'The Shipbuilder 1911, figure 84 (Olympic): hand rail under the smoking room windows', C = P.filter(p => p[0] >= a - .2 && p[0] <= b + .2); for (let i = 0; i + 1 < C.length; i++) { const [p, q] = [C[i], C[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2) continue; const n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l].map(v => v * s), at = (t, d) => { const x = p[0] + (q[0] - p[0]) * t / l + n[0] * d, y = p[1] + (q[1] - p[1]) * t / l + n[1] * d; return [x, y, Z('A', x, y) + 2.95]; }, M = K.m(p[0], 'A', 'hand', 'B', src, 'hand rail'); rod(M, 'teak', at(.45, .3), at(l - .45, .3), .075, 8, 1); for (const t of l > 8 ? [.7, l / 3, l * 2 / 3, l - .7] : [.7, l - .7]) rod(M, 'brass', at(t, 0), at(t, .3), .05, 6); } }
  // grey panel beside the second side window: an opened leaf lying on the house side, read on rms-titanic-3
  if (K.full) for (const s of [1, -1]) { const x = 225.7, y = yA(x, s), M = K.m(x, 'A', 'houses', s > 0 ? 'B' : 'C', 'photograph rms-titanic-3: grey panel x 223.8 to 227.7 beside the window; taken as an opened leaf', 'opened window leaf'), z = Z('A', x, y); M.box('grey paint', 223.8, 227.6, Math.min(y + s * .02, y + s * .2), Math.max(y + s * .02, y + s * .2), z + 3.9, z + 8.2); }
  // ==== boat deck houses. The entrance keeps the numbers agreed with the stair thread
  const OH = 9.45, OF = 8, PB = PL + '; Boat Deck photographs FGY and FBD', dome = Array.from({ length: 28 }, (_, i) => { const a = (i + .5) / 28 * 2 * Math.PI; return [321.6 + 12.35 * Math.cos(a), 10.65 * Math.sin(a)]; }), gx = [0, 1, 2, 3, 4, 5].map(i => 348.7 + 6.05 * i);
  // The six inner cabin bays on each side on PLAN-A fall below the
  // officers' rooms. No pitch is given. Use the individual bay centres.
  const skidBays=[[220.9,229.5],[229.5,240],[243.4,253.7],[253.7,264.3],[267.2,279.7],[283.1,294.3]];
  const skids=skidBays.flatMap(([a,b])=>[1,-1].map(side=>
    w([(a+b)/2,23.2*side],1.15,.575,1.725,'port',{
      frame:'white paint',fw:.09,simple:true,segments:36,
      group:'skid-lights',src:'PLAN-A inner cabin bays. Mengot db-09 lines 60 to 80. Round lights, inferred placement and diameter. The 21 inches refer to the skylight below.'
    })));
  run(K, 'boat', [...LO.boatA, ...HI.boatA.slice().reverse(), LO.boatA[0]], { h: (x, y) => x < 308.2 ? OF : OH, mat: K.full ? 'white plate' : 'white paint', conf: 'B', src: PB, label: 'officers\' house, entrance and gymnasium', g: 'houses', ops: [...skids,...stair('boat').filter(o => !(o.at[0] > 336 && o.at[0] < 339.5 && o.at[1] > 28)), w([337.75, 28.6], 2.4, 0, 6.6, 'open'), w([344.05, 28.6], 2.1, 0, 6.68, 'open'), ...gx.map(x => w([x, 28.6], 2.40, 95.18-Z('boat',x,28.6), 100.27-Z('boat',x,28.6), 'arch', { gym:true, plate:.04, cross: 1, frame: 'dark frame' })), ...[15.4, 22.6].map(y => w([385.6, y], 2.5, 2.36, 7.53, 'arch', { cross: 1, frame: 'dark frame' })), ...[226, 234, 241, 249, 254.5, 270, 277, 287, 296, 303].flatMap(x => [w([x, 23.2], 1.9, 2.9, 6.6, 'win', PW), w([x, -23.2], 1.9, 2.9, 6.6, 'win', PW)]), w([261.5, 23.2], 2.6, 0, 6.5, 'door'), w([264.5, -23.2], 2.6, 0, 6.5, 'door'), ...[16.9, 20.3].flatMap(y => [w([220.5, y], 1.9, 4, 6.9, 'win', PW), w([220.5, -y], 1.9, 4, 6.9, 'win', PW)])].filter(o => o.w > .5) });
  roof(K, 'boat', [[220.5, -23.2], [308.3, -23.2]], [[220.5, 23.2], [308.3, 23.2]], OF, { over: .5, th: .3, conf: 'B', src: PB }); run(K, 'boat', [[308.3, 23.7], [308.3, -23.7]], { lo: OF, h: OH, conf: 'C', src: PB, g: 'houses', label: 'step in the roof' });
  roof(K, 'boat', LO.boatA.slice(2), HI.boatA.slice(2), OH, { over: .5, conf: 'B', src: PB, holes: [{ x0: 309, x1: 334.2, b0: -10.9, b1: 10.9, id: 'dome', loop: dome }] });
  // the fan trunks and casing stand above the roof as a low raised part under each funnel
  const deckRail = (d, L, h, o = {}) => rail(K, d, L, { h: 3, bars: 3, zf: (x, y) => Z(d, x, y) + h, ...o });
  { const z = h => (x, y) => Z('boat', x, y) + h, ring = (R, h, o) => run(K, 'boat', [...R.lo, ...R.hi.slice().reverse(), R.lo[0]], { h, conf: 'C', src: PB, g: 'houses', label: 'raised roof', ...o });
    // raised roof of the lounge and reading room, dome housings, casings
    const trim = {fw:.055,plate:.04,set:0,frame:'white paint',glass:'dark glass'};
    const low = x => w([x,16.2], 2.4, .27, 1.10, 'win', {...trim,bars:[2,1]});
    const lowSource = 'Plate III, Boat Deck. Odell looking aft from port on 11 April shows three low lights and three on the curve, the last divided. Width, sill and positions estimated from local edges. Other faces inferred.';
    const lw = (x, s, width=1.4, sill=.4, head=1.7, spec={}) =>
      w([x, fn(s<0?LOUNGE.lo:LOUNGE.hi)(x)], width, sill, head, 'win', {bars:[1,1], ...spec});
    const portLights = [
      [376.64,1.93,.26,1.12],[378.91,1.77,.30,1.15],[381.27,1.76,.30,1.15],
      [391.42,1.49,.30,1.09],[393.04,1.41,.26,1.09],[396.42,2.29,.24,1.04]
    ].map(([x,width,sill,head])=>lw(x,-1,width,sill,head,
      {...trim,bars:[x>395?2:1,1]}));
    const repeated = [416,423.8,425.1,431.65,438.4,439.7,444.4,445.7,452.3,459.1,460.4,463.2,465.4,467.6]
      .flatMap(x=>[1,-1].map(s=>lw(x,s)));
    ring(LOUNGE,3.2,{g:'lounge-lights',conf:'D',src:lowSource,
      ops:K.coll?[]:[...portLights,...repeated,...[391,399,407].map(low)]});
    roof(K, 'boat', LOUNGE.lo, LOUNGE.hi, 3.2, { conf: 'B', src: PB, over: .04, mat: 'planking' });
    ring(CAS3, 9.3, { ops: [w([476, 20], 1.9, 3, 6, 'win'), w([486, 20], 1.9, 3, 6, 'arch'), w([488.5, 18.65], 2.5, 0, 6.5, 'door'), w([484.5, -14.6], 2.5, 0, 6.5, 'door'), w([478, -16.4], 1.9, 3, 6, 'win')], lo: -DROP }); roof(K, 'boat', CAS3.lo, CAS3.hi, 9.3, { conf: 'C', src: PB });
    ring(TANK, 9.3, { ops: [w([529, -22.8], 2.5, 0, 6.5, 'door'), w([534.5, 22.5], 2.5, 0, 6.5, 'door'), ...[519, 525].map(x => w([x, 22.5], 1.3, 4.5, 5.8, 'port', { frame: 'brass', fw: .1 })), ...[519, 537].map(x => w([x, -22.8], 1.3, 4.5, 5.8, 'port', { frame: 'brass', fw: .1 })), ...[-16, 16].map(y => w([514, y], 1.3, 4.5, 5.8, 'port', { frame: 'brass', fw: .1 })), /* r8c: after wall from both Barker prints, parts/exterior-top/r8c/notes.md. Heights hang from the roof edge. The foot of the lower lights is hidden by the raised roof, inferred */ ...[[16.4, 19.6, 16.5], [-14.5, -20.6, -17.25]].flatMap(([a, b, c]) => [w([541.8, a], 2.2, 4.05, 7.77, 'arch', { bars: [1, 1], frame: 'dark frame' }), w([541.8, b], .95, 6.36, 7.31, 'port', { frame: 'brass', fw: .1 }), w([541.8, c], 2.4, 2.05, 3.88, 'arch', { rise: .75, frame: 'dark frame' })])] }); roof(K, 'boat', TANK.lo, TANK.hi, 9.3, { conf: 'C', src: PB }); ring(DOME2, 3.6, { conf: 'D' }); roof(K, 'boat', DOME2.lo, DOME2.hi, 3.6, { conf: 'D', src: PB });
    // smoking room roof and the casing round funnel 4: heights and places from the port side photograph of Titanic (src/hull/checks/portcam.mjs). Starboard repeats port
    const PC = 'photograph titanic-portside-second-class-boat-deck, measured with src/hull/checks/portcam.mjs', hr = (x, y) => w([x, y], 1.9, .78, 1.66, 'arch', { rise: .86, frame: 'dark frame', fw: .08 }), tl = (x, y) => w([x, y], 1.65, 3.7, 6.4, 'win', { frame: 'dark frame', fw: .1 });
    const smokeSource = PL + '. Plate III gives the smoking room footprint. ' + PC +
      ' records the aft port corner and adjoining port lights. The opposite lights repeat them. Hidden edges and the 0.04 ft rim are inferred.';
    ring(SMOKE, ROOFH.smoke - .35, { src: smokeSource, conf: 'C', g:'smoking-walls',
      ops: [624.1, 629.6, 634.65 /* r8b: port print, refitted camera. 635.4 also ran into the round corner */].flatMap(x => [hr(x, 28.2), hr(x, -28.5)]) });
    roof(K, 'boat', SMOKE.lo, SMOKE.hi, ROOFH.smoke - .35, { conf:'D', src:smokeSource, g:'smoking-roof', over:.04, mat:'planking' });
    run(K, 'boat', [...TURB.lo, ...TURB.hi.slice().reverse(), TURB.lo[0]], { h: 9.5, lo: ROOFH.smoke, conf: 'B', src: PC, g: 'houses', label: 'turbine room casing', ops: [w([577.6, 10.6], 2.4, 2.75, 8.2, 'door', { plain: true }), w([616, -1], 2.1, 2.75, 8.2, 'door', { mat: 'white paint', lite: 0, plain: true }) /* r8c: one narrow door on the plan and in the port print. The dark mass is the covered stack in top.mjs */, ...[10.6, -9.8].flatMap(y => /* r8b: stations from both Barker prints. The two round marks above are brackets, not lights, see roofs.mjs */ [w([608.3, y], 2.4, 2.75, 8.1, 'door', { mat: 'white paint', lite: 0, plain: true }), tl(594.1, y), tl(597.2, y), tl(600, y)])] }); roof(K, 'boat', TURB.lo, TURB.hi, 9.5, { conf: 'B', src: PC });
    ring(SEC, 8.5, { ops: [w([643.6, 9.8], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), w([649.5, 9.8], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), w([643.6, -10.3], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), w([649.5, -10.3], 2.33, 2.4, 7.2, 'arch', { cross: 1, frame: 'dark frame' }), w([658.4, 9.8], 3, 0, 6.6, 'door'), w([658.4, -10.3], 3, 0, 6.6, 'door'), w([667.2,0],2.5,4.17,7.56,'arch',{frame:'dark frame',cross:1}), ...[-7.23,7.23].map(y=>w([667.2,y],1.3,6.09,7.39,'port',{frame:'brass',fw:.1}))] }); roof(K, 'boat', SEC.lo, SEC.hi, 8.5, { conf: 'C', src: PB }); 
    // Plate III places the lift between the two stairs. The after returns
    // are separate on the plan. Their shadowed faces show on both prints.
    const liftSource = PL + '. Second class lift between stairs. Width from the lift symbol. Height B, 16.35 ft above Boat from Plate III elevation and the Welch and Cherbourg profiles. Side detail inferred.';
    const G = rect(646,658,-3.45,3.45);
    ring(G,16,{lo:8.85,conf:'C',src:liftSource,g:'lift-gear',label:'lift gear house'});
    roof(K,'boat',G.lo,G.hi,16,{conf:'C',src:liftSource,g:'lift-gear',over:.22});
    const faceSource = 'Welch 2 April and Cherbourg 10 April 1912. Two shaded faces beside the lift in the stern views. Plate III gives the after returns. Recess depth and backing material inferred.';
    for(const y of [-7.35,6.85]){
      const x=667.2, back=664.35, half=2.92, clear=2.6;
      const shell={g:'lift-returns',conf:'C',src:faceSource,label:'second class roof returns'};
      const R=rect(back,x,y-half,y+half);
      const points=[[x,y+clear],[x,y+half],[back,y+half],[back,y-half],[x,y-half],[x,y-clear]];
      run(K,'boat',points,{...shell,lo:8.85,h:13.35});
      // White cheeks and a recessed solid back. No through opening.
      run(K,'boat',[[x,y-clear],[x-.48,y-clear],[x-.48,y+clear],[x,y+clear]],
          {...shell,lo:8.85,h:13.35,g:'lift-backs',conf:'D',mat:'grey paint'});
      roof(K,'boat',R.lo,R.hi,13.35,{...shell,over:.045,th:.24});
    }
    const R2 = rect(427.5, 450, -6.5, 6.5); run(K, 'boat', [...R2.lo, ...R2.hi.slice().reverse(), R2.lo[0]], { h: 5, lo: 3.5, conf: 'C', src: PB, g: 'houses', label: 'raised roof over the lounge' }); roof(K, 'boat', R2.lo, R2.hi, 5, { conf: 'C', src: PB });
    if (!K.coll) { const r = (P, h, o) => rail(K, 'boat', P, { h: 3, bars: 3, zf: z(h + .35), ...o }), box = (R, i = .2) => [[R.lo[0][0] + i, R.lo[0][1] + i], [R.lo[1][0] - i, R.lo[1][1] + i], [R.hi[1][0] - i, R.hi[1][1] - i], [R.hi[0][0] + i, R.hi[0][1] - i], [R.lo[0][0] + i, R.lo[0][1] + i]];
      r([[472.2, -16.2], [484.3, -16.2], [484.3, -10], [502.5, -10], [502.5, 12.6], [495.8, 12.6], [495.8, 17.1], [488.3, 17.1], [488.3, 19.8], [472.2, 19.8]], 9.3); const tank = box(TANK);
      /* r9: posts 3 ft high about 4.8 ft apart in both Barker prints, one thin line at the top to starboard, no bar between */ r([[541.6,-10],...tank.slice(2),tank[1],[541.6,-12.6]],9.3,{bars:1,step:4.8,conf:'B',src:'boat-deck-of-titanic: posts and one top line. titanic-portside-second-class-boat-deck: posts only'});
      // Rail returns stop at the two cheeks. Only the gap has transverse bars.
      r([[664.35,-10.1],[640.5,-10.1],[640.5,9.6],[664.35,9.6]],8.5,{skipFirst:true,skipLast:true});
      r([[667,-4.43],[667,3.93]],8.5,{skipFirst:true,skipLast:true});
      r([[308.6, 23], [308.6, 28.4], [334.8, 28.4], [334.8, 31.7], [343.2, 31.6], [345.5, 30.9], [346.6, 29.6], [346.7, 28.4], /* r9: five posts read on titanic-outdoor-gym, 4.6 ft apart; the sixth is the corner post */ [354.34, 28.4], [358.94, 28.4], [363.53, 28.4], [368.13, 28.4], [372.73, 28.4], [385.4, 28.4], [385.4, -10.4], [340.4, -10.4], [340.4, -28.4], [308.6, -28.4], [308.6, -23]], OH, { h: 2.85, bars: 2, step: 7 }); both([[220.3, 22.9], [308.2, 23]], P => r(P, OF - .05)); } }
  // ==== rails of the open decks
  both([[347.5, 46.6], [533, 46.6]], P => rail(K, 'boat', P, { h: 4, cap: 1 })); { /* r7: the corner at the deck step is rounded, radius 1 ft, with a broad painted cap (both Barker Boat Deck views) */ const o = { ...{ h: 3.72, bars: 5, bz: [1.3, 1.86, 2.41, 2.97, 3.72], cap: 1, capMat: 'white paint', conf: 'C', src: 'titanic-portside-second-class-boat-deck: the rail top at the deck step by X 671 is white; starboard mirrored' }, capR: .18 }; both([[667.5, 46.6], [670.8, 46.6], [670.8, 33.7]], P => rail(K, 'boat', P, o)); both([[670.8, 33.7], [670.834, 33.441], [670.934, 33.2], [671.093, 32.993], [671.3, 32.834], [671.541, 32.734], [671.8, 32.7]], P => rail(K, 'boat', P, { ...o, noPost: true })); both([[671.8, 32.7], [681.7, 32.7]], P => rail(K, 'boat', P, o)); } 
  // r8d: four bars under the teak over the toe board, posts 4.77 ft apart, read on aft-a-deck-titanic.jpg at five posts
  for(const [a,b] of [[-32.7,-18.3],[-15.7,-12.36],[-12.36,30.57],[30.57,32.7]]) /* starboard ladder gap closed, see CREW_LADDERS */
    rail(K,'boat',[[681.7,a],[681.7,b]],{h:3.72,cap:1,capR:.16,bars:5,bz:[1.3,1.86,2.41,2.97,3.72],step:4.77,conf:'B',src:'aft-a-deck-titanic.jpg, camera r8d. Outboard of Y 21 and to port repeated',skipFirst:a===-32.7||a===-12.36||a===30.57,skipLast:b===32.7});
  for(const {bottom:[x,y,z],top:[,,zt]} of CREW_LADDERS){
    const M=K.m(x,'A','crew-ladders','D','Accommodation description line 18. Two vertical iron ladders at the after edge. Exact spacing unknown.','crew access to Boat deck');
    if(K.coll){
      M.quad('w',[[x,y-1,z],[x,y+1,z],[x,y+1,zt],[x,y-1,zt]]);
      // The visitor must choose Climb before crossing the drop.
      rail(K,'boat',[[681.7,y-1.3],[681.7,y+1.3]],{h:3.2});
      continue;
    }
    for(const dy of [-1,1]){
      rod(M,'white paint',[x,y+dy,z],[x,y+dy,zt+3.1],.067,6);
      rod(M,'white paint',[x,y+dy,zt+3.1],[681.7,y+1.3*dy,zt+3.1],.067,6);
    }
    const n=Math.round((zt-z)/.89);
    for(let i=1;i<=n;i++)rod(M,'black paint',[x,y-1,z+(zt-z)*i/n],[x,y+1,z+(zt-z)*i/n],.06,5);
  }
  for(const y of MID_STAIRS){
    const src=PL+', treads alongside the deck chair store and officers mess. ACC line 19. Rise direction inferred from the landing.';
    ladderSteps(K,'A',[484,y,Z('A',484,y)],[476.5,y,Z('boat',476.5,y)],2.55,{conf:'C',src});
    const s=Math.sign(y);
    rail(K,'boat',[[476.5,y+1.54*s],[484.12,y+1.54*s],[484.12,y-1.54*s],[476.5,y-1.54*s]],{conf:'D',h:3.35,bars:3,step:3.8,src});
  }
  if (K.coll) both([[244.5, 46.8], [667.5, 46.8]], P => rail(K, 'boat', P, { h: 4 }));
  { /* r7, poop-deck-from-boat-deck: the two visible well corners are rounded, radius 1.5 ft (port mirrored); coaming plate 1 ft */ const o = { h: 3.57, cap: 1, bars: 5, bz: [1.61, 2.07, 2.51, 2.96, 3.57], toe: 1, conf: 'B', src: 'poop-deck-from-boat-deck (Barker, 11 April): four bars under the teak over a toe plate, counted at two posts. r8d: heights, posts 4.45 ft apart and the plan position from aft-a-deck-titanic.jpg and Plate III' }, arc = { ...o, noPost: true, bend: true };
  both([[685.7, 46.7], [685.7, 31.7], [695.4, 31.7], [695.4, 24.2], [707.2, 24.2], [707.2, 14.8], [707.2, 11.6]], P => rail(K, 'A', P, o));
  both([[707.2, 11.6], [707.251, 11.212], [707.401, 10.85], [707.639, 10.539], [707.95, 10.301], [708.312, 10.151], [708.7, 10.1]], P => rail(K, 'A', P, arc)); both([[708.7, 10.1], [710.7, 10.1]], P => rail(K, 'A', P, o)); both([[710.7, 10.1], [728.5, 10.1]], P => rail(K, 'A', P, { ...o, step: 4.45, skipFirst: true, skipLast: true })); both([[728.5, 10.1], [732.7, 10.1]], P => rail(K, 'A', P, o));
  both([[732.7, 10.1], [733.088, 10.049], [733.45, 9.899], [733.761, 9.661], [733.999, 9.35], [734.149, 8.988], [734.2, 8.6]], P => rail(K, 'A', P, arc)); rail(K, 'A', [[734.2, -8.6], [734.2, 8.6]], { ...o, skipFirst: true, skipLast: true }); }
  for (const P0 of [[[720.7, 22.8], [722.4, 20.9], [724.5, 19.5], [730.7, 16.37]], [[732.9, 14.96], [734.7, 13.8]]]) both(P0, P => rail(K, 'B', P, { h: 3.8, cap: 1 })); /* gap for the ladder at X 732 */ both([[721, 43.3], [721, 23]].map(([x, y]) => [x - .3, y]), P => rail(K, 'B', P, { h: 3.8, cap: 1 })); rail(K, 'B', [[734.7, -13.8], [734.7, 13.8]], { h: 3.8, cap: 1, skipFirst:true, skipLast:true });
  endStructure(K);
  // ==== ladder of the bridge front
  ladderSteps(K,'C',[171.5,-11.5,Z('C',171.5,-11.5)],[177,-11.5,Z('B',177,-11.5)],2.6,{src:PL+', lower foot and tread spacing inferred',conf:'D'});
}
