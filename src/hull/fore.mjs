// SPDX-License-Identifier: GPL-3.0-or-later
// Forward superstructure and bridge, x 165 to 228. Inventory with sources: parts/hull/inventory-superstructure-forward.md. Feet.
import { ladderSteps } from './ends.mjs';
import { S, hullY, EBS, MID_STAIRS, mastCuts, pipeCuts } from './model.mjs'; import { Z, DROP, run, area, roof, rail, steps, fn, mirror, rod, tube, lathe, move, fitting, slab, mould, sweep, CAP, spline } from './kit.mjs'; import { Mesh } from '../lib/panel.js';
const P = 'Shipbuilder 1911 plans (refs/below/plans)', S3 = 'photograph rms-titanic-3 (starboard bow, April 1912), read with src/hull/checks/photoray.mjs', FA = 'photograph titanic-s-forward-a-deck', PS = P + '; ' + S3;
const arc = (cx, cy, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
// rounded front corner of a house, from the front to the side, starboard, as x rising pairs
export const corner = (x, y, r, n = 6) => arc(x + r, y - r, r, 180, 90, n);
export const FRONT_A = corner(195.2, 31.1, 2.5), FRONT_B = corner(186.3, 31, 1.7, 5);
// Side of A deck before the glazed screen. The corner is Y46.2 in titanic-s-forecastle and on Plate III.
// Straight from there to Y47 at X212 is inferred.
export const sideA = x => 46.2 + .8 * Math.min(1, Math.max(0, (x - 185.5) / 26.5));
export const WHEEL = { lo: [[205.4, -13.4], [212.5, -13.4], [212.52, -11.6], [215.7, -11.6], [215.72, -13.4], [220.5, -13.4]], hi: [[205.4, 13.4], [212.5, 13.4], [212.52, 11.6], [215.7, 11.6], [215.72, 13.4], [220.5, 13.4]] };
export const STAIRS = { boat: [208.9, 215.7, 31.9, 34.7], A: [197.5, 204.2, 31.9, 34.7] };   // floor openings, both sides
export const CASING = { x0: 197.3, x1: 215.6, y: 35.9, r: 1.5, door: 206.8 };
export const stairHoles = d => (STAIRS[d] ? [1, -1].map(s => ({ x0: STAIRS[d][0], x1: STAIRS[d][1], b0: s > 0 ? STAIRS[d][2] : -STAIRS[d][3], b1: s > 0 ? STAIRS[d][3] : -STAIRS[d][2], id: 'stair' })) : []).concat(d==='boat'?MID_STAIRS.map(y=>({x0:476.5,x1:484,b0:y-1.42,b1:y+1.42,id:'mid-stair'})):[],mastCuts(d),pipeCuts(d));
export function build(K, frontHouse) {
  const F = K.full, L = K.light, C = K.coll, w = (at, wd, b0, b1, kind = 'win', o = {}) => ({ at, w: wd, b0, b1, kind, ...o }), both = f => { f(1); f(-1); }, way = (s, Q) => s > 0 ? Q : Q.map(([x, y]) => [x, -y]).reverse();
  const hy = (d, x) => hullY(x, Z(d, x) - DROP), W = 'white paint', WP = F ? 'white plate' : W, G = (x, d, g, conf, src, label) => K.m(x, d, g, conf, src, label);
  const cap = (d, Q, h, o) => { if (!C) sweep(K, d, Q.map(([x, y]) => [x, y, Z(d, x, y) + h]), F ? CAP : [[.25, .12], [-.25, .12]], 'teak', o.g || 'bulwarks', o.conf || 'C', o.src, 'cap rail'); };
  // bulwark with two faces, rail, and foot moulding. The way runs with the outside on its right
  const bul = (d, Q, h, o = {}) => { const e = { g: 'bulwarks', conf: 'C', label: 'bulwark', mat: WP, ...o, h }; run(K, d, Q, { ...e, lo: o.lo ?? 0 }); if (F) { const q = Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * .12, p[1] + (b[0] - a[0]) / l * .12]; }); run(K, d, q.reverse(), { ...e, ops: (o.ops || []).map(p => ({ ...p, back: 1, glass: null, at: p.inner || p.at })), lo: -DROP }); } cap(d, o.capPath || Q, h, o); };
  // round stays from the bulwark to the deck, FA
  const stays = (d, Q, h, src, conf, out = 2.5, low = .35, r = .07) => { if (!F) return; for (const [x, y, nx, ny] of Q) { const M = G(x, d, 'stays', conf, src, 'bulwark stay'), z = Z(d, x, y), a = [x + nx * .16, y + ny * .16, z + h - low], b = [x + nx * out, y + ny * out, Z(d, x + nx * out, y + ny * out) + .05]; rod(M, W, a, b, r, 7); lathe(M, W, [[.24, 0], [.24, .05], [.12, .09]], 8, move([b[0], b[1], b[2] - .05])); } };
  const post = (d, x, y, h, b, conf, wx = .62) => { const z = Z(d, x, y), M = G(x, d, 'posts', conf, PS, 'promenade post'); // The three forward posts reach the sloping deckhead. The side posts stop at their brackets.
    const head=(u,v)=>h===null?Z('boat',x+u,y+v)-DROP:z+h;
    if (C) return M.box('w', x - .3, x + .3, y - .3, y + .3, z + b, head(0,0), 'bt'); if (L) return M.box(W, x - .3, x + .3, y - .3, y + .3, z + b, head(0,0), 'bt'); const e = wx / 2, c = .09, R = [[-e, -e + c], [-e + c, -e], [e - c, -e], [e, -e + c], [e, e - c], [e - c, e], [-e + c, e], [-e, e - c]]; for (let i = 0; i < 8; i++) { const p = R[i], q = R[(i + 1) % 8]; M.quad(W, [[x + p[0], y + p[1], z + b], [x + q[0], y + q[1], z + b], [x + q[0], y + q[1], head(...q)], [x + p[0], y + p[1], head(...p)]]); } };
  // ==== Boat Deck: bridge front in one smooth line, plate from below the deck edge to the rail
  const yi = 42.2, XC = 201.9, XE = 205.2, YC = 48.8, XL = [199.9, 204.6], eI = EBS.findIndex(p => p[1] > yi), eP = (() => { const [a, b] = [EBS[eI - 1], EBS[eI]], t = (yi - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, yi]; })(), inB = [...EBS.slice(0, eI).filter(p => p[1] < yi - .05), eP], cabF = [eP, ...EBS.slice(eI).filter(p => p[1] !== 43.5 && p[1] > yi + .05).map(([x, y]) => [x, y + YC - 47])];
  both(s => bul('boat', way(s, [[185.4, 13.9], ...inB.slice(1)].reverse()), 5.3, { capPath: s > 0 ? inB.filter(p => p[1] <= 38.75).reverse() : undefined, src: PS + ' and titanic-s-forecastle', conf: 'B', mat: W, lo: -.55, join: [{ at: [185.4, 13.9 * s], n: [-1, 0] }] }));
  // Only the starboard hollow shoulder can be read in titanic-s-forecastle.
  // Keep the plan curve below it. The plate returns to the cab at Y42.2.
  if (!C) {
    const source = 'titanic-s-forecastle [210,325,299,395]. Starboard only. Thickness and section inferred.';
    const m = G(194.65, 'boat', 'cab-shoulder', 'D', source, 'inboard shoulder of bridge wing');
    const station = fn(inB.map(([x, y]) => [y, x]));
    const rise = spline([[38.75, 0], [40, .25], [40.95, .60], [41.75, 1.48], [42.2, 2.50]], F ? .12 : .4);
    const lip = rise.map(([y, h]) => {
      const x = station(y), z = Z('boat', x, y) + 5.3;
      return { x, y, z, top: z + h };
    });
    for (let i = 1; i < lip.length; i++) {
      const a = lip[i-1], b = lip[i];
      for (const dx of [0, .12]) {
        const face = [[a.x + dx, a.y, a.z], [b.x + dx, b.y, b.top], [b.x + dx, b.y, b.z]];
        if (i > 1) face.splice(1, 0, [a.x + dx, a.y, a.top]);
        m.quad(W, dx ? face.reverse() : face);
      }
    }
    const edge = lip.reverse().map(p => [p.x, p.y, p.top]);
    sweep(K, 'boat', edge, F ? CAP : [[.25, .12], [-.25, .12]], 'teak', 'cab-shoulder', 'D', source);
  }
  const O = { conf: 'B', src: PS, g: 'bridge', label: 'navigating bridge shelter', mat: W }, nine = Array.from({ length: 9 }, (_, i) => 12.5 - 3.125 * i), SH = 7.75, sash = { frame: 'teak', fw: .13, plate: 0, set: .1 };
  { const x = 185.4, xi = 185.8, side = [191.65]; run(K, 'boat', [[x, 13.9], [x, -13.9]], { ...O, h: SH, lo: -.55, ops: nine.map(y => w([x, y], 2.35, 4.13, 7.18, 'win', sash)) }); both(s => run(K, 'boat', way(s, [[x + .12, 13.9], [x, 13.9]]), { ...O, conf: 'C', h: SH, lo: 5.25 })); both(s => run(K, 'boat', way(s, [[195.2, 13.9], [x + .12, 13.9]]), { ...O, conf: 'C', h: SH, lo: -DROP, ops: side.map(X => w([X, 13.9 * s], 5.9, 4.13, 6.95, 'win', sash)) }));
    if (F) { run(K, 'boat', [[xi, -13.88], [xi, 13.88]], { ...O, h: SH, ops: nine.map(y => w([xi, y], 2.35, 4.13, 7.18, 'win', { glass: null, reveal: .02 })) }); both(s => { run(K, 'boat', way(s, [[xi, 13.6], [195.2, 13.6]]), { ...O, conf: 'C', h: SH, ops: side.map(X => w([X, 13.6 * s], 5.9, 4.13, 6.95, 'win', { glass: null, reveal: .02 })) }); const M = G(195, 'boat', 'bridge', 'C', PS, 'navigating bridge shelter'), z = Z('boat', 195, 13.7); M.box(W, 195.15, 195.45, s > 0 ? 13.5 : -14, s > 0 ? 14 : -13.5, z, z + SH, 'bt'); });
      const M = G(x, 'boat', 'bridge', 'B', PS, 'navigating bridge shelter'), at = (q, b, k = 0) => [x + k, -q, Z('boat', x, q) + b]; slab(M, W, at, -13.9, 13.9, 7.32, 7.48, -.06, 0); } }
  // roof over shelter and wheelhouse. Its edge slants out to the officers' house
  const RO = { conf: 'B', src: S3, over: .35, mat: 'roof', th: .7 }, HI = [[185.2, 14.05], [210, 14.05], [220.45, 23.2]]; roof(K, 'boat', HI.map(([x, y]) => [x, -y]), HI, SH, RO);
  const edge = [[185.2, -14.4], [210.1, -14.4], [220.5, -23.55]], ring = [...edge.slice().reverse().map(([x, y]) => [x, -y]), ...edge]; if (F) sweep(K, 'boat', ring.map(([x, y]) => [x, y, Z('boat', x, y) + 8.28]), [[0, 0], [.1, 0], [.14, .06], [.1, .13], [0, .15]], 'dark frame', 'roofs', 'C', S3, 'roof edge moulding');
  if (!C) { const zr = (x, y) => Z('boat', x, y) + 8.45; rail(K, 'boat', [[220.3, 22.9], [210.2, 14], [210.2, -14], [220.3, -22.9]], { h: 3.4, bars: 3, zf: zr, conf: 'C', src: S3 }); }
  // wheelhouse, flat front
  { const lo = WHEEL.lo, hi = WHEEL.hi, sd = { frame: 'teak', fw: .15, plate: .08 }; run(K, 'boat', [...lo, ...hi.slice().reverse(), lo[0]], { conf: 'D', src: 'records/rooms-bridge-wheelhouse.json: flat front and five windows on Titanic (secondary sources), size after the 1911 plan', g: 'bridge', label: 'wheelhouse', mat: W, h: SH, ops: [...[-2, -1, 0, 1, 2].map(i => w([205.4, 4.7 * i], 2.7, 3.4, 6.6, 'win', sd)), ...[1, -1].flatMap(s => [w([209, 13.4 * s], 2.3, 3.4, 6.6, 'win', sd), w([214.1, 11.6 * s], 2.5, 0, 6.6, 'door')])] }); }
  // grey panelled trunk in front of funnel 1, over the fan trunk of the plans
  { const x0 = 222, x1 = 228, y = 5.8, zf = (x, q) => Z('boat', x, q) + 8.55, o = { conf: 'D', src: S3 + ': grey panels between white posts. What it was is not known; it stands over the fan trunk of the 1911 plan', g: 'roof-gear', label: 'panelled trunk', mat: F ? 'grey paint' : W, lo: 0, zf }; run(K, 'boat', [[x0, -y], [x1, -y], [x1, y], [x0, y], [x0, -y]], { ...o, h: 3.7 }); const M = G(224, 'boat', 'roof-gear', 'D', o.src, o.label), z = zf(225, 0) + 3.7; M.box(C ? 'w' : W, x0 - .12, x1 + .12, -y - .12, y + .12, z - .16, z + .06); if (F) { for (let i = 0; i <= 4; i++) { const q = -y + i * 2 * y / 4; M.box(W, x0 - .1, x0, q - .1, q + .1, zf(x0, q) - .1, z - .1, 'tb'); } for (const s of [1, -1]) for (const x of [x0 + .1, 225, x1 - .1]) M.box(W, x - .1, x + .1, s > 0 ? y : -y - .1, s > 0 ? y + .1 : -y, zf(x, y) - .1, z - .1, 'tb'); M.box(W, x0 - .1, x0, -y, y, zf(x0, 0) - .15, zf(x0, 0) + .15, 'tb'); } }
  // wing cabs. Front and side are one plate with the bulwark, from below the deck edge to the roof
  // The cabs stand 1.8 ft out from the ship's side. The side light recess lies wholly in that overhang, under and abaft the cab
  both(s => { const o = { conf: 'B', src: PS + ' and titanic-s-forecastle', g: 'bridge', label: 'bridge wing cab', mat: W }, e = .012, H = 7.9, L0 = 4.35, w0 = 4.43, w1 = 7.35, t = .12, op = [w([202.25, YC * s], 4.7, 1.2, 3.2, 'win', { glass: null, reveal: .1 })];
    const ops = [w([198.7, (YC + e) * s], 2.5, w0, w1, 'win', sash), w([194.71 - e, 45.23 * s], 2.53, w0, w1, 'win', { ...sash, split: .5 })], F0 = cabF.slice().reverse(), ins = (x, y) => ops.map((q, k) => ({ ...q, at: k ? [x, 45.23 * s] : [198.7, y * s], glass: null, reveal: .02 })), fr = [194.72, 47];
    run(K, 'boat', way(s, [[XE, 47], [XE, YC], ...F0.filter(p => p[1] > 47), fr]), { ...o, h: L0, lo: -.24, ops: op }); run(K, 'boat', way(s, [fr, eP]), { ...o, h: L0, lo: -.55 });
    run(K, 'boat', way(s, [[XC, YC + e], ...F0.map(([x, y]) => [x - e, y + (y > YC - .1 ? e : 0)])]), { ...o, h: H, lo: L0, ops });
    const after = (x, back, y1) => { const f = P => way(s, back ? P.slice().reverse() : P), q = { ...o, conf: 'C', h: H }; run(K, 'boat', f([[x, yi], [x, 47.1]]), { ...q, lo: back ? 0 : -DROP, ops: [w([x, 44.65 * s], 2.2, w0, w1, 'win', back ? { glass: null, reveal: .02 } : sash)] }); run(K, 'boat', f([[x, 47.1], [x, y1]]), { ...q, lo: 3.3 }); }; after(XC, 0, YC);
    // floor and underside of the overhang
    { const M = G(199.5, 'boat', 'bridge', 'B', o.src, o.label), N = 4, x0 = 194.8, a = 46.9, b = YC - .02, zz = x => Z('boat', x, 47); for (let i = 0; i < N; i++) { const p = x0 + (XE - .02 - x0) * i / N, q = x0 + (XE - .02 - x0) * (i + 1) / N, P = [[p, a * s, zz(p)], [q, a * s, zz(q)], [q, b * s, zz(q)], [p, b * s, zz(p)]]; M.quad(C ? 'w' : 'grey paint', s > 0 ? P : P.slice().reverse()); const Q = P.map(v => [v[0], v[1], v[2] - .24]); M.quad(C ? 'w' : W, s > 0 ? Q.reverse() : Q); } }
    if (F) { run(K, 'boat', way(s, [[194.86, yi], [194.86, YC - t], [XL[0] - .1, YC - t]]), { ...o, h: L0 }); run(K, 'boat', way(s, [[194.86 + e, yi], [194.86 + e, YC - t - e], [XC, YC - t - e]]), { ...o, h: H, lo: L0, ops: ins(194.86 + e, YC - t - e) }); run(K, 'boat', way(s, [[XL[0] - .1, YC - t], [XE - t, YC - t], [XE - t, 47.05]]), { ...o, h: L0, lo: 3.3 }); after(XC - .14, 1, YC - .14); }
    cap('boat', way(s, [[XE, 47], [XE, YC], [XC + .02, YC]]), L0, { src: PS, conf: 'C' });
    // the inboard side is open: only the two corner posts, as the port cab shows
    for (const x of [194.74, XC - .3]) { const M = G(x, 'boat', 'bridge', 'B', S3 + ' (port cab)', 'bridge wing cab'), z = Z('boat', x, yi); M.box(C ? 'w' : W, x, x + .3, s > 0 ? yi - .02 : -yi - .2, s > 0 ? yi + .2 : -yi + .02, z, z + H, 'bt'); }
    const xs = [[194.6, 0], [XC + .1, 0]]; roof(K, 'boat', xs.map(([x]) => [x, s > 0 ? yi : -YC]), xs.map(([x]) => [x, s > 0 ? YC : -yi]), H, { over: .4, th: .22, mat: W, conf: 'B', src: PS });
    if (!C) { const M = G(199.3, 'boat', 'bridge', 'D', 'small object on the cab roof in ' + S3 + '; plain form', 'signal lamp'), at = [198, 45.5 * s, Z('boat', 198, 45.5) + H + .22]; lathe(M, W, [[.5, 0], [.5, .12], [.16, .16], [.16, .7]], F ? 12 : 6, move(at)); lathe(M, F ? 'dark glass' : W, [[.36, .7], [.4, .8], [.4, 1.35], [.36, 1.45]], F ? 12 : 6, move(at)); lathe(M, W, [[.42, 1.45], [.3, 1.62], [.01, 1.72]], F ? 12 : 6, move(at)); }
    // side light recess: casing (form assumed), black inside, lamp, ledge below
    { const X0 = XL[0], X1 = XL[1], z = Z('boat', 202, 47), M = G(203, 'boat', 'light-casing', 'D', S3 + '. Casing, ledge, lamp and depth inferred.', 'side light fittings'), b0 = z + 1.2, b1 = z + 3.2, y = YC, d = 1.7; if (C) M.box('w', X0 - .1, XE - .02, s > 0 ? y - d : -y + .02, s > 0 ? y - .02 : -y + d, z, b1 + .1, 'b'); if (F) { M.box(W, X0 - .1, XE - .13, s > 0 ? y - d : -y + .02, s > 0 ? y - .02 : -y + d, z, b1 + .1, s > 0 ? 'bs' : 'bp'); 
      const opening = G(203, 'boat', 'light-recess', s > 0 ? 'A' : 'C', S3 + (s > 0 ? ' [2411,1837,2440,1863]' : '. Port opening by symmetry.'), 'side light opening');
      // Only the mouth is visible. The deeper returns and back go with the casing.
      const recess = (target, a, b, skip) => {
        const N = new Mesh();
        N.box('black paint', X0, X1, s > 0 ? a : -b, s > 0 ? b : -a, b0, b1, skip);
        const q = N.parts['black paint'];
        for (let i = 0; i < q.idx.length; i += 3) [q.idx[i], q.idx[i+1]] = [q.idx[i+1], q.idx[i]];
        q.nor = q.nor.map(v => -v);
        target.add(N, p => p);
      };
      recess(opening, y - .1, y, 'sp');
      recess(M, y - d + .1, y - .1, s > 0 ? 's' : 'p');
      /* r8: after end and near the mouth. rms-titanic-3 has a light spot at native px 2414 to 2422, 1853 to 1862, on the mouth plane X 203.5. Article 2 of the collision regulations asks for a screen 3 ft forward of the lamp, here 4.2 ft. */ const c = [204.1, (y - .52) * s, b0]; lathe(M, 'black paint', [[.5, 0], [.5, .25], [.42, .3]], 14, move(c)); lathe(M, s > 0 ? 'green glass' : 'red glass', [[.38, .3], [.42, .5], [.42, 1.05], [.38, 1.2]], 14, move(c)); lathe(M, 'black paint', [[.46, 1.2], [.46, 1.32], [.2, 1.6], [.01, 1.65]], 14, move(c)); } if (!C) M.box(W, 199.4, 202.9, s > 0 ? y : -y - .5, s > 0 ? y + .5 : -y, z + .3, z + .5); } });
  // steel bulwark abaft the cabs, up to the after davit of boat 1
  both(s => { const X = [XE, 244.5], h = 4.2, o = { h, conf: 'B', src: PS, g: 'bulwarks', label: 'steel bulwark' }; run(K, 'boat', way(s, [[X[1], 47], [X[0], 47]]), { ...o, lo: -.25, mat: WP }); if (F) run(K, 'boat', way(s, [[X[0], 46.88], [X[1], 46.88]]), { ...o, mat: W }); cap('boat', way(s, [[X[1], 47], [XE + .02, 47]]), h, { src: PS, conf: 'B' });
    stays('boat', Array.from({ length: 8 }, (_, i) => [211 + 4.5 * i, 46.85 * s, 0, -s]), h, FA + '; assumed alike on the Boat Deck', 'D');
    bul('boat', s > 0 ? [[215, 22], [201.3, 22], [201.3, yi]].reverse() : [[215, -22], [201.3, -22], [201.3, -yi]], 4.3, { src: P, conf: 'B', mat: W }); });
  // ==== A deck: straight front bulwark, sides, posts, beams, duct, lamps
  const yb = 47, yc = sideA(185.5); run(K, 'A', [[185.5, yc], [185.5, -yc]], { h: 3.6, lo: -.8, conf: 'A', src: PS, g: 'bulwarks', label: 'bulwark', mat: WP }); both(s => { run(K, 'A', way(s, [[212, yb], [185.5, yc]]), { h: 3.6, lo: -.8, conf: 'B', src: PS, g: 'bulwarks', label: 'bulwark', mat: WP }); if (F) { run(K, 'A', way(s, [[185.62, yc - .12], [212, yb - .12]]), { h: 3.6, conf: 'B', src: PS, g: 'bulwarks', label: 'bulwark', mat: W }); } });
  if (F) run(K, 'A', [[185.62, -yc + .12], [185.62, yc - .12]], { h: 3.6, conf: 'A', src: PS, g: 'bulwarks', label: 'bulwark', mat: W });
  cap('A', [[212, yb], [185.5, yc], [185.5, -yc], [212, -yb]], 3.6, { src: FA, conf: 'A' });
  // plate between the opening and the glazed screen
  // its top rises in a quarter ellipse from the rail at x 212 to the deckhead at 221.4, four points read on S3
  both(s => { const n = F ? 14 : L ? 6 : 3, top = 9.5 - DROP, E = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return [212 + 9.4 * Math.sin(a), 3.6 + (top - 3.6) * (1 - Math.cos(a))]; }), hh = x => { for (let i = 0; i < n; i++) if (x <= E[i + 1][0] + 1e-6) return E[i][1] + (E[i + 1][1] - E[i][1]) * (x - E[i][0]) / (E[i + 1][0] - E[i][0]); return top; }, o = { conf: 'A', src: PS, g: 'screen', label: 'plate before the glazed screen' };
    const side = (y, back) => { const P = [...E].reverse().map(p => [p[0], y]), f = Q => way(s, back ? Q.slice().reverse() : Q); for (let i = 0; i < n; i++) run(K, 'A', f([P[i], P[i + 1]]), { ...o, h: x => hh(x), lo: back ? 0 : -.8, mat: back ? W : WP }); }; side(yb, 0); if (F) { side(yb - .12, 1); const M = G(217, 'A', 'screen', 'B', PS, o.label), z = x => Z('A', x, yb); tube(M, W, E.map(([x, b]) => [x, (yb - .06) * s, Math.min(z(x) + b, z(x) + top - .02)]), .1, 8); }
    for (const x of [197.6, 203.5, 212.6]) post('A', x, (sideA(x) - .35) * s, 8.2, 3.7, 'B'); post('A', 186, 10.25 * s, null, 3.7, 'B', .8);
    stays('A', [...Array.from({ length: 8 }, (_, i) => [188.5 + 4.3 * i, (sideA(188.5 + 4.3 * i) - .12) * s, 0, -s])], 3.6, FA, 'D');
    // Feet read at Y19.7, 12.9 and 6.1, X186.85. The rest repeats the 6.8 ft pitch, port mirrored.
    stays('A', [6.1, 12.9, 19.7, 26.5, 33.3, 40.1].map(y => [185.62, s * y, 1, 0]), 3.6, FA + (s > 0 ? '' : '. Port mirrored.'), s > 0 ? 'B' : 'D', 1.25, 1.6, .09); }); post('A', 186, -.15, null, 3.7, 'B', .8);
  if (F) { const zu = (x, y) => Z('boat', x, y) - DROP, BM = 'deck beams with curved brackets, form from ' + FA + ', places taken at the posts';
    // web beam between two points of the deckhead, bracket curves down at the outer (and inner) end
    const web = (x, y0, y1, along, n0, n1) => { const M = G(x, 'A', 'beams', 'C', BM, 'deck beam'), D = .85, R = 1.5, t = .06, Q = [], N = 24, len = Math.abs(y1 - y0); for (let i = 0; i <= N; i++) { const u = i / N * len, a = n0 ? Math.max(0, 1 - u / R) : 0, b = n1 ? Math.max(0, 1 - (len - u) / R) : 0, k = Math.max(a, b); Q.push([y0 + (y1 - y0) * i / N, D + R * (1 - Math.sqrt(Math.max(0, 1 - k * k)))]); }
      const p = (v, h, o) => along ? [v, x + o, zu(v, x) - h] : [x + o, v, zu(x, v) - h]; for (let i = 0; i < N; i++) { const [a, ha] = Q[i], [b, hb] = Q[i + 1]; for (const o of [t, -t]) { const q = [p(a, .02, o), p(b, .02, o), p(b, hb, o), p(a, ha, o)]; M.quad(W, o > 0 ? q : q.reverse()); } M.quad(W, [p(a, ha, -.16), p(b, hb, -.16), p(b, hb, .16), p(a, ha, .16)]); M.quad(W, [p(a, ha - .05, .16), p(b, hb - .05, .16), p(b, hb - .05, -.16), p(a, ha - .05, -.16)]); } };
    both(s => { for (const x of [203.5, 212.6, 220.9]) web(x, (x < CASING.x1 ? CASING.y : 31.1) * s, (sideA(x) - .1) * s, 0, 1, 1); web(197.6, (CASING.y - .6) * s, (sideA(197.6) - .1) * s, 0, 0, 1); }); 
    // deck edge girder. The starboard bow photograph shows square corners at the posts
    both(s => { const M = K.m(200, 'A', 'beams', 'C', BM, 'edge girder'), xs = [197.6, 203.5, 212.6, 221]; for (let i = 0; i + 1 < xs.length; i++) { const N = 16, a = xs[i], b = xs[i + 1], h = u => { return .5; }; for (let j = 0; j < N; j++) { const f = t => a + (b - a) * (1 - Math.cos(t / N * Math.PI)) / 2, u = f(j), v = f(j + 1); for (const o of [.05, .3]) { const q = [[u, s * (sideA(u) - o), zu(u, 47) - .02], [v, s * (sideA(v) - o), zu(v, 47) - .02], [v, s * (sideA(v) - o), zu(v, 47) - h(v)], [u, s * (sideA(u) - o), zu(u, 47) - h(u)]]; M.quad(W, (o < .2) === (s > 0) ? q : q.reverse()); } M.quad(W, [[u, s * (sideA(u) - .3), zu(u, 47) - h(u)], [v, s * (sideA(v) - .3), zu(v, 47) - h(v)], [v, s * (sideA(v) - .05), zu(v, 47) - h(v)], [u, s * (sideA(u) - .05), zu(u, 47) - h(u)]]); } } });
    {
      // Trunk under the deck: about 2.2 ft wide in both its near and its far part, lower edges rounded.
      const M = G(188.75, 'A', 'beams', 'C', S3 + '; ' + FA + '. Section read, port run inferred.', 'air duct under the deck');
      const x0 = 187.65, x1 = 189.85, y0 = -14, y1 = 12, r = .35, h = 1.35;
      const sec = [[x0, 0], ...arc(x0 + r, r - h, r, 180, 270, 4), ...arc(x1 - r, r - h, r, 270, 360, 4), [x1, 0]];
      const at = (x, dz, y) => [x, y, zu(x, y) + dz];
      for (let i = 1; i < sec.length; i++) {
        const [a, p] = sec[i-1], [b, q] = sec[i];
        for (let k = 0; k < 8; k++) {
          const u = y0 + (y1 - y0)*k/8, v = y0 + (y1 - y0)*(k + 1)/8;
          M.quad(W, [at(a, p, u), at(b, q, u), at(b, q, v), at(a, p, v)]);
        }
      }
      const mid = (x0 + x1)/2;
      for (const [y, front] of [[y1, 1], [y0, 0]]) for (let i = 1; i < sec.length; i++) {
        const t = [at(mid, 0, y), at(...sec[i-1], y), at(...sec[i], y)];
        M.quad(W, front ? t : t.reverse());
      }
    }
    // Webs at the front posts, in line with Y10.25 and Y-10.25. Both show in titanic-s-forward-a-deck.
    both(s => {
      const m = G(192, 'A', 'front-web', 'C', FA + ' [1085,370,1945,500]. One view. Section inferred.', 'deckhead web at first post');
      const y = 10.25*s, inner = 195.21, span = 2.85, rise = 1.25, depth = .68;
      const house = [[189.84, depth], ...arc(0, 0, 1, -90, 0, 16)
        .map(([u, v]) => [inner - span*(1-u), depth + rise*(1+v)])];
      const sea = [...arc(0, 0, 1, 180, 270, 12)
        .map(([u, v]) => [186.39 + 1.2*(1+u), depth + 1.15*(1+v)]), [187.66, depth]];
      for (const line of [house, sea]) {
        // Each section runs around the web and the lower flange in the Y,Z plane.
        const rows = line.map(([x, h]) => {
          const top = zu(x, y), z = top - h;
          return [[-.055, top + .01], [-.055, z + .05], [-.16, z + .05], [-.16, z],
            [.16, z], [.16, z + .05], [.055, z + .05], [.055, top + .01]].map(([v, b]) => [x, y + v, b]);
        });
        for (let i = 1; i < rows.length; i++) {
          const a = rows[i-1], b = rows[i];
          for (let j = 0; j < a.length - 1; j++) m.quad(W, [a[j], a[j+1], b[j+1], b[j]]);
        }
      }
    });
    // Plate laps of the deckhead: X192 along the front, Y24.4 full width, Y19.8 outside X192 only.
    both(s => {
      const front = fn(EBS.map(([x, y]) => [y, x]));
      const m = G(192, 'A', 'deckhead-laps', s > 0 ? 'C' : 'D', FA + ' [650,60,1700,560]' + (s > 0 ? '' : '. Port mirrored'), 'plate laps under the Boat Deck');
      const lap = (a, b, w, mat = W) => {
        const D = mat === W ? .11 : .14; // the dark lines pass below the light one they cross
        const n = 12, L = Math.hypot(b[0]-a[0], b[1]-a[1]), o = [-(b[1]-a[1])/L*w/2, (b[0]-a[0])/L*w/2];
        const at = (t, k, d) => { const x = a[0]+(b[0]-a[0])*t + o[0]*k, y = a[1]+(b[1]-a[1])*t + o[1]*k; return [x, y, zu(x, y) - d]; };
        for (let i = 0; i < n; i++) {
          const t = i/n, u = (i+1)/n;
          const down = q => ((q[1][0]-q[0][0])*(q[2][1]-q[0][1]) - (q[1][1]-q[0][1])*(q[2][0]-q[0][0])) < 0 ? q : q.reverse();
          m.quad(mat, down([at(t, -1, D), at(u, -1, D), at(u, 1, D), at(t, 1, D)]));
          m.quad(mat, [at(t, 1, .04), at(t, 1, D), at(u, 1, D), at(u, 1, .04)]);
          m.quad(mat, [at(u, -1, .04), at(u, -1, D), at(t, -1, D), at(t, -1, .04)]);
        }
      };
      lap([192, .0], [192, 28*s], .22);
      // r9: these two print dark right across the deckhead, the X192 one light.
      lap([front(24.4) + .2, 24.4*s], [195.2, 24.4*s], .1, 'dark frame');
      lap([front(19.8) + .2, 19.8*s], [192, 19.8*s], .1, 'dark frame');
      lap([188.65, 12.05*s], [188.65, 19.8*s], .14);
    });
    // Flat dark fitting .7 ft across with a pipe along the deckhead to the wall. Two places on the front are read, the others assumed.
    const lamp = (d, x, y, up, to, conf = 'D') => {
      const M = G(x, d, 'lamps', conf, FA + (conf === 'D' ? ': form; places assumed' : ' [915,205,1130,245], [1330,435,1380,460]'), 'deckhead lamp');
      const z = Z(up, x, y) - DROP, at = p => [x + p[0], y - p[1], z - p[2]];
      lathe(M, 'dark frame', [[.29, .3], [.35, .27], [.35, .02], [.01, .02]], 16, at);
      lathe(M, 'lamp glass', [[.01, .31], [.29, .3]], 16, at);
      const e = [to[0], to[1], Z(up, to[0], to[1]) - DROP - .08];
      rod(M, W, [x, y, z - .08], e, .045, 6);
    };
    both(s => {
      for (const y of [20.4, 5.3]) lamp('A', 192.9, y*s, 'boat', [195.2, y*s], s > 0 ? 'C' : 'D');
      lamp('A', 198.8, 39*s, 'boat', [198.8, 35.95*s]);
      lamp('A', 216.2, 39*s, 'boat', [216.2, 35*s]);
      for (const x of [189, 200]) lamp('B', x, 38*s, 'A', [x, 34*s]);
    });
    // hand rail and plinth on the house
    // The first three wall plates give Y27.05, 22.97 and 19.00 in two eye fits.
    // The far end, bracket shape and the remainder of the pitch are estimates.
    const srcRail = FA + ' [126,857,1470,1030]. See parts/exterior-roofs/research/controls.log.';
    const railHeight = (x, y) => Z('A', x, y) + 3.1; // r9 p6: 3.0 to 3.2 ft in FA, was 3.55
    const frontRail = G(195.2, 'A', 'handrail', 'C', srcRail, 'forward handrail below windows');
    const fittings = G(195.2, 'A', 'brackets', 'D', srcRail + ' Sizes and far end assumed.', 'handrail brackets and terminal plates');
    const terminal = (x, y, nx, ny, z, end) => {
      const w = end ? .092 : .053, h = end ? .18 : .14;
      const at = (u, v, d) => [x - ny*u + nx*d, y + nx*u + ny*d, z + v];
      lathe(fittings, 'dark frame', [[0, -.01], [w, -.01], [w, .025], [w*.76, .045], [0, .045]],
        16, p => at(...p), h/w);
      rod(fittings, 'dark frame', at(0, 0, .03), at(0, 0, .28), end ? .064 : .035, 10);
      if (end) lathe(fittings, 'dark frame', [[.055, .18], [.08, .23], [.083, .28], [0, .28]], 12, p => at(...p));
      return at(0, 0, .28);
    };
    // Place the rosette on the actual chord of FRONT_A, just short of X195.8.
    const endPlate = s => {
      const [a, b] = FRONT_A.slice(2, 4), t = .57;
      const x = a[0] + t*(b[0]-a[0]), y = s*(a[1] + t*(b[1]-a[1]));
      const angle = 142.5 * Math.PI / 180;
      return terminal(x, y, Math.cos(angle), s*Math.sin(angle), railHeight(x, y) - .09, true);
    };
    const bend = s => FRONT_A.slice(0, 3).map(([x, y], i) => {
      const a = i * Math.PI / 12;
      return [x - .28*Math.cos(a), s*(y + .28*Math.sin(a)), railHeight(x, y) - .04 - .016*i];
    });
    const straight = [];
    for (let y = 27; y > -28; y -= 4) {
      const z = railHeight(195.2, y) - .04;
      straight.push(terminal(195.2, y, -1, 0, z, false));
    }
    const railPts = [endPlate(1), ...bend(1).reverse(), ...straight, ...bend(-1), endPlate(-1)];
    tube(frontRail, 'dark frame', railPts, .061, 12, 1);
    both(s => {
      const wallY = fn(s > 0 ? frontHouse.hi : frontHouse.lo);
      const side = G(210, 'A', 'handrail', 'D', FA + ', side run inferred', 'teak hand rail');
      const plinth = FA + ', side return inferred';
      const railPoint = x => [x, wallY(x) + s*.28, railHeight(x, wallY(x))];
      // r8b: one run. The door it was broken for has no source.
      for (const xs of [[216.6, 220, 225.9]]) {
        const points = xs.map(railPoint);
        tube(side, 'dark frame', points, .085, 8, 1);
        for (const [x, y, z] of points) {
          const wall = wallY(x);
          rod(side, 'dark frame', [x, wall, z], [x, y, z], .045, 8);
          lathe(side, 'dark frame', [[0, -.01], [.092, -.01], [.092, .04], [0, .04]], 12,
            ([a, b, d]) => [x+a, wall+s*d, z+b]);
        }
      }
      const foot = x => [x, Math.abs(wallY(x))];
      const width = [[.025, 0], [.025, 1.2], [0, 1.2]];
      for (const q of [[...FRONT_A, foot(220), foot(226)]]) {
        sweep(K, 'A', way(s, q.reverse()).map(([x, y]) => [x, y, Z('A', x, y)]),
          width, W, 'plinth-return', 'D', plinth, 'plinth plate');
      }
    });
    sweep(K, 'A', [[195.2, 28.6], [195.2, -28.6]].map(([x, y]) => [x, y, Z('A', x, y)]), [[.025, 0], [.025, 1.2], [0, 1.2]], W, 'houses', 'A', FA, 'plinth plate'); }
  // ==== B deck: bulwark on the well front, posts, recess
  // The well ladder exits between the two runs, including their collision faces.
  const gate = [-12.8,-10.2], span = hy('B',177) - .02;
  for (const [a,b] of [[span,gate[1]],[gate[0],-span]]) run(K, 'B', [[177,a],[177,b]], { h: 3.6, lo: -DROP, conf: 'A', src: PS, g: 'bulwarks', label: 'bulwark', mat: WP }); { const y = hy('B', 177); if (F) for (const [a,b] of [[-y+.1,gate[0]],[gate[1],y-.1]]) run(K, 'B', [[177.12,a],[177.12,b]], { h: 3.6, conf: 'A', src: PS, g: 'bulwarks', label: 'bulwark', mat: W }); for (const s of [1, -1]) { const M = K.m(177, 'B', 'bulwarks', 'A', PS, 'bulwark'), z0 = Z('B', 177, y) - DROP, z1 = Z('B', 177, y) + 3.6, yo = z => (Math.max(hullY(177, z), y) - .01) * s, n = K.full ? 4 : 1; for (const [x, d] of F ? [[177, 1], [177.12, -1]] : [[177, 1]]) for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, P = [[x, (y - .1) * s, a], [x, (y - .1) * s, b], [x, yo(b), b], [x, yo(a), a]]; M.quad(d > 0 ? WP : W, s * d > 0 ? P : P.reverse()); } } const side = Array.from({ length: 8 }, (_, i) => 177 + i * 3.6), Q = [...side.slice().reverse().map(x => [x, hy('B', x) - .02]), ...side.map(x => [x, -hy('B', x) + .02])]; const c0 = { src: S3 + ' and titanic-s-forecastle: broken at the crane and to port of the centre', conf: 'A' }, m = side.length; cap('B', [...Q.slice(0, m), [177, 24.3]], 3.6, c0); cap('B', [[177, 20.95], [177, gate[1]]], 3.6, c0); cap('B', [[177, gate[0]], ...Q.slice(m)], 3.6, c0); }
  both(s => { for (const x of [187.5, 197.2, 203.3]) post('B', x, (hy('B', x) - .4) * s, 7.9, 3.7, 'B'); stays('B', [...Array.from({ length: 6 }, (_, i) => { const x = 180 + 4.3 * i; return [x, (hy('B', x) - .1) * s, 0, -s]; }), ...Array.from({ length: 9 }, (_, i) => [177.12, s * (4 + 4.4 * i), 1, 0]).filter(p => Math.abs(p[1]+11.5)>1.4)], 3.6, FA + '; assumed alike on B deck', 'D');
    if (F) for (const x of [187.5, 197.2, 203.3]) { const M = G(x, 'B', 'beams', 'D', 'as on A deck, ' + FA, 'deck beam'), z = Z('A', x, 40) - DROP; M.box(W, x - .06, x + .06, s > 0 ? 34.8 : -46.8, s > 0 ? 46.8 : -34.8, z - .7, z + .05, 't'); M.box(W, x - .18, x + .18, s > 0 ? 34.8 : -46.8, s > 0 ? 46.8 : -34.8, z - .75, z - .69); } });
  // The B mark is 15 by 10.5 native pixels in Stuart and 9 across at Cobh.
  // Leave the separate A fitting unchanged.
  if (F) both(s => {
    for (const [x, d, h] of [[207, 'B', .7], [221.5, 'A', .8]]) {
      const z = Z(d, x) + h;
      // The shell flares by 0.26 ft over this plate. A vertical plate clips its aft corner.
      const at = (u, v, k = 0) => {
        const a = x - u * s, h = z + v;
        return [a, ((b ? hullY(a, h) : 47) - k) * s, h];
      };
      const b = d === 'B', source = b ? S3 + ' [2416,2091,2431,2101], titanic-at-cobh [3134,1016,3144,1024], rms-titanic-4 [1990,1836,2002,1848]' : S3;
      const slots = G(x, d, 'scuppers', s > 0 ? 'B' : 'C', source, 'scupper');
      const plate = b ? G(x, d, 'scupper-frame', 'D', source + '. Rim width and depth assumed.', 'scupper plate') : slots;
      const w = b ? 1.2 : .65, v = b ? .17 : .08, gap = b ? .08 : .05;
      if (b) {
        const a = w + .15, h = 2*v + gap + .14;
        const outline = [[-a, -h], [a, -h], [a, h], [-a, h]];
        mould(plate, W, at, outline, [[0, .045], [0, -.03]]);
        plate.quad(W, outline.map(q => at(...q, -.03)));
      } else slab(plate, W, at, -w - .15, w + .15, -2*v - gap - .14, 2*v + gap + .14, -.06, .02);
      for (const b0 of [-v - gap, v + gap]) {
        slots.quad('black paint', [[-w, b0 - v], [w, b0 - v], [w, b0 + v], [-w, b0 + v]].map(q => at(...q, b ? -.04 : -.07)));
      }
    }
  });
  // Stairs from B to A and from A to the Boat Deck, inside a plated casing on A deck.
  // B to A rises aft: its old head at X197.5 would end against the front plating. Plate III draws the landing at X204.2 to 208.3.
  // A to Boat keeps its foot at the open after end. No source shows that end or the direction.
  // The casing face is Y32.3 to 35.9 at X197 to 198.5 in titanic-s-forecastle and in Stuart.
  both(s => {
    const y = 33.3 * s, src = P + ': steps and landing drawn on the B, A and Boat plans of 1911. Plan only, not seen on 5 or 10 April. The direction is inferred.';
    const o = { src, conf: 'D', mat: W };
    ladderSteps(K, 'B', [196.5, y, Z('B', 196.5, y)], [204.2, y, Z('A', 204.2, y)], 2.5, o);
    ladderSteps(K, 'A', [215.6, y, Z('A', 215.6, y)], [208.9, y, Z('boat', 208.9, y)], 2.5, o);
    if (!C) {
      const [x0, x1, y0, y1] = STAIRS.boat;
      rail(K, 'boat', way(1, [[x0, y1 + .1], [x1 + .1, y1 + .1], [x1 + .1, y0 - .1], [x0, y0 - .1]]).map(([x, q]) => [x, q * s]),
        { h: 3.4, bars: 2, conf: 'D', src: 'guard rail, assumed', step: 3.3 });
    }
    const E = CASING, both2 = 'titanic-s-forecastle, 5 April 1912, and ' + S3 + '. parts/hull/r9-bridge/box.mjs';
    const c = { g: 'stair-casing', label: 'plating round the forward stairs', lo: 0, h: x => Z('boat', x, E.y) - DROP - Z('A', x, E.y) };
    const door = k => [w([E.door, (E.y - k) * s], 2.8, 0, 7.4, 'open')];
    const front = k => [[E.x0 + k, 31.02], ...corner(E.x0 + k, E.y - k, E.r - k), [200, E.y - k]];
    const outer = k => ({ front: front(k).reverse(), side: [[E.x1, E.y - k], [200, E.y - k]], edge: [[E.x1, E.y - .12], [E.x1, E.y]] });
    const Q = outer(0);
    run(K, 'A', way(s, Q.front), { ...c, conf: s > 0 ? 'B' : 'D', src: both2 + (s > 0 ? '' : '. Port side assumed alike.'), mat: WP });
    run(K, 'A', way(s, Q.side), { ...c, conf: s > 0 ? 'C' : 'D', src: S3 + '. Opening X205.4 to 208.2, head 7.4. A doorway to the landing is inferred.' + (s > 0 ? '' : ' Port side assumed alike.'), mat: WP, ops: door(0) });
    run(K, 'A', way(s, Q.edge), { ...c, conf: 'D', src: 'after edge of the plating. The end is left open, no source shows it', mat: WP });
    if (!C) {
      const I = outer(.12), back = q => q.slice().reverse(), inner = { ...c, conf: 'D', src: 'inner face of the plating, thickness assumed', mat: W };
      run(K, 'A', way(s, back(I.front)), inner);
      run(K, 'A', way(s, back(I.side)), { ...inner, ops: door(.12) });
    }
  });
}
