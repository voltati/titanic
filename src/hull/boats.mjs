// SPDX-License-Identifier: GPL-3.0-or-later
// Lifeboats, emergency cutters, Engelhardt boats, Welin davits with falls and gear, chocks, gripes. Feet, x aft, y to starboard, z up. Owner: top.
// Sources: Engineering, 1 July 1910, Figs. 1 to 8 (Welin drawings, 7 and 8 are Olympic and Titanic); Bob Read, 30 ft main lifeboat (offsets and strakes, only in the local ship); photographs of Titanic. Spacing: parts/exterior-top/inventory.md, "Lifeboat spacing".
import { Z, tube, rod, lathe, beam, obox, move, addv, sub, norm, cross } from './kit.mjs'; import { Mesh } from '../lib/panel.js'; import { SP, tools } from './gearlib.mjs';
import { V, PUB } from './local.mjs';
const $boatForm = V.boatForm?.v, $boatGrab = V.boatGrab?.v, $boatMark = V.boatMark?.v;
export const FWD = [262.7, 295.8, 329.3], AFT = [548, 581.4, 614.8, 648.2], CUT = 231.1, YB = 42.5, KEEL = 1.3; // keel above the deck, rms-titanic-3 and titanic-at-cobh, 0.4 ft uncertain
// Boats 1 and 2: swung out as on 11 April at Cobh and at sea. BOAT1=sailing gives 10 April at Southampton (rms-titanic-3), only for comparison with that photograph
const SAIL = globalThis.process?.env?.BOAT1 === 'sailing';
export const YCUT = SAIL ? 40.2 : 53, KCUT = SAIL ? 5.6 : 2.6;
// middles of the davit frames, one by one, forward to aft: five in each group, the inner three carry two arms
export const FRAMES = [[215.9, 246.3, 279.05, 312.55, 346], [531.3, 564.7, 598.1, 631.5, 664.9]];
const ROLL = SAIL ? -.16 : .8, Y0 = 47;
function headOffset(angle) {
  const y=-(3.41+(13.97-3.9)*.1131)+3.43, z=13.97-3.52;
  return [-3.43+3.41*angle+y*Math.cos(angle)+z*Math.sin(angle),3.52-y*Math.sin(angle)+z*Math.cos(angle)+.17];
}
const HEAD = [3.14,...headOffset(0)], OUT = headOffset(ROLL);
// Stowed davits, both Barker photographs of 11 April (cameras port-boat-deck and starboard-boat-deck): the head lies outboard of the
// foot, 12 to 14 degrees, and the quadrant stands inboard of the frame position used before. roll in radians, shift in feet inboard.
// The forward group was not measured. STOW_FWD=1 applies the same to it.
const STOW = { roll: .31, shift: 2 },
  // After boats 9 to 16, fitted to their forward ends in both solved cameras, size fixed at 30 x 9.08 x 4 ft.
  // Centre Y: port 44 to 45.4, starboard 42.6 to 43.7 ft. Keel above the deck: 0 to 0.4 ft.
  AFTY = 44, AFTK = .2, by = x => x > 500 ? AFTY : YB, bk = x => x > 500 ? AFTK : KEEL, STOWHEAD = headOffset(STOW.roll);
const STOW_FWD = !!globalThis.process?.env?.STOW_FWD;
// PUBLIC=1. Hull lines read on Engineering, 1 July 1910, p. 14 to 15, Figs. 7 and 8, in place of the modern offsets.
// Fig. 8, plan of the 30 ft boat: half breadth over the greatest half breadth, in tenths of the half length, mean of the four quarters.
// Fig. 7, section amidships: [part of the half breadth, part of the depth], keel to gunwale. Sheer .83 ft, the rise of the end over the gunwale.
const PLAN8 = [1, .995, .978, .95, .905, .836, .745, .62, .463, .268, 0], SEC7 = [[0, 0], [.5, .147], [.8, .235], [.93, .33], [.985, .46], [1, .62], [1, 1]], SHEER7 = .83;
// Same interface as form() below. Fuller sections amidships, V sections at the ends and both stem profiles are inferred, grade D.
const form1910 = (len, br, dp) => {
  const kx = len / 30, kz = dp / 4, half = (br - .11) / 2, sh = u => kz * (4.3 + SHEER7 * u * u), memo = new Map();
  const bx = u => { const a = Math.min(9.9999, Math.abs(u) * 10), i = Math.floor(a), q = k => PLAN8[Math.min(10, Math.abs(k))], f = a - i, [A, B, C, D] = i === 9 ? [q(8), q(9), 0, -.32] : [q(i - 1), q(i), q(i + 1), q(i + 2)];
    return Math.max(.11, half * .5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f ** 3)); };
  const ex = (u, z) => 14.95 - .95 * (1 - Math.min(1, Math.max(0, z) / 5.13)) ** 2.4;
  const sec = u => { const key = Math.abs(u); if (memo.has(key)) return memo.get(key);
    const w = key ** 3, b = bx(key), h = sh(key), P = SEC7.map(([y, z]) => [Math.max(.11, b * (y * (1 - w) + z ** .75 * w)), z * h]), D = [];
    for (let i = 0; i + 1 < P.length; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let q = 0; q < 6; q++) { const t = q / 6; D.push([0, 1].map(k => Math.max(k ? 0 : .11, .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)))); } }
    D.push(P.at(-1));
    const G = [0]; for (let i = 1; i < D.length; i++) G.push(G[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
    const o = { at: t => { const g = t * G.at(-1); let i = 1; while (i < G.length - 1 && G[i] < g) i++; const f = (g - G[i - 1]) / (G[i] - G[i - 1] || 1); return [0, 1].map(k => D[i - 1][k] + (D[i][k] - D[i - 1][k]) * f); } };
    memo.set(key, o); return o; };
  return { len, br, dp, sh, bx, end: (e, z) => e * kx * ex(e, z / kz), p: (u, t, s = 1, e = 0) => { const [w, z] = sec(u).at(t); return [u * kx * (ex(u, z / kz) - .12), s * (w + e), z]; } };
};
const W = 'white paint', DK = 'black paint', dpk = S => S.dp / 4;
// smooth sheet through a grid of points P[i][j], front on the side of (i x j)
const sheet = (M, m, P, flip) => { const a = P.length, b = P[0].length, id = P.map((R, i) => R.map((p, j) => { const n = norm(cross(sub(P[Math.min(a - 1, i + 1)][j], P[Math.max(0, i - 1)][j]), sub(R[Math.min(b - 1, j + 1)], R[Math.max(0, j - 1)]))); return M.vert(m, p, flip ? n.map(v => -v) : n, [p[0] * .3, p[2] * .3]); })); for (let i = 0; i + 1 < a; i++) for (let j = 0; j + 1 < b; j++) { const [p, q, r, s] = [id[i][j], id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]]; if (flip) { M.tri(m, p, r, q); M.tri(m, p, s, r); } else { M.tri(m, p, q, r); M.tri(m, p, r, s); } } };
// closed band between two outlines of the same length in the plane (y, z), from x0 to x1
const band = (M, m, O, I, x0, x1, f = p => p) => { const n = O.length, q = (...P) => M.quad(m, P.map(f)); for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [O[i], O[j], I[j], I[i]]; q([x1, ...a], [x1, ...b], [x1, ...c], [x1, ...d]); q([x0, ...d], [x0, ...c], [x0, ...b], [x0, ...a]); q([x0, ...a], [x0, ...b], [x1, ...b], [x1, ...a]); q([x1, ...d], [x1, ...c], [x0, ...c], [x0, ...d]); } };
// flat plate with a convex or star shaped outline seen from its middle
const plate = (M, m, O, x0, x1, f = p => p) => { const c = [0, 1].map(k => O.reduce((s, p) => s + p[k], 0) / O.length), n = O.length; for (let i = 0; i < n; i++) { const a = O[i], b = O[(i + 1) % n]; M.quad(m, [[x1, ...c], [x1, ...a], [x1, ...b]].map(f)); M.quad(m, [[x0, ...c], [x0, ...b], [x0, ...a]].map(f)); M.quad(m, [[x0, ...a], [x0, ...b], [x1, ...b], [x1, ...a]].map(f)); } };
export function build(K) {
  const { F, L, C, n } = tools(K);
  // ==== hulls. u from -1 to 1 along, t from 0 at the keel to 1 at the gunwale
  // Modern offsets, only for the local ship. Eleven stations from the middle to the end, waterlines, gunwale and end profile come from local-values.json.
  const { WL, profile } = V.boatLines ?? {}, LINES = V.boatLines?.LINES.map(r => r.map(v => v / 17.3));
  const sheer = u => {
    const t = Math.abs(u) * $boatForm[0], i = Math.min($boatForm[1], Math.floor(t));
    return (profile[i] + (profile[i + 1] - profile[i]) * (t - i)) / $boatForm[2];
  };
  const form = (len, br, dp) => { const kx = len / $boatForm[3], ky = (br - $boatForm[4]) * $boatForm[5] / $boatForm[6], kz = dp / $boatForm[7], sh = u => kz * ($boatForm[8] + sheer(u)), ex = (u, z) => u > 0 ? $boatForm[9] + $boatForm[10] * z / $boatForm[11] : z > $boatForm[12] ? $boatForm[13] + $boatForm[14] * (z - $boatForm[12]) / $boatForm[15] : $boatForm[13] - $boatForm[16] * (1 - Math.max(0, z) / $boatForm[12]) ** 2, memo = new Map();
    const row = u => { const a = Math.min($boatForm[17], Math.abs(u) * $boatForm[18]), i = Math.floor(a), f = a - i; return LINES[i].map((v, k) => v + (LINES[i + 1][k] - v) * f); };
    const sec = u => { const key = Math.abs(u); if (memo.has(key)) return memo.get(key); const r = row(key), top = sh(key) / kz - $boatForm[19], P = [[$boatForm[20], $boatForm[21]], ...WL.map((z, k) => [r[k], z]), [r[5], top]], D = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let q = 0; q < $boatForm[22]; q++) { const t = q / $boatForm[22]; D.push([0, 1].map(k => $boatForm[23] * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - $boatForm[24] * b[k] + $boatForm[7] * c[k] - d[k]) * t * t + ($boatForm[25] * b[k] - a[k] - $boatForm[25] * c[k] + d[k]) * t ** $boatForm[25]))); } } D.push(P[P.length - 1]);
      const G = [0]; for (let i = 1; i < D.length; i++) G.push(G[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); const len = G[G.length - 1], at = g => { let i = 1; while (i < G.length - 1 && G[i] < g) i++; const t = (g - G[i - 1]) / (G[i] - G[i - 1] || 1); return [0, 1].map(k => D[i - 1][k] + (D[i][k] - D[i - 1][k]) * t); }; const zg = z => { for (let i = 1; i < D.length; i++) if (D[i][1] >= z) return (G[i - 1] + (G[i] - G[i - 1]) * (z - D[i - 1][1]) / (D[i][1] - D[i - 1][1] || 1)) / len; return 1; };
      // strake edges: read heights amidships, equal girths at the ends
      const g1 = zg($boatForm[26]), mid = Array.from({ length: $boatForm[1] }, (_, j) => j < $boatForm[24] ? g1 * j / $boatForm[7] : j < $boatForm[27] ? zg([$boatForm[28], $boatForm[29], $boatForm[30], $boatForm[31], $boatForm[32], $boatForm[33], $boatForm[34], $boatForm[35]][j - $boatForm[24]]) : 1), w = key * key, E = mid.map((v, j) => v * (1 - w) + w * j / $boatForm[27]), o = { at: t => { const j = Math.min($boatForm[36], Math.floor(t * $boatForm[27])), f = t * $boatForm[27] - j; return at(len * (E[j] + (E[j + 1] - E[j]) * f)); } }; memo.set(key, o); return o; };
    return { len, br, dp, sh, bx: u => ky * row(u)[5], end: (e, z) => e * kx * ex(e, z / kz), p: (u, t, s = 1, e = 0) => { const [w, z] = sec(u).at(t); return [u * kx * (ex(u, z) - $boatForm[37]), s * (w * ky + e), z * kz]; } }; };
  const hull = (S, o = {}) => { const M = new Mesh(), { p, bx, sh, len, br } = S, nx = n(24, 8, 3), ns = F ? V.boatLines?.strakes : L ? 3 : 1, U = Array.from({ length: nx + 1 }, (_, i) => Math.sin((-1 + 2 * i / nx) * Math.PI / 2)), m = C ? 'w' : W, wt = C ? 'w' : 'canvas';
    for (const s of [1, -1]) {
      if (PUB) { const nt = n(12, 4, 1); sheet(M, m, U.map(u => Array.from({ length: nt + 1 }, (_, q) => p(u, q / nt, s))), s > 0); } // smooth: the figures show no planking
      else for (let j = 0; j < ns; j++) { const t0 = j / ns, t1 = (j + 1) / ns, lap = F ? .055 : 0; sheet(M, m, U.map(u => [p(u, t0, s, j ? lap : 0), p(u, t1, s)]), s > 0); if (F && j) for (let i = 0; i < nx; i++) { const Q = [p(U[i], t0, s), p(U[i + 1], t0, s), p(U[i + 1], t0, s, lap), p(U[i], t0, s, lap)]; M.quad(m, s > 0 ? Q.reverse() : Q); } }
      if (F) { const g = U.map(u => p(u, 1, s)), at = (i, e, z) => [g[i][0], g[i][1] + s * e, g[i][2] + z]; for (let i = 0; i < nx; i++) for (const [a, b] of [[[0, -.3], [.11, -.28]], [[.11, -.28], [.11, .02]], [[.11, .02], [-.1, .02]]]) { const Q = [at(i, ...a), at(i + 1, ...a), at(i + 1, ...b), at(i, ...b)]; M.quad('boat brown', s > 0 ? Q.reverse() : Q); }
        if (!PUB) { const FX = [-$boatGrab[0], -$boatGrab[1], -$boatGrab[2], -$boatGrab[3], -$boatGrab[4], -$boatGrab[5], $boatGrab[6], $boatGrab[7], $boatGrab[8], $boatGrab[9], $boatGrab[10], $boatGrab[0]], R = []; for (let k = 0; k + 1 < FX.length; k++) for (let q = 0; q < $boatGrab[11]; q++) { const w = q / $boatGrab[11], u = (FX[k] + (FX[k + 1] - FX[k]) * w) / $boatGrab[12], z0 = S.sh(u) - ($boatGrab[13] + $boatGrab[14] * w * (1 - w)) * S.dp / $boatGrab[15]; let lo = 0, hi = 1; for (let i = 0; i < $boatGrab[16]; i++) { const m = (lo + hi) / 2; if (p(u, m)[2] < z0) lo = m; else hi = m; } R.push(p(u, lo, s, $boatGrab[17])); } tube(M, 'dark rope', R, $boatGrab[18], $boatGrab[19]); } }
      else if (L) for (let i = 0; i < nx; i++) { const a = p(U[i], 1, s, .06), b = p(U[i + 1], 1, s, .06), Q = [[a[0], a[1], a[2] - .3], [b[0], b[1], b[2] - .3], b, a]; M.quad('boat brown', s > 0 ? Q.reverse() : Q); } }
    if (F) { const k = dpk(S); for (const e of [-1, 1]) { const Zs = PUB ? [0, .3, .65, 1.1, 1.7, 2.6, 3.8, 5.3] : V.boatLines.posts[e > 0 ? 0 : 1]; for (let i = 0; i + 1 < Zs.length; i++) { const a = S.end(e, Zs[i] * k), b = S.end(e, Zs[i + 1] * k), d = .32 * e; const O = [[a, Zs[i] * k], [b, Zs[i + 1] * k], [b - d, Zs[i + 1] * k], [a - d, Zs[i] * k]]; if (e < 0) O.reverse(); M.quad(W, O.map(q => [q[0], -.11, q[1]])); M.quad(W, O.slice().reverse().map(q => [q[0], .11, q[1]])); const o = e > 0 ? [[a, -.11, Zs[i] * k], [a, .11, Zs[i] * k], [b, .11, Zs[i + 1] * k], [b, -.11, Zs[i + 1] * k]] : [[a, .11, Zs[i] * k], [a, -.11, Zs[i] * k], [b, -.11, Zs[i + 1] * k], [b, .11, Zs[i + 1] * k]]; M.quad(W, o); if (i + 2 === Zs.length) M.quad(W, e > 0 ? [[b, -.11, Zs[i + 1] * k], [b, .11, Zs[i + 1] * k], [b - d, .11, Zs[i + 1] * k], [b - d, -.11, Zs[i + 1] * k]] : [[b, .11, Zs[i + 1] * k], [b, -.11, Zs[i + 1] * k], [b - d, -.11, Zs[i + 1] * k], [b - d, .11, Zs[i + 1] * k]]); } } M.box(W, S.end(-1, .05 * k), S.end(1, 0), -.13, .13, 0, .36 * k); }
    if (o.open) { const D = .75, b = u => Math.max(0, bx(u) - .16); if (F || L) { for (const s of [1, -1]) sheet(M, 'pitch pine', U.map(u => [[u * len / 2 * .985, s * b(u), sh(u) + .03], [u * len / 2 * .94, s * b(u) * .92, sh(u) - 1], [u * len / 2 * .9, s * b(u) * .55, sh(0) * .42], [u * len / 2 * .9, 0, sh(0) * .36]]), s < 0); if (F) { for (const u of [-.66, -.33, 0, .33, .66]) M.box('teak', u * len / 2 - .42, u * len / 2 + .42, -b(u) * .96, b(u) * .96, sh(u) - D - .12, sh(u) - D); for (const s of [1, -1]) for (let k = 0; k < 3; k++) rod(M, 'pitch pine', [-9 + k * .4, s * (1.3 + k * .25), sh(0) - .55], [9 + k * .3, s * (1.3 + k * .25), sh(0) - .55], .1, 5, 1); } } }
    else { const cr = o.cover, e = F ? .17 : .08, V = F ? [-1, -.66, -.33, 0, .33, .66, 1] : [-1, 0, 1]; sheet(M, wt, U.map(u => V.map(v => [u * (len / 2 + e * .5), v * (bx(u) + e), sh(u) + .06 + cr * (1 - v * v) * (1 - .35 * u * u) * Math.sqrt(1 - u ** 10)])));
      if (F) for (const s of [1, -1]) { sheet(M, wt, U.map(u => [[u * (len / 2 + e * .5), s * (bx(u) + e), sh(u) + .06], [u * (len / 2 + e * .5), s * (bx(u) + e + .02), sh(u) - .16]]), s > 0); for (let k = 0; k < 12; k++) { const u = -.88 + 1.76 * k / 11, a = p(u, 1, s, .2), b = p(u, .74, s, .1); rod(M, 'dark rope', a, b, .02, 3); } } }
    return M; };
  const lines = PUB ? form1910 : form, life = lines(30, 9.08, 4), cutter = lines(25.17, 7.08, 3), HL = hull(life, { cover: .85 }), HC = hull(cutter, { open: 1 });
  // Engelhardt boat folded: flat double bottom 11 in deep, kapok fender 7 in thick laced round it, rail, canvas cover (patent drawing in Schiffbau 1903 to 1904, 20 ft size, drawn out to 27 ft 5 in by 8 ft)
  const eng = (() => { const M = new Mesh(), hl = 13.795, nx = n(28, 10, 4), U = Array.from({ length: nx + 1 }, (_, i) => Math.sin((-1 + 2 * i / nx) * Math.PI / 2)), o = (u, e) => [u * (hl - e), Math.max(0, 3.96 * Math.max(0, 1 - Math.abs(u) ** 2.4) ** .62 - e)], m = C ? 'w' : W;
    for (const s of [1, -1]) sheet(M, m, U.map(u => { const [x, y] = o(u, .5); return [[x, 0, 0], [x, s * y * .6, .1], [x, s * y, .33], [x, s * y, 1.15], [x, s * y, 1.62]]; }), s > 0); sheet(M, C ? 'w' : 'canvas', U.map(u => { const [x, y] = o(u, .4); return [-1, -.5, 0, .5, 1].map(v => [x, v * y, 1.63 + .16 * (1 - v * v)]); }));
    if (F) { for (const s of [1, -1]) { tube(M, 'canvas', U.map(u => { const [x, y] = o(u, .29); return [x, s * y, .78]; }).reduce((a, p, i, P) => { const l = a[a.length - 1], e = P[P.length - 1]; if (i === P.length - 1 || !l || Math.hypot(p[0] - l[0], p[1] - l[1]) > .34 && Math.hypot(p[0] - e[0], p[1] - e[1]) > .34) a.push(p); return a; }, []), .29, 8); tube(M, 'boat brown', U.map(u => { const [x, y] = o(u, .42); return [x, s * y, 1.56]; }), .07, 5); const R = []; for (let k = 0; k <= 72; k++) { const u = Math.sin((-.94 + 1.88 * k / 72) * Math.PI / 2), [x, y] = o(u, k % 2 ? -.02 : .06); R.push([x, s * y, k % 2 ? .62 : 1.02]); } tube(M, 'rope', R, .025, 3); } } return M; })();
  // ==== Welin quadrant davit after Figs. 1 to 5. Local: x along the ship, y outboard from the deck edge, z from the deck. A = sides that carry an arm, roll = arm rolled outboard (radians)
  const davit = (A, roll0 = 0, stowed = false) => { const M = new Mesh(), two = A.length > 1; if (C) { M.box('w', -1.2, 1.2, -6.45, 0, 0, 4.4); return M; }
    const R = 3.41, pd = -3.43, pz = 3.52; let roll = 0; const tw = (y, z) => { const c = Math.cos(roll), s = Math.sin(roll), a = y - pd, b = z - pz; return [pd + R * roll + a * c + b * s, pz - a * s + b * c]; };
    // middle line of the arm read on Fig. 2 (z, offset from the frame) and Fig. 1 (depth and lean)
    const AX = [[3.5, .69], [8.26, .74], [10.04, .82], [11.8, 1.18], [12.7, 1.54], [13.35, 1.94], [13.8, 2.43], [13.97, 2.9]], yc = z => -(3.41 + (z - 3.9) * .1131), dz = z => .97 - (z - 3.9) * .0525;
    for (const e of A) { roll = typeof roll0 === 'object' ? roll0[e] : roll0; const X = .73 * e, bx = (x0, x1, y0, y1, z0, z1, m = W) => M.box(m, X + x0, X + x1, y0, y1, z0, z1);
      const T = F ? AX : AX.filter((_, i) => i % 2 === 0 || i === 7), na = T.length - 1, sec = i => { const a = T[Math.max(0, i - 1)], b = T[Math.min(na, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / l, nx = (b[0] - a[0]) / l, [z, x] = T[i], y = yc(z), d = dz(z) / 2, w = .215 - .05 * i / na, q = (k, v) => { const zz = z - nz * k, [Y, ZZ] = tw(y + v, zz); return [e * (x + nx * k), Y, ZZ]; }; return F ? [q(-w, -d), q(w, -d), q(w, -d + .09), q(.05, -d + .12), q(.05, d - .12), q(w, d - .09), q(w, d), q(-w, d), q(-w, d - .09), q(-.05, d - .12), q(-.05, -d + .12), q(-w, -d + .09)] : [q(-w, -d), q(w, -d), q(w, d), q(-w, d)]; };
      const quad = (P, f) => M.quad(W, f ? P.slice().reverse() : P); for (let i = 0; i < na; i++) { const P = sec(i), Q = sec(i + 1), k = P.length; for (let j = 0; j < k; j++) { const l = (j + 1) % k; quad([P[j], P[l], Q[l], Q[j]], e < 0); } if (i + 1 === na) for (const g of F ? [[0, 1, 2, 11], [10, 3, 4, 9], [8, 5, 6, 7]] : [[0, 1, 2, 3]]) quad(g.map(j => Q[j]), e < 0); }
      const [hy, hz] = tw(yc(13.97), 13.97), hx = HEAD[0] * e, zu = hz - 1.2, zl = stowed ? 7.15 /* hook on the boat cover, which is 5.7 to 6.25 ft up there */ : roll ? (SAIL ? 10.8 : hz - 3.9) : 7.4;
      if (L) { bx(-.2, .2, -5.75, 0, 3.93, 4.31); bx(-.2, .2, -5.75, 0, 0, .5); bx(-.2, .2, -5.75, -5.35, .5, 3.93); bx(-.2, .2, -.4, 0, .5, 3.93); rod(M, 'dark rope', [hx, hy, zu + .4], [hx, hy, zl], .16, 4); rod(M, 'dark rope', [hx - .3 * e, hy - .3, zu], [1.4 * e, -6.25, 4.3], .06, 3); }
      // r9: angles and openings from the photographs of Titanic, everything they hide from Fig. 1. r8c quadrant, read on a 7x enlargement of Fig. 1 (175.3 px per ft, .03 ft): rim 3.05 to 3.41 ft, two flanged spokes that run on from the arm, middle rib, two three-cornered openings.
      // titanic-outdoor-gym, boat-deck-of-titanic and titanic-portside-second-class-boat-deck show the same on Titanic. Plate thickness inferred.
      const FP = (u, v) => [pd - (u - 661) / 175.3, (832 - v) / 175.3], fl = (P, r) => P.map(p => tw(...p));
      const strip = (I, O, x0, x1, ends = 1) => { for (let i = 0; i + 1 < I.length; i++) { const f = (p, x) => [x, ...p]; M.quad(W, [f(I[i], x1), f(O[i], x1), f(O[i + 1], x1), f(I[i + 1], x1)]); if (L) continue; M.quad(W, [f(I[i], x0), f(I[i + 1], x0), f(O[i + 1], x0), f(O[i], x0)]); M.quad(W, [f(O[i], x0), f(O[i + 1], x0), f(O[i + 1], x1), f(O[i], x1)]); M.quad(W, [f(I[i], x0), f(I[i], x1), f(I[i + 1], x1), f(I[i + 1], x0)]); } if (ends && !L) for (const [k, f] of [[0, 0], [I.length - 1, 1]]) { const P = [[x0, ...I[k]], [x0, ...O[k]], [x1, ...O[k]], [x1, ...I[k]]]; M.quad(W, f ? P.reverse() : P); } };
      const a0 = -.672, a1 = .99, /* r9: seen from the middle rib, the inboard flange stands 36.5 degrees off in three photographs of Titanic, 49.8 in Fig. 1. Outer half turned outboard with it */ PO = (r, deg) => { const t = deg * Math.PI / 180; return [661 - 175.3 * r * Math.sin(t), 215 + 175.3 * r * Math.cos(t)]; }, pol = (a, r) => [pd + r * Math.sin(a), pz - r * Math.cos(a)];
      const round = P => L ? P.map(p => FP(p[0], p[1])) : P.flatMap(([u, v, r], i) => { const n = P.length, un = q => { const l = Math.hypot(q[0] - u, q[1] - v); return [(q[0] - u) / l, (q[1] - v) / l]; }, a = un(P[(i + n - 1) % n]), b = un(P[(i + 1) % n]), h = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2, t = r / Math.tan(h), m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(...m), c = [u + m[0] / ml * r / Math.sin(h), v + m[1] / ml * r / Math.sin(h)], s = [u + a[0] * t, v + a[1] * t], e = [u + b[0] * t, v + b[1] * t], A = Math.atan2(s[1] - c[1], s[0] - c[0]); let B = Math.atan2(e[1] - c[1], e[0] - c[0]) - A; while (B > Math.PI) B -= 2 * Math.PI; while (B < -Math.PI) B += 2 * Math.PI; return [0, 1, 2, 3].map(k => FP(c[0] + r * Math.cos(A + B * k / 3), c[1] + r * Math.sin(A + B * k / 3))); });
      { const arc = (a, b, n, r) => Array.from({ length: n + 1 }, (_, k) => pol(a + (b - a) * k / n, r)), rib = -.0 + Math.atan2(FP(596, 0)[0] - pd, 3.05), ng = L ? 3 : 7, RI = L ? 3.41 : 3.07;
        const halves = [[[[...PO(.3, 66), 22], [...PO(2.83, 51), 40], [...PO(2.67, 11.4), 45]], [FP(652, 218), FP(530, 218), ...(L ? [] : [FP(490, 260)]), ...arc(a1, rib, ng, RI)]], [[[...PO(.3, -37.5), 22], [...PO(2.64, 0), 45], [...PO(2.85, -33), 50]], [FP(652, 218), ...arc(rib, a0, ng, RI), ...(L ? [] : [FP(781, 262)]), FP(764, 218)]]];
        for (const [T3, O] of halves) { const H = round(T3), c = [0, 1].map(k => H.reduce((s, p) => s + p[k], 0) / H.length), hit = (P, t) => { const d = [Math.cos(t), Math.sin(t)]; let best = 0; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-12) continue; const px = p[0] - c[0], py = p[1] - c[1], s = (px * ey - py * ex) / den, w = (px * d[1] - py * d[0]) / den; if (s > 0 && w > -1e-6 && w < 1 + 1e-6) best = Math.max(best, s); } return [c[0] + d[0] * best, c[1] + d[1] * best]; };
          const an = [...H, ...O].map(p => Math.atan2(p[1] - c[1], p[0] - c[0])).sort((a, b) => a - b).filter((v, k, A) => !k || v - A[k - 1] > .012), I = fl(an.map(t => hit(H, t))), Q = fl(an.map(t => hit(O, t))); strip([...I, I[0]], [...Q, Q[0]], X - .05, X + (L ? 0 : .05), 0); }
        if (F) { const path = (P, w, x) => { const Q = P.map(p => FP(...p)), N = Q.map((p, k) => { const a = Q[Math.max(0, k - 1)], b = Q[Math.min(Q.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; }); strip(fl(Q.map((p, k) => [p[0] - N[k][0], p[1] - N[k][1]])), fl(Q.map((p, k) => [p[0] + N[k][0], p[1] + N[k][1]])), X - x, X + x); };
          const n = 14; strip(fl(arc(a0, a1, n, 3.05)), fl(arc(a0, a1, n, 3.41)), Math.min(X - .1 * e, X + .2 * e), Math.max(X - .1 * e, X + .2 * e));
          path([[596, 118], [586, 143], [551, 200], [501, 260], PO(2.99, 56.7)], .045, .2); /* 6 px (.034 ft) inboard of the drawing: clears the bulwark at X 216 with the arm out */ path([[752, 118], [755, 175], [764, 225], [783, 268], PO(3.07, -38.5)], .045, .2); path([[650, 262], [595, 745]], .045, .15);
          // rack and teeth on the side towards the middle of the frame (davit.txt). They mesh as the arm rolls. Pitch, height and rack length inferred: no source gives them.
          const N = 15, da = (a1 - a0 - .12) / (N - 1), xa = X - .1 * e, xb = X - .25 * e, tooth = (P) => { const A = P.map(p => [xa, ...p]), B = P.map(p => [xb, ...p]); M.quad('steel', A); M.quad('steel', B.slice().reverse()); for (let k = 0; k < P.length; k++) { const l = (k + 1) % P.length; M.quad('steel', [A[k], B[k], B[l], A[l]]); } };
          for (let k = 0; k < N; k++) { const a = a0 + .06 + da * k; tooth(fl([pol(a - .035, 3.3), pol(a + .035, 3.3), pol(a + .02, 3.41), pol(a - .02, 3.41)])); const y = pd + R * (a + da / 2); if (y > -4.5 && y < -1.35) tooth([[y - .12, .1], [y + .12, .1], [y + .07, .2], [y - .07, .2]]); }
          M.box('steel', Math.min(xa, xb), Math.max(xa, xb), -4.5, -1.35, .03, .1); } }
      if (L) continue;
      // head: eye plate with a slot, shackle
      { const O = [], I = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * Math.PI; O.push([hx + .34 * Math.cos(a), hz + .24 * Math.sin(a)]); I.push([hx + .2 * Math.cos(a), hz + .1 * Math.sin(a)]); } for (let k = 0; k < 14; k++) { const l = (k + 1) % 14, f = (p, y) => [p[0], hy + y, p[1]]; M.quad(W, [f(O[k], -.13), f(O[l], -.13), f(I[l], -.13), f(I[k], -.13)]); M.quad(W, [f(O[k], .13), f(I[k], .13), f(I[l], .13), f(O[l], .13)]); M.quad(W, [f(O[k], -.13), f(O[k], .13), f(O[l], .13), f(O[l], -.13)]); M.quad(W, [f(I[k], -.13), f(I[l], -.13), f(I[l], .13), f(I[k], .13)]); } }
      tube(M, 'steel', [[hx, hy - .2, hz - .34], [hx, hy - .2, hz - .02], [hx, hy, hz + .04], [hx, hy + .2, hz - .02], [hx, hy + .2, hz - .34]], .045, 5); rod(M, 'steel', [hx, hy - .24, hz - .34], [hx, hy + .24, hz - .34], .05, 5, 1); rod(M, 'steel', [hx, hy, hz - .36], [hx, hy, zu + .4], .06, 5);
      // frame: top rail with round ends, two legs with a slot, foot, guide rod, screw in its sheath, screw block
      { const w = .17, x0 = X - e * .42 - w, x1 = X - e * .42 + w, BR = (y0, y1, z0, z1, m = W) => M.box(m, x0, x1, y0, y1, z0, z1); tube(M, W, [[X - e * .42, -.12, 3.75], [X - e * .42, -.2, 4.02], [X - e * .42, -.42, 4.12], [X - e * .42, -5.3, 4.12], [X - e * .42, -5.57, 4.02], [X - e * .42, -5.65, 3.75]], .19, 8); BR(-5.75, 0, 0, .1); BR(-4.5, -1.35, .1, .6); for (const f of [0, 1]) { const y = v => f ? -5.75 - v : v; const O = [[-0.05, .1], [-.05, 3.8], [-.36, 3.8], [-.36, 3.1], [-1, 1.35], [-1.35, .6], [-1.35, .1]], I = [[-.28, .72], [-.27, 1.9], [-.34, 1.97], [-.35, 1.85], [-.74, .95], [-.74, .8], [-.5, .66]]; const Q = O.map(p => [y(p[0]), p[1]]), J = I.map(p => [y(p[0]), p[1]]); if (f) { Q.reverse(); J.reverse(); } band(M, W, Q, J, x0, x1); }
        rod(M, 'steel', [X - e * .42, -5.45, 3.66], [X - e * .42, -.3, 3.66], .09, 8); rod(M, W, [X - e * .42, -5.45, 3.37], [X - e * .42, -.3, 3.37], .15, 10); /* r8c: .31 ft from the middle, Fig. 2 */ const c = pd + R * roll; bx(e > 0 ? -.6 : -.24, e > 0 ? .24 : .6, c - .34, c + .34, 3.2, 3.84); lathe(M, W, [[.24, -.3], [.24, .3], [.01, .34]], 10, p => e > 0 ? [X + .02 + p[2], c + p[0], 3.52 + p[1]] : [X - .02 - p[2], c + p[1], 3.52 + p[0]]); }
      // sheave on its bracket at the inboard end, gear wheel of the screw, bollard with level barrels, white cone at the foot
      const S = [1.4 * e, -5.98, 4.03] /* r9: the photographs give 2.2 to 2.6 ft from the block with the arm upright, Fig. 1 3.4 */; lathe(M, W, [[.05, -.13], [.3, -.13], [.34, -.07], [.43, -.06], [.46, -.13], [.52, -.13], [.52, -.09], [.42, 0], [.52, .09], [.52, .13], [.46, .13], [.43, .06], [.34, .07], [.3, .13], [.05, .13]], 16, p => [S[0] + p[2], S[1] + p[0], S[2] + p[1]]); rod(M, 'steel', [S[0] - .2 * e, S[1], S[2]], [S[0] + .26 * e, S[1], S[2]], .09, 8, 1); beam(M, W, [S[0] - e * .24, S[1], 4.25], [S[0] - e * .24, S[1], 3.05], .09, .3); beam(M, W, [S[0] - e * .24, S[1], 3.1], [X - e * .2, S[1] + .05, 2.6], .09, .3); beam(M, W, [X - e * .2, S[1] + .05, 2.9], [X - e * .2, S[1] + .05, 2.2], .09, .3); /* r9: pad that carries the bracket on the frame leg, inferred; it hung .12 ft off */ M.box(W, Math.min(X - e * .34, X - e * .26), Math.max(X - e * .34, X - e * .26), S[1] + .05, -5.69, 2.3, 2.8);
      // r8c: wheel of the screw .6 ft across with a half cover, and the pinion under it on its shaft, Figs. 4 and 5. The crank was taken off and is left out.
      lathe(M, W, [[.05, -.08], [.3, -.08], [.3, .08], [.05, .08]], 14, p => [X - e * .42 + p[1], -5.93 + p[2], 3.37 + p[0]]);
      { const A = Array.from({ length: 7 }, (_, k) => k / 6 * Math.PI), at = r => A.map(a => [X - e * .42 + r * Math.cos(a), 3.37 + r * Math.sin(a)]), I = at(.31), O = at(.355); for (let k = 0; k < 6; k++) for (const [P, Q] of [[O[k], O[k + 1]], [I[k], I[k + 1]]]) M.quad(W, [[P[0], -6.05, P[1]], [P[0], -5.69, P[1]], [Q[0], -5.69, Q[1]], [Q[0], -6.05, Q[1]]]); for (const y of [-6.05, -5.69]) for (let k = 0; k < 6; k++) M.quad(W, [[I[k][0], y, I[k][1]], [O[k][0], y, O[k][1]], [O[k + 1][0], y, O[k + 1][1]], [I[k + 1][0], y, I[k + 1][1]]]); }
      if (e === A[0]) { const x = two ? 0 : X - e * .42; lathe(M, W, [[.01, -6.51], [.13, -6.51], [.13, -6.02], [.19, -6.02], [.19, -5.84], [.13, -5.84], [.13, -5.7]], 10, p => [x + p[1], p[2], 3.036 + p[0]]); rod(M, 'steel', [x, -6.45, 3.036], [x, -6.77, 3.036], .055, 6, 1); }
      const Bx = 1.75 * e, By = -5.2; M.box(DK, Bx - .45, Bx + .45, By - .4, By + .4, 0, .1); M.box(DK, Bx - .21, Bx + .21, By - .2, By + .2, .1, 1.05); lathe(M, DK, [[.16, 1.05], [.24, 1.2], [.24, 1.3], [.01, 1.34]], 10, move([Bx, By, 0])); lathe(M, DK, [[.01, -.73], [.34, -.7], [.36, -.62], [.2, -.5], [.2, .5], [.36, .62], [.34, .7], [.01, .73]], 12, p => [Bx + p[2], By + p[0], .73 + p[1]]); for (const q of [-.4, -.29, .29, .4]) tube(M, 'dark rope', Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2 * Math.PI; return [Bx + q, By + .25 * Math.cos(a), .73 + .25 * Math.sin(a)]; }), .055, 8); if (e === A[0]) lathe(M, W, [[.24, 0], [.05, 1.15], [.01, 1.18]], 8, move([two ? 0 : X + e * .1, -6.02, 0]));
      // falls: threefold blocks, six parts, hauling part over the sheave to the bollard, second line beside it with a hanging bight (photograph of the port side)
      // r9c: oval shell with two thick cheeks, two thin partitions and three sheaves. The prints show the pale oval with the dark parts of the fall at both edges. Strap and pin inferred.
      const block = z => { const at = p => [hx + p[2], hy + p[0], z + p[1] * 1.33];
        for (const P of [[[.01, -.295], [.25, -.295], [.33, -.262], [.35, -.235], [.35, -.225], [.01, -.225]], [[.01, .225], [.35, .225], [.35, .235], [.33, .262], [.25, .295], [.01, .295]], ...[-.08, .08].map(q => [[.01, q - .017], [.34, q - .017], [.34, q + .017], [.01, q + .017]])]) lathe(M, W, P, 14, at);
        for (const q of [-.16, 0, .16]) lathe(M, 'dark rope', [[.01, q - .05], [.3, q - .05], [.3, q + .05], [.01, q + .05]], 12, p => [hx + p[2], hy + p[0], z + p[1]]);
        for (const k of [-1, 1]) M.box(DK, hx + k * .308 - .016, hx + k * .308 + .016, hy - .055, hy + .055, z - .49, z + .49);
        for (const k of [-1, 1]) M.box(DK, hx - .324, hx + .324, hy - .055, hy + .055, z + k * .505 - .02, z + k * .505 + .02);
        rod(M, 'steel', [hx - .35, hy, z], [hx + .35, hy, z], .075, 8, 1); };
      block(zu); block(zl); rod(M, 'steel', [hx, hy, zl - .4], [hx, hy, zl - 1], .06, 5); for (const q of [-.16, 0, .16]) for (const w of [-.3, .3]) rod(M, 'dark rope', [hx + q, hy + w, zu], [hx + q, hy + w, zl], .055, 8);
      const top = [hx - e * .16, hy - .33, zu]; tube(M, 'dark rope', [top, ...[.35, .05, -.3].map(t => [S[0], S[1] - .48 * Math.cos(t), S[2] + .48 * Math.sin(t)]), [Bx - e * .3, By - .28, .8]], .055, 8); const c0 = [hx - e * .3, hy - .3, hz - .5], c1 = [S[0] + e * .06, S[1] - .45, S[2] + .16]; rod(M, 'dark rope', c0, c1, .05, 4); { const g = t => c0.map((v, k) => v + (c1[k] - v) * t), a = g(.3), b = g(.36); tube(M, 'dark rope', [a, [a[0], a[1] + .25, a[2] - .9], ...Array.from({ length: 7 }, (_, j) => {
        // Round the bight in the plane of the two ends. A sharp turn folds the rope back through itself on the rolled arm.
        const angle = j * Math.PI / 6, w = (1 - Math.cos(angle)) / 2;
        return [a[0] - .32 * e * w, a[1] + .5 - .16 * w, a[2] - 2.17 - .18 * Math.sin(angle)];
      }), [b[0], b[1] + .2, b[2] - .8], b], .05, 4); } }
    if (F) { const w = two ? 1.27 : .6, c = two ? 0 : .5 * A[0]; for (const y of [-5.7, -.4]) M.box(W, c - w, c + w, y - .35, y + .35, 0, .07); if (two) for (const y of [-5.65, -.2]) M.box(W, -.33, .33, y - .1, y + .1, .1, 3.9); }
    return M; };
  const D2 = davit([1, -1]), D1 = davit([1]), DR1 = davit([1], ROLL), Dm = davit([-1]), DRm = davit([-1], ROLL), DX = davit([1, -1], { 1: 0, [-1]: ROLL }), DXm = davit([1, -1], { 1: ROLL, [-1]: 0 });
  const T2 = davit([1, -1], STOW.roll, true), T1 = davit([1], STOW.roll, true), Tm = davit([-1], STOW.roll, true);
  const DV = { g: 'davits', conf: 'B', src: 'Engineering 1 July 1910, Figs. 1 to 5 and 8 (arm, gear, 14.17 ft high); quadrant angles and frame length from titanic-outdoor-gym, boat-deck-of-titanic and titanic-portside-second-class-boat-deck (shape, one twin frame between two boats); titanic-portside-second-class-boat-deck (falls, sheaves, bollard, cone); rms-titanic-2, rms-titanic-3 and titanic-at-cobh (places)', label: 'Welin quadrant davit', d: 'boat' };
  const BO = { g: 'boats', conf: 'C', src: PUB ? 'Inquiry dimensions A. Lines C, Engineering, 1 July 1910, Fig. 7 (section amidships) and Fig. 8 (plan). Ends in profile and sections towards the ends D. Positions from photographs and Fig. 8' : 'Inquiry dimensions A. Lines C, reconstructed after Bob Read, 30 ft main lifeboat. Positions from photographs and Welin fig 8', d: 'boat' };
  const boatEvidence = cutter => {
    if (!F) return;
    K.inst.at(-1).extras.evidence = {
      dimensions: { conf: 'A', lengthFt: cutter ? 25+2/12 : 30, depthFt: cutter ? 3 : 4,
        ...(cutter ? { pairBreadthsFt: [7+2/12,7+1/12], sideAssignment: 'D. Report gives no sides. Both meshes currently use the narrower beam.' } : { breadthFt: 9+1/12 }),
        src: 'British report, Life-saving appliances. https://titanicinquiry.org/BOTInq/BOTReport/botRepLSApp.php' },
      lines: { conf: cutter ? 'D' : 'C', src: cutter ? 'Scaled from the 30 ft boat. No cutter offsets.' : PUB ? 'Engineering, 1 July 1910, Fig. 7 (section amidships) and Fig. 8 (plan). Ends in profile and sections towards the ends inferred' : 'Reconstruction after Bob Read, 30 ft main lifeboat' }
    };
  };
  // chocks: keel block and hinged inboard chock with the curved end, two for each boat
  const lowChock = (() => { const M = new Mesh(); if (C) return M; M.box(W, -.23, .23, -.6, .6, 0, AFTK);
    // Neither Barker photograph shows a tall stepped chock: a low wedge to the bilge. Size D.
    plate(M, W, [[-2.6, 0], [-.6, 0], [-.6, .25], [-1.6, .45], [-2.4, .75], [-2.6, .6]], -.2, .2); return M; })();
  const chock = (() => { const M = new Mesh(); if (C) return M; M.box(W, -.23, .23, -.75, .75, 0, KEEL); if (L) { M.box(W, -.17, .17, -4.2, -.75, 0, 1.5); return M; } plate(M, W, [[-4.15, 0], [-.75, 0], [-.75, 1.3], [-1.4, 1.6], [-2.4, 1.82], [-3.2, 2.06], [-3.6, 2.55], [-3.75, 2.6], [-3.95, 2.4], [-4, 2], [-4.2, 1.65], [-4.6, 1.2], [-4.55, .3]], -.23, .23); for (const y of [-3.9, -1.2]) M.box('steel', -.24, .24, y - .1, y + .1, 0, .1); return M; })();
  // gripe: canvas band over the cover, chain and shackle to an eye in the deck
  const gripes = (keel, outer = 3.97) => { const M = new Mesh(); if (!F) return M; const g = life.p(.42, 1), z = g[2] + keel; for (const s of [1, -1]) { const a = [0, s * (g[1] + .22), z - .05], b = [0, s * (s > 0 ? outer : 3.97), .12], c = norm(sub(b, a)), l = Math.hypot(...sub(b, a)); rod(M, 'canvas', a, addv(a, c, l * .45), .06, 4); for (let k = 0; k < 11; k++) { const p = addv(a, c, l * (.45 + .05 * k)), w = k % 2; M.box('steel', p[0] - (w ? .07 : .02), p[0] + (w ? .07 : .02), p[1] - (w ? .02 : .07), p[1] + (w ? .02 : .07), Math.max(.055,p[2] - .19), p[2] + .02); } lathe(M, 'steel', [[.14, 0], [.14, .05], [.05, .07], [.05, .2], [.01, .22]], 8, move([0, b[1], 0])); } return M; };
  const gripe = gripes(KEEL), lowGripe = gripes(AFTK, 46.9 - AFTY);
  // Read, 30 ft main lifeboat, sheets 5 and 6. Four names and four painted numbers per boat.
  // Build two shared sets of plates, since Liverpool is always on the inboard face.
  const glyph = V.boatMarks?.glyph;
  function inscription(side, number) {
    const M = new Mesh();
    for (const e of [-1,1]) for (const s of [-1,1]) {
      // Use the two actual strake triangles at the plate, including the lap.
      const rail = Array.from({length:$boatMark[0]},(_,j)=>Math.sin((j-$boatMark[1])*Math.PI/$boatMark[2]));
      const section = (x,h,d) => {
        let i=0;
        while(i<$boatMark[3] && life.p(rail[i+1],1,s)[0]<x)i++;
        const a=life.p(rail[i],1,s), b=life.p(rail[i+1],1,s);
        const z=a[2]+(b[2]-a[2])*(x-a[0])/(b[0]-a[0])-h;
        if(h<$boatMark[4])return [x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+s*($boatMark[5]+d),z];
        for(let j=$boatMark[1];j>=$boatMark[6];j--)for(let k=Math.max(i-1,0);k<=Math.min(i+1,$boatMark[3]);k++){
          const row = u=>[life.p(u,j/$boatMark[7],s,$boatMark[8]),life.p(u,(j+1)/$boatMark[7],s)];
          const [p,q]=row(rail[k]),[r,t]=row(rail[k+1]);
          for(const [u,v,w] of [[p,r,t],[p,t,q]]){
            const det=(v[0]-u[0])*(w[2]-u[2])-(v[2]-u[2])*(w[0]-u[0]);
            const l=((x-u[0])*(w[2]-u[2])-(z-u[2])*(w[0]-u[0]))/det;
            const m=((z-u[2])*(v[0]-u[0])-(x-u[0])*(v[2]-u[2]))/det;
            if(l>=-$boatMark[9]&&m>=-$boatMark[9]&&l+m<=$boatMark[10])
              return [x,u[1]+l*(v[1]-u[1])+m*(w[1]-u[1])+s*d,z];
          }
        }
        throw Error('mark outside planking '+[x,h]);
      };
      const at = (l,h,x,y,d) => section(e*l-s*x*$boatMark[11],h-y,d);
      const poly = (l,h,m,P,d) => {
        const area=P.reduce((v,[x,y],i)=>v+x*P[(i+1)%P.length][1]-y*P[(i+1)%P.length][0],0);
        M.quad(m,(area>0?P:P.slice().reverse()).map(([x,y])=>at(l,h,x,y,d)));
      };
      const rect = (l,h,m,w,b,d) => poly(l,h,m,[[-w,-b],[w,-b],[w,b],[-w,b]],d);
      const print = (l,h,str,size,d) => {
        [...str].forEach((ch,j)=>{
          if(ch===' ')return;
          const p = i => [(j-(str.length-1)/2)*size*$boatMark[12]+(+i[0]-$boatMark[6])*size*$boatMark[13],(+i[1]-$boatMark[6])*size/$boatMark[14]];
          for(const path of glyph[ch].split(' ')) for(let k=2;k<path.length;k+=2){
            const [x,y]=p(path.slice(k-2,k)),[a,b]=p(path.slice(k,k+2));
            const t=size*$boatMark[8]/Math.hypot(a-x,b-y),dx=(b-y)*t,dy=(x-a)*t;
            poly(l,h,DK,[[x+dx,y+dy],[a+dx,b+dy],[a-dx,b-dy],[x-dx,y-dy]],d);
          }
        });
      };
      if(number){
        print($boatMark[15],$boatMark[16],String(number),$boatMark[17],$boatMark[18]);
      }else{
        const l=$boatMark[19];
        rect(l,$boatMark[20],DK,$boatMark[21],$boatMark[22],$boatMark[23]);
        rect(l,$boatMark[20],W,$boatMark[24],$boatMark[25],$boatMark[26]);
        print(l,$boatMark[20],s===side?'S.S.TITANIC':'LIVERPOOL',$boatMark[27],$boatMark[28]);
        
        rect(l+$boatMark[29],$boatMark[30],DK,$boatMark[26],$boatMark[31],$boatMark[32]);
        const dir=e*s;
        for(const y of [-1,1])poly(l+$boatMark[29],$boatMark[33],'red paint',[[0,0],[$boatMark[34]*dir,0],[$boatMark[35]*dir,y*$boatMark[36]],[0,y*$boatMark[36]]],$boatMark[37]);
        for(let j=0;j<$boatMark[38];j++){
          const star=k=>[$boatMark[39]*dir+$boatMark[40]*Math.sin(k*Math.PI/$boatMark[38])*(k%2?$boatMark[41]:1),$boatMark[40]*Math.cos(k*Math.PI/$boatMark[38])*(k%2?$boatMark[41]:1)];
          poly(l+$boatMark[29],$boatMark[33],W,[[$boatMark[39]*dir,0],star(2*j-1),star(2*j),star(2*j+1)],$boatMark[42]);
        }
        if(e<0 && s!==side){
          const ring = Array.from({length:$boatMark[43]},(_,i)=>[Math.cos(i*Math.PI/$boatMark[44]),Math.sin(i*Math.PI/$boatMark[44])]);
          for(const [r,m,d] of [[$boatMark[45],DK,$boatMark[46]],[$boatMark[47],W,$boatMark[48]]]){
            const rim=ring.map(p=>p.map(x=>x*r));
            rim.forEach((v,i)=>poly($boatMark[49],$boatMark[50],m,[[0,0],v,rim[(i+1)%rim.length]],d));
          }
          // Transcription of the plate shown by Read, not the inquiry's capacity.
          for(const [h,str,b] of V.boatMarks.plate)
            print($boatMark[49],h,str,b,$boatMark[51]);
        }
      }
    }
    return M;
  }
  const names = F && !PUB ? [inscription(1), inscription(-1)] : [];
  const lay = (x, s) => { const YB = by(x), KEEL = bk(x); const z = Z('boat', x, YB); K.put(HL, [x, s * YB, z + KEEL], { ...BO, label: 'lifeboat', rz: 0 }); boatEvidence(false); if (C) return;
    if (F && !PUB) { // names, numbers and flags are placed after a modern plan
      const no = 3 + 2 * [...FWD,...AFT].indexOf(x) + (s < 0 ? 1 : 0);
      const o = { ...BO, g:'boat-mark', conf:'C', src:'Bob Read sheets 5 and 6. Letter shapes simplified.' };
      K.put(names[s>0?0:1],[x,s*YB,z+KEEL],{...o,label:'lifeboat name and port plates'});
      K.put(inscription(s,no),[x,s*YB,z+KEEL],{...o,label:'lifeboat number '+no});
    }
    for (const e of [-1, 1]) { // The keel is level. Fit each foot to the local deck instead of leaving the low end in mid-air.
      const foot = x + e * 6.85;
      const fitted = new Mesh(); fitted.add(x > 500 ? lowChock : chock, ([a,b,h]) => [a,b,h + (Z('boat',foot+s*a,YB+b)-z) * Math.max(0, 1 - h / KEEL)]);
      K.put(fitted, [foot, s * YB, z], { ...BO, g: 'boat-gear', conf: 'B', src: 'H1508 and TRMA boats article: inboard chock only, hinged', label: 'boat chock', rz: s > 0 ? 0 : Math.PI }); if (F) {
        const station=x+e*6.3, local=new Mesh();
        // Keep the strap level with the boat. Each eye follows the planking under it.
        local.add(x > 500 ? lowGripe : gripe,([a,b,h])=>[a,b,h+(Z('boat',station+s*a,YB+b)-z)*Math.max(0,1-h/4)]);
        K.put(local, [station, s * YB, z], { ...BO, g: 'boat-gear', conf: 'B', src: 'titanic-portside-second-class-boat-deck and TRMA boat rigging sheet', label: 'gripe', rz: s > 0 ? 0 : Math.PI }); } } };
  const stows = x => STOW_FWD || x > FRAMES[0][4] + 1;
  const frame = (x, s, sides, m0) => { const both = sides.length > 1, w = s * sides[0], t = !m0 && stows(x), m = m0 || (t ? (both ? T2 : w > 0 ? T1 : Tm) : both ? D2 : w > 0 ? D1 : Dm), y = t ? Y0 - STOW.shift : Y0; K.put(m, [x, s * y, Z('boat', x, y)], { ...DV, rz: s > 0 ? 0 : Math.PI }); };
  if (!C) {
    // Stuart, S3 columns 2035 to 2195. The white diagonal is outboard of the hull of boat 3.
    const M = K.m(263, 'boat', 'boat-diagonal', 'D', 'rms-titanic-3: white diagonal on the outside of boat 3. Section and purpose uncertain', 'white diagonal beside boat 3');
    const end = (x,h) => [x,47.12,Z('boat',x,47)+h];
    rod(M,W,end(279.05,.085),end(244.5,4.19),.19,n(8,4),1);
  }
  // wire span between the two heads of a boat, with the lifelines
  const span = (x, half, s, y, z, boatX) => {
    if(C)return;
    const source='TRMA rigboats.gif and rigsizes.txt 161 to 174';
    const M=K.m(x,'boat','falls','B',source,'davit span');
    const a=Z('boat',x-half-HEAD[0],Y0),b=Z('boat',x+half+HEAD[0],Y0);
    const point=t=>[x+half*t,s*y,a+(b-a)*(1+t)/2+z-1.1*(1-t*t)];
    const P=(F?[-1,-.8,-.6,-.4,-.2,0,.2,.4,.6,.8,1]:[-1,-.8,0,.8,1]).map(point);
    tube(M,'steel',P,2/(24*Math.PI),F?5:3);
    if(boatX===undefined)return;
    // The rigging sheet breaks the centre of the span. Its two ropes hang near the ends.
    for(const e of [-1,1]){
      const head=point(e*.8),u=(head[0]-boatX)/(15+(F?.085:.04));
      // Interpolate on the actual triangular cover at the wire's y coordinate.
      const k=F?24:8, j=Math.floor((Math.asin(u)/Math.PI+.5)*k);
      const station=q=>Math.sin((q/k-.5)*Math.PI);
      const height=v=>life.sh(v)+.06+.85*(1-.35*v*v)*Math.sqrt(1-v**10);
      const v0=station(j),v1=station(j+1),f=(u-v0)/(v1-v0);
      const bottom=Z('boat',boatX,by(boatX))+bk(boatX)+height(v0)*(1-f)+height(v1)*f;
      const rope=new Mesh();
      rod(rope,'dark rope',[0,0,0],[0,0,bottom-head[2]+.003],2/(24*Math.PI),F?6:3,1);
      K.put(rope,head,{d:'boat',g:'lifeline',label:'suspended lifeline',conf:'D',src:source+'. Drop to canvas inferred'});
    }
  };
  for (const s of [1, -1]) {
    for (const G of [FWD, AFT]) G.forEach(x => lay(x, s)); for (const [fr, i0] of [[FRAMES[0], 1], [FRAMES[1], 0]]) for (let i = i0; i < 4; i++) span((fr[i] + fr[i + 1]) / 2, (fr[i + 1] - fr[i]) / 2 - HEAD[0], s, stows(fr[i]) ? Y0 - STOW.shift + STOWHEAD[0] : Y0 + HEAD[1], stows(fr[i]) ? STOWHEAD[1] : HEAD[2], (i0 ? FWD : AFT)[i-i0]);
    // frames: the foremost carries the cutter only, the next the cutter and boat 3 or 4
    const [A5, B5] = FRAMES; A5.forEach((x, i) => { if (i > 1) frame(x, s, i === 4 ? [-1] : [1, -1]); }); B5.forEach((x, i) => frame(x, s, i === 0 ? [1] : i === 4 ? [-1] : [1, -1]));
    frame(A5[0], s, [1], s > 0 ? DR1 : DRm); frame(A5[1], s, [1, -1], s > 0 ? DX : DXm);
    const zc = Z('boat', CUT, 44); K.put(HC, [CUT, s * YCUT, zc + KCUT], { ...BO, label: 'emergency cutter', conf: 'D', src: 'Inquiry dimensions A. Lines D, scaled from the 30 ft boat. Position B, Engineering 1910 fig 8 and ' + (SAIL ? 'Stuart, 10 April, inboard' : 'Cobh, 11 April, swung out') + '. Port by symmetry.', rz: 0 });
    boatEvidence(true);
    span(CUT, (A5[1] - A5[0]) / 2 - HEAD[0], s, Y0 + OUT[0], OUT[1]);
    // A and B on the officers' house. C and D on the Boat Deck, inside the stays.
    for (const [x, y, roof] of [[CUT, 32.2, 0], [245.6, 17.6, 8.3]]) {
      const bottom = Z('boat', x, y) + roof + .45;
      K.put(eng, [x, s * y, bottom], { ...BO, conf: 'D', label: roof ? "Engelhardt boat on the officers' house" : 'Engelhardt boat',
        src: SP + (roof ? '; Halpern, Lifeboats, Launch Times, List and Trim fig 1. Alongside funnel 1. Cobh upper rim at columns 2885 to 2980. Y, height and port reflection inferred' : '; C and D near cutters. Transverse position inferred for stay clearance') });
      if (C) continue;
      const M = K.m(x, 'boat', 'boat-gear', 'D', 'plain blocks assumed under the Engelhardt boats', 'chock');
      for (const e of [-7, 7]) M.box(W, x + e - .2, x + e + .2, s * y - 2.6, s * y + 2.6, Z('boat', x + e, y) + roof - .025, bottom + .01);
    }
  }
}
